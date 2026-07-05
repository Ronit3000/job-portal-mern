import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function EmployerDashboard() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    try {
      const res = await api.get("/jobs/my-jobs");
      setJobs(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const viewApplicants = async (job) => {
    setSelectedJob(job);
    try {
      const res = await api.get(`/applications/job/${job._id}`);
      setApplications(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const updateStatus = async (appId, status) => {
    try {
      await api.put(`/applications/${appId}/status`, { status });
      setApplications((prev) => prev.map((a) => (a._id === appId ? { ...a, status } : a)));
    } catch (err) {
      console.error(err);
    }
  };

  const deleteJob = async (jobId) => {
    if (!window.confirm("Delete this job listing?")) return;
    await api.delete(`/jobs/${jobId}`);
    setJobs((prev) => prev.filter((j) => j._id !== jobId));
    if (selectedJob?._id === jobId) {
      setSelectedJob(null);
      setApplications([]);
    }
  };

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3>Employer Dashboard</h3>
        <Link to="/post-job" className="btn btn-primary">
          + Post New Job
        </Link>
      </div>

      <div className="row">
        <div className="col-md-5">
          <h5>My Job Postings</h5>
          {loading ? (
            <p>Loading...</p>
          ) : jobs.length === 0 ? (
            <p className="text-muted">You haven't posted any jobs yet.</p>
          ) : (
            <ul className="list-group">
              {jobs.map((job) => (
                <li
                  key={job._id}
                  className={`list-group-item d-flex justify-content-between align-items-start ${
                    selectedJob?._id === job._id ? "active" : ""
                  }`}
                >
                  <div
                    style={{ cursor: "pointer" }}
                    className="flex-grow-1"
                    onClick={() => viewApplicants(job)}
                  >
                    <strong>{job.title}</strong>
                    <div className="small text-muted">
                      {job.location} · {job.status}
                    </div>
                  </div>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => deleteJob(job._id)}>
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="col-md-7">
          <h5>
            {selectedJob ? `Applicants for "${selectedJob.title}"` : "Select a job to view applicants"}
          </h5>
          {selectedJob && applications.length === 0 && (
            <p className="text-muted">No applications yet.</p>
          )}
          {applications.map((app) => (
            <div key={app._id} className="card mb-2">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <div>
                    <strong>{app.candidate?.name}</strong> ({app.candidate?.email})
                    <div className="small text-muted">
                      Skills: {(app.candidate?.skills || []).join(", ") || "N/A"}
                    </div>
                    {app.resumeFile && (
                      <a
                        href={`http://localhost:5000${app.resumeFile}`}
                        target="_blank"
                        rel="noreferrer"
                        className="small"
                      >
                        View Resume
                      </a>
                    )}
                  </div>
                  <div className="text-end">
                    <span className="badge bg-info mb-1">Match: {app.matchScore}%</span>
                    <br />
                    <select
                      className="form-select form-select-sm"
                      value={app.status}
                      onChange={(e) => updateStatus(app._id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="rejected">Rejected</option>
                      <option value="hired">Hired</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
