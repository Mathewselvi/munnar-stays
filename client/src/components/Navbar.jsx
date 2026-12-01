import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { toast } from "react-toastify";

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.info("Logged out");
    navigate("/");
  };

  const closeMenu = () => setOpen(false);

  return (
    <header className="site-header no-print">
      <nav className="container nav-bar" aria-label="Main">
        <Link className="brand" to="/" onClick={closeMenu}>
          Munnar Stays
        </Link>

        {/* only visible on phones and tablets (see media query) */}
        <button
          type="button"
          className="menu-toggle"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? "Close" : "Menu"}
        </button>

        <div className={`nav-menu ${open ? "open" : ""}`}>
          <ul className="nav-links">
            <li>
              <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
            </li>
            <li>
              <NavLink to="/rooms" onClick={closeMenu}>Stays</NavLink>
            </li>
            {user && (
              <li>
                <NavLink to="/my-bookings" onClick={closeMenu}>My Bookings</NavLink>
              </li>
            )}
            {isAdmin && (
              <li>
                <NavLink to="/admin" onClick={closeMenu}>Admin</NavLink>
              </li>
            )}
          </ul>

          <div className="nav-actions">
            <button type="button" className="nav-action" onClick={toggleTheme} title="Toggle theme">
              {theme === "light" ? "Dark mode" : "Light mode"}
            </button>
            {user ? (
              <>
                <span className="nav-greeting">Hi, {user.name.split(" ")[0]}</span>
                <button
                  type="button"
                  className="nav-action"
                  onClick={() => {
                    closeMenu();
                    handleLogout();
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link className="nav-action" to="/login" onClick={closeMenu}>Login</Link>
                <Link className="pill-btn compact" to="/register" onClick={closeMenu}>Register</Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
