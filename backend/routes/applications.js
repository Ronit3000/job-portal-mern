const express = require("express");
const Application = require("../models/Application");
const Job = require("../models/Job");
const User = require("../models/User");
const { protect, authorize } = require("../middleware/auth");
const upload = require("../middleware/upload");
const { extractTextFromResume, extractSkillsFromText, calculateMatchScore } = require("../utils/resumeUtils");

const router = express.Router();

// @route POST /api/applications/:jobId (candidate applies to a job)
// Accepts an optional resume file upload; if not provided, falls back to profile resume/skills.
router.post("/:jobId", protect, authorize("candidate"), upload.single("resume"), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    const existing = await Application.findOne({ job: job._id, candidate: req.user._id });
    if (existing) return res.status(400).json({ message: "You have already applied to this job" });

    let candidateSkills = req.user.skills || [];
    let resumeFilePath = req.user.resumeFile || "";

    if (req.file) {
      resumeFilePath = "/uploads/" + req.file.filename;
      const text = await extractTextFromResume(req.file.path);
      const parsedSkills = extractSkillsFromText(text);
      if (parsedSkills.length) candidateSkills = [...new Set([...candidateSkills, ...parsedSkills])];

      // Persist newly parsed skills/resume onto candidate profile too
      await User.findByIdAndUpdate(req.user._id, {
        resumeFile: resumeFilePath,
        resumeText: text,
        skills: candidateSkills,
      });
    }

    const matchScore = calculateMatchScore(candidateSkills, job.requiredSkills);

    const application = await Application.create({
      job: job._id,
      candidate: req.user._id,
      resumeFile: resumeFilePath,
      matchScore,
    });

    res.status(201).json(application);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: "You have already applied to this job" });
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/applications/my (candidate's own applications)
router.get("/my", protect, authorize("candidate"), async (req, res) => {
  try {
    const applications = await Application.find({ candidate: req.user._id })
      .populate("job", "title company location status")
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/applications/job/:jobId (employer views applicants for their job, sorted by match score)
router.get("/job/:jobId", protect, authorize("employer", "admin"), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (req.user.role !== "admin" && job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to view these applications" });
    }

    const applications = await Application.find({ job: job._id })
      .populate("candidate", "name email skills resumeFile")
      .sort({ matchScore: -1, createdAt: -1 });

    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route PUT /api/applications/:id/status (employer updates application status)
router.put("/:id/status", protect, authorize("employer", "admin"), async (req, res) => {
  try {
    const { status } = req.body; // pending | shortlisted | rejected | hired
    const application = await Application.findById(req.params.id).populate("job");
    if (!application) return res.status(404).json({ message: "Application not found" });

    if (req.user.role !== "admin" && application.job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    application.status = status;
    await application.save();
    res.json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
