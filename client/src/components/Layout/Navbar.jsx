import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const handleLogout = () => {
    logout();
  };

  const isActive = (path) => {
    return location.pathname === path ? "bg-slate-700/50 text-violet-400" : "text-slate-300"
  }

  if (!user) return null;

  return (
    <nav className="bg-slate-900 border-b border-slate-800 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/projects" className="flex-shrink-0 flex items-center group">
              <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </div>
              <span className="ml-3 text-white text-xl font-semibold tracking-tight group-hover:text-violet-400 transition-colors duration-200">
                TaskFlow
              </span>
            </Link>

            <div className="hidden md:ml-8 md:flex md:space-x-1">
              <Link
                to="/projects"
                className={`${isActive("/projects")} hover:bg-slate-700/30 hover:text-violet-400 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200`}
              >
                Projects
              </Link>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-slate-300 text-sm font-medium">
              Welcome, <span className="text-white">{user.username}</span>
            </span>
            <button
              onClick={handleLogout}
              className="bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 hover:border-slate-600 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:shadow-lg"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
};

export default Navbar;