import React, { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getUser, clearUser } from "../utils/storage";
import {
  FaPaw,
  FaUserCircle,
  FaSun,
  FaMoon,
  FaBars,
  FaTimes,
  FaBell,
  FaHeart,
} from "react-icons/fa";
import "../styles/Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getUser());
  const [openMobile, setOpenMobile] = useState(false);
  const [openUser, setOpenUser] = useState(false);
  const [q, setQ] = useState("");
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light"
  );
  const userMenuRef = useRef(null);

  useEffect(() => setUser(getUser()), []); // refresh local snapshot on mount

  // apply theme on mount / changes
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // close user menu when clicking outside
  useEffect(() => {
    function onDoc(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setOpenUser(false);
      }
    }
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, []);

  function handleLogout() {
    clearUser();
    setUser(null);
    setOpenUser(false);
    navigate("/login");
    // small reload to ensure protected UI updates; optional
    setTimeout(() => window.location.reload(), 60);
  }

  function handleSearch(e) {
    e.preventDefault();
    const qs = q.trim();
    navigate(`/pets${qs ? `?q=${encodeURIComponent(qs)}` : ""}`);
    setOpenMobile(false);
    setQ("");
  }

  function avatarInitials(name) {
    if (!name) return null;
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  return (
    <header className="nav">
      <div className="nav-inner container">
        {/* left: brand */}
        <div className="nav-left">
          <button
            className="mobile-toggle"
            onClick={() => setOpenMobile((s) => !s)}
            aria-label="Toggle menu"
          >
            {openMobile ? <FaTimes /> : <FaBars />}
          </button>

          <Link to="/" className="brand" onClick={() => setOpenMobile(false)}>
            <FaPaw className="logo-icon" />{" "}
            <span className="brand-text">Adopt</span>
          </Link>
        </div>

        {/* center: nav links (collapsible on mobile) */}
        <nav
          className={`nav-links ${openMobile ? "open" : ""}`}
          aria-label="Main navigation"
        >
          <Link to="/pets" onClick={() => setOpenMobile(false)}>
            Pets
          </Link>
          {user && user.role != "ADMIN" && (
            <Link to="/profile" onClick={() => setOpenMobile(false)}>
              My requests
            </Link>
          )}
          <Link to="/favourites" onClick={() => setOpenMobile(false)}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              Favourites
            </span>
          </Link>
          {user && user.role === "ADMIN" && (
            <Link to="/admin" onClick={() => setOpenMobile(false)}>
              Admin
            </Link>
          )}

          <form className="nav-search" onSubmit={handleSearch}>
            <input
              placeholder="Search pets..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search pets"
            />
            <button className="search-btn" aria-label="Search">
              Search
            </button>
          </form>
        </nav>

        {/* right: actions */}
        <div className="nav-actions">
          {/* theme toggle */}
          <button
            className="icon-btn"
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
          >
            {theme === "light" ? <FaMoon /> : <FaSun />}
          </button>

          {/* favorites quick link */}
          <Link to="/favourites" className="icon-btn" title="Favorites">
            <FaHeart />
          </Link>

          {/* notification bell (UI placeholder) */}
          <button className="icon-btn bell" title="Notifications">
            <FaBell />
            {/* example badge */}
            <span className="notif-dot" aria-hidden></span>
          </button>

          {/* user area */}
          {!user ? (
            <>
              <Link className="btn btn-ghost" to="/login">
                Login
              </Link>
              <Link className="btn" to="/register">
                Register
              </Link>
            </>
          ) : (
            <div className="user-area" ref={userMenuRef}>
              <button
                className="user-pill"
                onClick={() => setOpenUser((s) => !s)}
                aria-haspopup="true"
                aria-expanded={openUser}
                title="Open user menu"
              >
                <div className="avatar">
                  {avatarInitials(user.name) || <FaUserCircle />}
                </div>
                <div className="user-info">
                  <div className="user-name">{user.name}</div>
                  <div className="user-role">{user.role}</div>
                </div>
              </button>

              {openUser && (
                <div className="user-menu">
                  <Link to="/profile" onClick={() => setOpenUser(false)}>
                    Profile
                  </Link>
                  <Link to="/favourites" onClick={() => setOpenUser(false)}>
                    Favorites
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link to="/admin" onClick={() => setOpenUser(false)}>
                      Admin Dashboard
                    </Link>
                  )}
                  <button className="menu-logout" onClick={handleLogout}>
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
