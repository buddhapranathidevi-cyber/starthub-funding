import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const navLinkClass = ({ isActive }) =>
  `text-sm tracking-wide transition-colors ${
    isActive ? 'text-gold' : 'text-paper/70 hover:text-paper'
  }`;

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-ink/95 backdrop-blur border-b border-paper/10">
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="font-display italic text-xl text-gold">StartupHub</span>
          <span className="hidden sm:inline text-[10px] uppercase tracking-[0.2em] text-muted font-mono">
            Deal Room
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/startups" className={navLinkClass}>Startups</NavLink>
          <NavLink to="/investors" className={navLinkClass}>Investors</NavLink>
          <NavLink to="/jobs" className={navLinkClass}>Jobs</NavLink>
          <NavLink to="/funding-requests" className={navLinkClass}>Funding</NavLink>
          {user && <NavLink to="/matches" className={navLinkClass}>Matches</NavLink>}
          {user && <NavLink to="/dashboard" className={navLinkClass}>Dashboard</NavLink>}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <>
              <span className="text-sm text-muted">Hi, {user.name.split(' ')[0]}</span>
              <button
                onClick={handleLogout}
                className="text-sm px-4 py-1.5 rounded-card border border-paper/20 hover:border-gold hover:text-gold transition-colors"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-paper/80 hover:text-paper">
                Log in
              </Link>
              <Link
                to="/register"
                className="text-sm px-4 py-1.5 rounded-card bg-gold text-ink font-medium hover:bg-gold2 transition-colors"
              >
                Join free
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden text-paper"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-paper/10 px-5 py-4 flex flex-col gap-4">
          <NavLink to="/startups" className={navLinkClass} onClick={() => setOpen(false)}>Startups</NavLink>
          <NavLink to="/investors" className={navLinkClass} onClick={() => setOpen(false)}>Investors</NavLink>
          <NavLink to="/jobs" className={navLinkClass} onClick={() => setOpen(false)}>Jobs</NavLink>
          <NavLink to="/funding-requests" className={navLinkClass} onClick={() => setOpen(false)}>Funding</NavLink>
          {user && (
            <NavLink to="/matches" className={navLinkClass} onClick={() => setOpen(false)}>
              Matches
            </NavLink>
          )}
          {user && (
            <NavLink to="/dashboard" className={navLinkClass} onClick={() => setOpen(false)}>
              Dashboard
            </NavLink>
          )}
          {user ? (
            <button onClick={handleLogout} className="text-left text-sm text-rose">
              Log out
            </button>
          ) : (
            <>
              <Link to="/login" onClick={() => setOpen(false)} className="text-sm">Log in</Link>
              <Link to="/register" onClick={() => setOpen(false)} className="text-sm text-gold">Join free</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
