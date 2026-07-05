const express = require("express");
const Job = require("../models/Job");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// @route GET /api/jobs  (public - list all approved jobs, with optional filters)
router.get("/", async (req, res) => {
  try {
    const { search, location, jobType } = req.query;
    const filter = { status: "approved" };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
        { requiredSkills: { $regex: search, $options: "i" } },
      ];
    }
    if (location) filter.location = { $regex: location, $options: "i" };
    if (jobType) filter.jobType = jobType;

    const jobs = await Job.find(filter).sort({ createdAt: -1 }).populate("employer", "name company");
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/jobs/my-jobs (employer) - jobs posted by logged-in employer
router.get("/my-jobs", protect, authorize("employer", "admin"), async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user._id }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/jobs/:id
router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate("employer", "name company companyDescription");
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route POST /api/jobs (employer only)
router.post("/", protect, authorize("employer", "admin"), async (req, res) => {
  try {
    const { title, description, company, location, salary, jobType, requiredSkills } = req.body;
    if (!title || !description || !company) {
      return res.status(400).json({ message: "Title, description and company are required" });
    }

    const job = await Job.create({
      title,
      description,
      company,
      location,
      salary,
      jobType,
      requiredSkills: Array.isArray(requiredSkills)
        ? requiredSkills
        : (requiredSkills || "").split(",").map((s) => s.trim()).filter(Boolean),
      employer: req.user._id,
      status: "approved", // basic version: auto-approved, admin can still block later
    });

    res.status(201).json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route PUT /api/jobs/:id (employer who owns the job, or admin)
router.put("/:id", protect, authorize("employer", "admin"), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (req.user.role !== "admin" && job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to edit this job" });
    }

    const { title, description, company, location, salary, jobType, requiredSkills } = req.body;
    if (title) job.title = title;
    if (description) job.description = description;
    if (company) job.company = company;
    if (location) job.location = location;
    if (salary) job.salary = salary;
    if (jobType) job.jobType = jobType;
    if (requiredSkills) {
      job.requiredSkills = Array.isArray(requiredSkills)
        ? requiredSkills
        : requiredSkills.split(",").map((s) => s.trim()).filter(Boolean);
    }

    await job.save();
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route DELETE /api/jobs/:id (employer who owns the job, or admin)
router.delete("/:id", protect, authorize("employer", "admin"), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (req.user.role !== "admin" && job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this job" });
    }

    await job.deleteOne();
    res.json({ message: "Job deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
