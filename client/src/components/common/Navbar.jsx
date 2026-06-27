import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { LogOut, User, Activity, Menu, X, Sun, Moon } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <nav className="fixed top-0 w-full bg-white dark:bg-slate-900 border-b border-border-light dark:border-slate-800 shadow-sm z-[999] transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">

          {/* Logo */}
          <div
            className="flex-shrink-0 flex items-center cursor-pointer"
            onClick={() => { navigate('/'); closeMobile(); }}
          >
            <Activity className="h-7 w-7 text-primary mr-2" />
            <span className="font-bold text-xl tracking-tight text-text-primary dark:text-slate-100">
              MedAI<span className="text-primary">Analyzer</span>
            </span>
          </div>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-text-secondary dark:text-slate-300 hover:text-primary dark:hover:text-primary font-medium transition-colors">
              Home
            </Link>
            {user && (
              <Link to="/dashboard" className="text-text-secondary dark:text-slate-300 hover:text-primary dark:hover:text-primary font-medium transition-colors">
                Dashboard
              </Link>
            )}
          </div>

          {/* Desktop right side: Theme Toggle + Auth */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl text-text-secondary dark:text-slate-300 hover:text-primary dark:hover:text-primary bg-surface-card dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-200"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle dark mode"
            >
              {isDark ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5 text-slate-600" />}
            </button>

            {user ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center text-text-secondary dark:text-slate-300">
                  <User className="h-5 w-5 mr-1.5 text-primary" />
                  <span className="font-medium text-sm">{user.fullName}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-sm text-text-secondary dark:text-slate-300 hover:text-primary dark:hover:text-primary transition-colors border border-border-dark dark:border-slate-700 hover:border-primary rounded-lg px-3 py-1.5"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex space-x-3">
                <Link
                  to="/login"
                  className="text-text-secondary dark:text-slate-300 hover:text-primary font-medium transition-colors px-3 py-2 text-sm"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-primary text-white hover:bg-primary-hover px-4 py-2 rounded-lg font-medium transition-all hover:scale-105 hover:shadow-lg text-sm"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile right controls: Theme toggle + hamburger */}
          <div className="flex items-center space-x-2 md:hidden">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-text-secondary dark:text-slate-300 hover:text-primary bg-surface-card dark:bg-slate-800"
              aria-label="Toggle dark mode"
            >
              {isDark ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5 text-slate-600" />}
            </button>
            <button
              className="p-2 rounded-lg text-text-secondary dark:text-slate-300 hover:text-primary hover:bg-surface-card dark:hover:bg-slate-800 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white dark:bg-slate-900 border-t border-border-light dark:border-slate-800 shadow-lg">
          <div className="px-4 pt-3 pb-4 space-y-2">
            <Link
              to="/"
              onClick={closeMobile}
              className="block px-3 py-2 rounded-lg text-text-secondary dark:text-slate-300 hover:text-primary dark:hover:text-primary hover:bg-surface-card dark:hover:bg-slate-800 font-medium transition-colors"
            >
              Home
            </Link>
            {user && (
              <Link
                to="/dashboard"
                onClick={closeMobile}
                className="block px-3 py-2 rounded-lg text-text-secondary dark:text-slate-300 hover:text-primary dark:hover:text-primary hover:bg-surface-card dark:hover:bg-slate-800 font-medium transition-colors"
              >
                Dashboard
              </Link>
            )}

            <div className="pt-2 border-t border-border-light dark:border-slate-800">
              {user ? (
                <div className="space-y-2">
                  <div className="flex items-center px-3 py-2 text-text-secondary dark:text-slate-300">
                    <User className="h-4 w-4 mr-2 text-primary" />
                    <span className="font-medium text-sm">{user.fullName}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-accent hover:bg-red-50 dark:hover:bg-red-950/30 font-medium transition-colors text-sm"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col space-y-2">
                  <Link
                    to="/login"
                    onClick={closeMobile}
                    className="block px-3 py-2 rounded-lg text-center font-medium border border-border-dark dark:border-slate-700 hover:border-primary text-text-secondary dark:text-slate-300 hover:text-primary transition-colors text-sm"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeMobile}
                    className="block px-3 py-2 rounded-lg text-center font-medium bg-primary text-white hover:bg-primary-hover transition-colors text-sm"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
