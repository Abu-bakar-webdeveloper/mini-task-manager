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
    return location.pathname === path ? 'bg-primary-700' : '';
  };

  if (!user) return null;

  return (
    <nav className="bg-primary-600 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/projects" className="flex-shrink-0 flex items-center">
              <svg className="w-8 h-8 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <span className="ml-2 text-black text-xl font-bold">TaskFlow</span>
            </Link>
            
            <div className="hidden md:ml-6 md:flex md:space-x-4">
              <Link 
                to="/projects" 
                className={`${isActive('/projects')} text-black hover:bg-primary-700 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200`}
              >
                Projects
              </Link>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-black text-sm">Welcome, {user.username}</span>
            <button 
              onClick={handleLogout}
              className="bg-primary-700 hover:bg-primary-800 text-black px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;