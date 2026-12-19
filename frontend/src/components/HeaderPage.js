import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import useAuth from '../hooks/useAuth';

function HeaderPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { name: 'Home', path: '/home' },
    { name: 'Exams', path: '/exam' },
    { name: 'Results', path: '/results' },
    { name: 'Profile', path: '/profile' },
  ];

  if (user && user.isAdmin) {
    navItems.push({ name: 'Admin', path: '/admin' });
  }

  const handleLogout = () => {
    logout();
    toast.success('You have logged out.');
    navigate('/');
  };

  return (
    <header className="bg-gradient-to-r from-blue-800 to-indigo-900 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link
            to="/home"
            className="text-2xl font-bold text-cyan-300 hover:text-white transition duration-300"
          >
            ExamPortal
          </Link>

          <button
            className="md:hidden focus:outline-none"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            <svg className="h-6 w-6 fill-current" viewBox="0 0 24 24">
              {isMenuOpen ? (
                <path
                  fillRule="evenodd"
                  d="M18.278 16.864a1 1 0 0 1-1.414 1.414l-4.829-4.828-4.828 4.828a1 1 0 0 1-1.414-1.414l4.828-4.829-4.828-4.828a1 1 0 0 1 1.414-1.414l4.829 4.828 4.828-4.828a1 1 0 1 1 1.414 1.414l-4.828 4.829 4.828 4.828z"
                />
              ) : (
                <path
                  fillRule="evenodd"
                  d="M4 5h16a1 1 0 0 1 0 2H4a1 1 0 1 1 0-2zm0 6h16a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2zm0 6h16a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2z"
                />
              )}
            </svg>
          </button>

          <nav className="hidden md:block">
            <ul className="flex items-center space-x-6">
              {navItems.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`text-base font-medium hover:text-cyan-300 transition duration-200 pb-1 ${
                      location.pathname === item.path ? 'border-b-2 border-cyan-300' : ''
                    }`}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
              {user && (
                <li>
                  <button
                    onClick={handleLogout}
                    className="text-sm font-semibold bg-red-600 hover:bg-red-700 px-4 py-2 rounded-full transition duration-200"
                  >
                    Logout
                  </button>
                </li>
              )}
            </ul>
          </nav>
        </div>

        {isMenuOpen && (
          <nav className="md:hidden mt-4 border-t border-indigo-700 pt-4">
            <ul className="flex flex-col space-y-3">
              {navItems.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`block text-base hover:text-cyan-300 ${
                      location.pathname === item.path ? 'text-cyan-300 font-semibold' : ''
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
              {user && (
                <li>
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      handleLogout();
                    }}
                    className="text-sm font-semibold bg-red-600 hover:bg-red-700 px-4 py-2 rounded-full w-full text-left"
                  >
                    Logout
                  </button>
                </li>
              )}
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
}

export default HeaderPage;
