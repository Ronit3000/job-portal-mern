import React from "react";
import { Link } from "react-router-dom";

export default function JobCard({ job }) {
  return (
    <div className="col-md-6 col-lg-4 mb-4">
      <div className="card job-card h-100 shadow-sm">
        <div className="card-body d-flex flex-column">
          <h5 className="card-title">{job.title}</h5>
          <h6 className="card-subtitle mb-2 text-muted">{job.company}</h6>
          <p className="card-text small text-secondary">
            📍 {job.location} &nbsp;|&nbsp; 💰 {job.salary} &nbsp;|&nbsp; {job.jobType}
          </p>
          <div className="mb-3">
            {(job.requiredSkills || []).slice(0, 4).map((skill) => (
              <span key={skill} className="badge bg-light text-dark border badge-skill">
                {skill}
              </span>
            ))}
          </div>
          <Link to={`/jobs/${job._id}`} className="btn btn-primary mt-auto">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
