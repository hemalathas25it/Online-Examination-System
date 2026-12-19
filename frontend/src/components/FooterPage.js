import React from 'react';
import { Link } from 'react-router-dom';

function FooterPage() {
  return (
    <footer className="bg-gradient-to-r from-indigo-900 via-blue-900 to-indigo-800 text-white">
      <div className="container mx-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-cyan-300">Online Examination System</h3>
            <p className="text-gray-300 text-sm leading-relaxed">
              Timed online exams with server-side grading, instant review, and attempt history.
            </p>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-3 text-cyan-300">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'Home', to: '/home' },
                { label: 'Exams', to: '/exam' },
                { label: 'Results', to: '/results' },
                { label: 'Profile', to: '/profile' },
              ].map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-gray-300 hover:text-white hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-3 text-cyan-300">System Info</h4>
            <p className="text-gray-300 text-sm">MERN Stack (React, Tailwind, Express, MongoDB)</p>
            <p className="text-gray-400 text-sm mt-2">
              &copy; {new Date().getFullYear()} Online Examination System
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default FooterPage;
