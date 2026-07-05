const express = require("express");
const User = require("../models/User");
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");
const { extractTextFromResume, extractSkillsFromText } = require("../utils/resumeUtils");

const router = express.Router();

// @route GET /api/users/profile
router.get("/profile", protect, async (req, res) => {
  res.json(req.user);
});

// @route PUT /api/users/profile (update basic profile fields)
router.put("/profile", protect, async (req, res) => {
  try {
    const { name, skills, company, companyDescription } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (company !== undefined) updates.company = company;
    if (companyDescription !== undefined) updates.companyDescription = companyDescription;
    if (skills) {
      updates.skills = Array.isArray(skills)
        ? skills
        : skills.split(",").map((s) => s.trim()).filter(Boolean);
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route POST /api/users/upload-resume (candidate uploads resume, auto-extracts skills)
router.post("/upload-resume", protect, upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const resumeFilePath = "/uploads/" + req.file.filename;
    const text = await extractTextFromResume(req.file.path);
    const parsedSkills = extractSkillsFromText(text);

    const mergedSkills = [...new Set([...(req.user.skills || []), ...parsedSkills])];

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { resumeFile: resumeFilePath, resumeText: text, skills: mergedSkills },
      { new: true }
    ).select("-password");

    res.json({ message: "Resume uploaded and parsed", user, extractedSkills: parsedSkills });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
