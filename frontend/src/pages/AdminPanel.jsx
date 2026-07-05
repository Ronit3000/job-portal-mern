import React, { useEffect, useState } from "react";
import api from "../api/axios";

export default function AdminPanel() {
  const [tab, setTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);

  const fetchUsers = async () => setUsers((await api.get("/admin/users")).data);
  const fetchJobs = async () => setJobs((await api.get("/admin/jobs")).data);

  useEffect(() => {
    fetchUsers();
    fetchJobs();
  }, []);

  const toggleBlockUser = async (id) => {
    await api.put(`/admin/users/${id}/block`);
    fetchUsers();
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    await api.delete(`/admin/users/${id}`);
    fetchUsers();
  };

  const setJobStatus = async (id, status) => {
    await api.put(`/admin/jobs/${id}/status`, { status });
    fetchJobs();
  };

  const deleteJob = async (id) => {
    if (!window.confirm("Delete this job?")) return;
    await api.delete(`/admin/jobs/${id}`);
    fetchJobs();
  };

  return (
    <div className="container">
      <h3 className="mb-4">Admin Panel</h3>

      <ul className="nav nav-tabs mb-3">
        <li className="nav-item">
          <button className={`nav-link ${tab === "users" ? "active" : ""}`} onClick={() => setTab("users")}>
            Users ({users.length})
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${tab === "jobs" ? "active" : ""}`} onClick={() => setTab("jobs")}>
            Jobs ({jobs.length})
          </button>
        </li>
      </ul>

      {tab === "users" && (
        <table className="table table-bordered bg-white">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.isBlocked ? "Blocked" : "Active"}</td>
                <td>
                  <button
                    className={`btn btn-sm me-2 ${u.isBlocked ? "btn-success" : "btn-warning"}`}
                    onClick={() => toggleBlockUser(u._id)}
                  >
                    {u.isBlocked ? "Unblock" : "Block"}
                  </button>
                  <button className="btn btn-sm btn-danger" onClick={() => deleteUser(u._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {tab === "jobs" && (
        <table className="table table-bordered bg-white">
          <thead>
            <tr>
              <th>Title</th>
              <th>Company</th>
              <th>Employer</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((j) => (
              <tr key={j._id}>
                <td>{j.title}</td>
                <td>{j.company}</td>
                <td>{j.employer?.name}</td>
                <td>{j.status}</td>
                <td>
                  {j.status !== "approved" && (
                    <button
                      className="btn btn-sm btn-success me-2"
                      onClick={() => setJobStatus(j._id, "approved")}
                    >
                      Approve
                    </button>
                  )}
                  {j.status !== "blocked" && (
                    <button
                      className="btn btn-sm btn-warning me-2"
                      onClick={() => setJobStatus(j._id, "blocked")}
                    >
                      Block
                    </button>
                  )}
                  <button className="btn btn-sm btn-danger" onClick={() => deleteJob(j._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
