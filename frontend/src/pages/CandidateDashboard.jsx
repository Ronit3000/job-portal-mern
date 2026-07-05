import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function CandidateDashboard() {
  const { user, setUser } = useAuth();
  const [applications, setApplications] = useState([]);
  const [skills, setSkills] = useState((user?.skills || []).join(", "));
  const [resumeFile, setResumeFile] = useState(null);
  const [message, setMessage] = useState("");
  const [searchParams] = useSearchParams();

  useEffect(() => {
    api.get("/applications/my").then((res) => setApplications(res.data));

    const linkedinStatus = searchParams.get("linkedin");
    if (linkedinStatus === "success") setMessage("LinkedIn profile imported successfully!");
    if (linkedinStatus === "error") setMessage("LinkedIn import failed. Please try again.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    const res = await api.put("/users/profile", { skills });
    setUser(res.data);
    localStorage.setItem("user", JSON.stringify(res.data));
    setMessage("Profile updated");
  };

  const uploadResume = async (e) => {
    e.preventDefault();
    if (!resumeFile) return;
    const formData = new FormData();
    formData.append("resume", resumeFile);
    const res = await api.post("/users/upload-resume", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    setUser(res.data.user);
    setSkills((res.data.user.skills || []).join(", "));
    localStorage.setItem("user", JSON.stringify(res.data.user));
    setMessage(`Resume uploaded. Extracted skills: ${res.data.extractedSkills.join(", ") || "none found"}`);
  };

  const importLinkedIn = async () => {
    const res = await api.get("/linkedin/auth-url");
    window.location.href = res.data.url;
  };

  return (
    <div className="container">
      <h3 className="mb-4">Candidate Dashboard</h3>
      {message && <div className="alert alert-info">{message}</div>}

      <div className="row">
        <div className="col-md-6">
          <div className="card mb-4">
            <div className="card-body">
              <h5>My Profile</h5>
              <form onSubmit={saveProfile}>
                <div className="mb-3">
                  <label className="form-label">Skills (comma separated)</label>
                  <input
                    className="form-control"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="e.g. react, node.js, mongodb"
                  />
                </div>
                <button className="btn btn-primary">Save Profile</button>
              </form>
            </div>
          </div>

          <div className="card mb-4">
            <div className="card-body">
              <h5>Resume</h5>
              {user?.resumeFile && (
                <p className="small">
                  Current resume:{" "}
                  <a href={`http://localhost:5000${user.resumeFile}`} target="_blank" rel="noreferrer">
                    View
                  </a>
                </p>
              )}
              <form onSubmit={uploadResume}>
                <div className="mb-3">
                  <input
                    type="file"
                    className="form-control"
                    accept=".pdf,.doc,.docx,.txt"
                    onChange={(e) => setResumeFile(e.target.files[0])}
                  />
                </div>
                <button className="btn btn-secondary">Upload & Parse Resume</button>
              </form>
            </div>
          </div>

          <div className="card mb-4">
            <div className="card-body">
              <h5>LinkedIn</h5>
              <p className="small text-muted">
                Import your LinkedIn profile info to speed up profile setup.
              </p>
              <button className="btn btn-outline-primary" onClick={importLinkedIn}>
                Import from LinkedIn
              </button>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <h5>My Applications</h5>
          {applications.length === 0 ? (
            <p className="text-muted">You haven't applied to any jobs yet.</p>
          ) : (
            applications.map((app) => (
              <div key={app._id} className="card mb-2">
                <div className="card-body">
                  <strong>{app.job?.title}</strong>
                  <div className="small text-muted">{app.job?.company}</div>
                  <span className="badge bg-info me-1">Match: {app.matchScore}%</span>
                  <span className="badge bg-secondary">{app.status}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
