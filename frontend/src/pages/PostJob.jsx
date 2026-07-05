import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function PostJob() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    company: "",
    location: "",
    salary: "",
    jobType: "Full-time",
    requiredSkills: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/jobs", form);
      navigate("/employer-dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to post job");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 600 }}>
      <h3 className="mb-4">Post a New Job</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Job Title</label>
          <input name="title" className="form-control" value={form.title} onChange={handleChange} required />
        </div>
        <div className="mb-3">
          <label className="form-label">Company Name</label>
          <input name="company" className="form-control" value={form.company} onChange={handleChange} required />
        </div>
        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            name="description"
            className="form-control"
            rows={5}
            value={form.description}
            onChange={handleChange}
            required
          />
        </div>
        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Location</label>
            <input name="location" className="form-control" value={form.location} onChange={handleChange} />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Salary</label>
            <input name="salary" className="form-control" value={form.salary} onChange={handleChange} />
          </div>
        </div>
        <div className="mb-3">
          <label className="form-label">Job Type</label>
          <select name="jobType" className="form-select" value={form.jobType} onChange={handleChange}>
            <option>Full-time</option>
            <option>Part-time</option>
            <option>Internship</option>
            <option>Contract</option>
          </select>
        </div>
        <div className="mb-3">
          <label className="form-label">Required Skills (comma separated)</label>
          <input
            name="requiredSkills"
            className="form-control"
            placeholder="e.g. react, node.js, mongodb"
            value={form.requiredSkills}
            onChange={handleChange}
          />
        </div>
        <button className="btn btn-primary w-100" disabled={loading}>
          {loading ? "Posting..." : "Post Job"}
        </button>
      </form>
    </div>
  );
}
