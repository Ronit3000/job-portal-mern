import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark mb-4">
      <div className="container">
        <Link className="navbar-brand" to="/">
          🧑‍💼 JobPortal
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navContent"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navContent">
          <ul className="navbar-nav ms-auto align-items-lg-center gap-2">
            <li className="nav-item">
              <Link className="nav-link" to="/">
                Jobs
              </Link>
            </li>

            {!user && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/login">
                    Login
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="btn btn-primary btn-sm" to="/register">
                    Register
                  </Link>
                </li>
              </>
            )}

            {user && user.role === "candidate" && (
              <li className="nav-item">
                <Link className="nav-link" to="/candidate-dashboard">
                  My Dashboard
                </Link>
              </li>
            )}

            {user && user.role === "employer" && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/employer-dashboard">
                    Employer Dashboard
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/post-job">
                    Post a Job
                  </Link>
                </li>
              </>
            )}

            {user && user.role === "admin" && (
              <li className="nav-item">
                <Link className="nav-link" to="/admin">
                  Admin Panel
                </Link>
              </li>
            )}

            {user && (
              <li className="nav-item d-flex align-items-center gap-2">
                <span className="text-light small">Hi, {user.name}</span>
                <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
