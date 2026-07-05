const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    company: { type: String, required: true },
    location: { type: String, default: "Remote" },
    salary: { type: String, default: "Not disclosed" },
    jobType: {
      type: String,
      enum: ["Full-time", "Part-time", "Internship", "Contract"],
      default: "Full-time",
    },
    requiredSkills: [{ type: String }],
    employer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    // Moderation by admin
    status: {
      type: String,
      enum: ["pending", "approved", "blocked"],
      default: "approved",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);
