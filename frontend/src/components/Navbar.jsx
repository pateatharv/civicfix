import React, { useState, useRef, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function initials(name) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return (parts[0][0] + (parts[1]?.[0] || "")).toUpperCase();
}

function AccountMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="account-menu" ref={ref}>
      <button className="account-avatar" onClick={() => setOpen((o) => !o)} title="Account">
        {initials(user.name)}
      </button>
      {open && (
        <div className="account-dropdown">
          <div className="account-dropdown-header">
            <div className="account-avatar large">{initials(user.name)}</div>
            <div>
              <div className="account-name">{user.name}</div>
              <div className="account-email">{user.email}</div>
            </div>
          </div>
          <div className="account-dropdown-body">
            <div className="account-row">
              <span>Role</span>
              <span className={`role-chip role-${user.role}`}>{user.role === "authority" ? "Authority" : "Public"}</span>
            </div>
            {user.role === "authority" && user.department && (
              <div className="account-row">
                <span>Department</span>
                <span>{user.department}</span>
              </div>
            )}
            <div className="account-row">
              <span>Civic points</span>
              <span className="account-points">⭐ {user.points ?? 0}</span>
            </div>
          </div>
          <button className="btn-ghost small account-logout" onClick={onLogout}>
            <span className="nav-icon">🚪</span>Log out
          </button>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <span className="brand-mark">CivicFix</span>
        <div className="nav-links">
          <NavLink to="/" end className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}><span className="nav-icon">📋</span>Feed</NavLink>
          <NavLink to="/map" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}><span className="nav-icon">🗺️</span>Map</NavLink>
          <NavLink to="/report" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}><span className="nav-icon">➕</span>Report Issue</NavLink>
          <NavLink to="/leaderboard" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}><span className="nav-icon">🏆</span>Leaderboard</NavLink>
          {user.role === "authority" && (
            <NavLink to="/admin" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}><span className="nav-icon">🛡️</span>Admin</NavLink>
          )}
          <NavLink to="/help" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}><span className="nav-icon">❓</span>Help</NavLink>
        </div>
        <AccountMenu user={user} onLogout={handleLogout} />
      </div>
    </nav>
  );
}
