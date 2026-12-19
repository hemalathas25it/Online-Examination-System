import React from 'react';
import { Link } from 'react-router-dom';
import HeaderPage from '../components/HeaderPage';
import FooterPage from '../components/FooterPage';
import useAuth from '../hooks/useAuth';

function HomePage() {
  const { user } = useAuth();

  const features = [
    {
      title: 'Timed Exams',
      description: 'Live countdown timer with automatic submission when time runs out.',
      iconPath: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
    },
    {
      title: 'Server-Side Grading',
      description: 'Answers stay off the client and scores are validated securely on the backend.',
      iconPath: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
    },
    {
      title: 'Instant Review & History',
      description: 'Review every question immediately after submission and track past scores.',
      iconPath: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <HeaderPage />

      <section className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-center py-20 px-4">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          Welcome{user ? `, ${user.name}` : ''} to Online Examination System
        </h1>
        <p className="text-lg md:text-xl mb-8 max-w-2xl mx-auto text-indigo-100">
          Take timed assessments, get instant server-graded feedback, and review your progress.
        </p>
        <Link
          to={user ? '/exam' : '/signup'}
          className="bg-white text-indigo-700 font-bold py-3 px-8 rounded-full hover:bg-indigo-50 transition inline-block shadow-lg"
        >
          {user ? 'Browse Exams' : 'Get Started'}
        </Link>
      </section>

      <section className="flex-grow container mx-auto py-16 px-4">
        <h2 className="text-center text-3xl font-bold mb-12 text-gray-800">Key Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature) => (
            <div key={feature.title} className="bg-white p-8 rounded-xl shadow-md hover:shadow-lg transition">
              <div className="text-indigo-600 mb-4">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={feature.iconPath} />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-800">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <FooterPage />
    </div>
  );
}

export default HomePage;
