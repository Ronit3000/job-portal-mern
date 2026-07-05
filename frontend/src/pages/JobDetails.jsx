import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function JobDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [message, setMessage] = useState("");
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    api.get(`/jobs/${id}`).then((res) => setJob(res.data)).catch(() => setJob(null));
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) return navigate("/login");
    if (user.role !== "candidate") {
      setMessage("Only candidates can apply to jobs.");
      return;
    }

    setApplying(true);
    setMessage("");
    try {
      const formData = new FormData();
      if (resumeFile) formData.append("resume", resumeFile);

      const res = await api.post(`/applications/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessage(`Applied successfully! Your match score: ${res.data.matchScore}%`);
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to apply");
    } finally {
      setApplying(false);
    }
  };

  if (!job) return <div className="container">Loading job details...</div>;

  return (
    <div className="container" style={{ maxWidth: 700 }}>
      <h2>{job.title}</h2>
      <h5 className="text-muted">
        {job.company} — {job.location}
      </h5>
      <p className="text-secondary">
        💰 {job.salary} &nbsp;|&nbsp; {job.jobType}
      </p>

      <div className="mb-3">
        {(job.requiredSkills || []).map((skill) => (
          <span key={skill} className="badge bg-secondary badge-skill">
            {skill}
          </span>
        ))}
      </div>

      <p style={{ whiteSpace: "pre-line" }}>{job.description}</p>

      <hr />
      <h5>Apply for this job</h5>
      {message && <div className="alert alert-info">{message}</div>}
      <form onSubmit={handleApply}>
        <div className="mb-3">
          <label className="form-label">
            Upload Resume (PDF/TXT preferred, used for auto skill matching). Optional if your profile already
            has a resume.
          </label>
          <input
            type="file"
            className="form-control"
            accept=".pdf,.doc,.docx,.txt"
            onChange={(e) => setResumeFile(e.target.files[0])}
          />
        </div>
        <button className="btn btn-success" disabled={applying}>
          {applying ? "Applying..." : "Apply Now"}
        </button>
      </form>
    </div>
  );
}
