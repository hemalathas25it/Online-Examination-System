import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import HeaderPage from './HeaderPage';
import FooterPage from './FooterPage';

function ExamList() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const { data } = await api.get('/exams');
        setExams(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load exams. Is the backend running?');
      } finally {
        setLoading(false);
      }
    };
    fetchExams();
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50">
      <HeaderPage />

      <main className="flex-grow container mx-auto px-4 py-12">
        <h1 className="text-3xl md:text-4xl font-extrabold text-indigo-900 mb-10 text-center">
          Available Exams
        </h1>

        {loading && (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600" />
          </div>
        )}

        {!loading && error && (
          <div className="max-w-xl mx-auto bg-red-100 border border-red-300 text-red-700 p-4 rounded-xl text-center">
            {error}
          </div>
        )}

        {!loading && !error && exams.length === 0 && (
          <div className="max-w-xl mx-auto bg-white p-8 rounded-xl shadow text-center text-gray-600">
            No exams available yet. Run <code className="bg-gray-100 px-2 py-1 rounded">npm run seed</code> in the backend folder or add one from the Admin panel.
          </div>
        )}

        {!loading && !error && exams.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {exams.map((exam) => {
              const desc = exam.description || '';
              return (
                <Link
                  key={exam._id}
                  to={`/exam/${exam._id}`}
                  className="flex flex-col justify-between bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition duration-300 transform hover:-translate-y-1"
                >
                  <div className="p-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-3">{exam.title}</h2>
                    <p className="text-gray-600 mb-5 text-sm">
                      {desc.length > 110 ? `${desc.substring(0, 110)}...` : desc}
                    </p>
                    <div className="flex justify-between items-center text-sm font-medium">
                      <span className="flex items-center text-indigo-600">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {exam.duration || 15} mins
                      </span>
                      <span className="flex items-center text-purple-600">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {exam.questions ? exam.questions.length : 0} questions
                      </span>
                    </div>
                  </div>
                  <div className="px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-center">
                    <span className="inline-block w-full bg-white text-indigo-700 font-bold py-2 px-4 rounded-full">
                      Start Exam
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      <FooterPage />
    </div>
  );
}

export default ExamList;
