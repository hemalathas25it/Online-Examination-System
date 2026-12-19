import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import HeaderPage from '../components/HeaderPage';
import FooterPage from '../components/FooterPage';

function ResultsPage() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadResults = async () => {
      try {
        const { data } = await api.get('/exams/results/me');
        setResults(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load results.');
      } finally {
        setLoading(false);
      }
    };
    loadResults();
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50">
      <HeaderPage />

      <main className="flex-grow container mx-auto px-4 py-12 max-w-5xl">
        <h1 className="text-3xl font-bold text-indigo-900 mb-8">My Exam Results</h1>

        {loading && (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600" />
          </div>
        )}

        {!loading && error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-xl">{error}</div>
        )}

        {!loading && !error && results.length === 0 && (
          <div className="bg-white p-10 rounded-2xl shadow text-center">
            <p className="text-gray-600 mb-5">You have not completed any exams yet.</p>
            <Link
              to="/exam"
              className="bg-indigo-600 text-white px-6 py-2.5 rounded-full font-semibold hover:bg-indigo-700"
            >
              Take an Exam
            </Link>
          </div>
        )}

        {!loading && !error && results.length > 0 && (
          <div className="bg-white shadow-xl rounded-2xl overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-indigo-900 text-white">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold">Exam</th>
                  <th className="px-6 py-3 text-left font-semibold">Score</th>
                  <th className="px-6 py-3 text-left font-semibold">Percentage</th>
                  <th className="px-6 py-3 text-left font-semibold">Status</th>
                  <th className="px-6 py-3 text-left font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {results.map((r) => (
                  <tr key={r._id} className="hover:bg-indigo-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{r.examTitle}</td>
                    <td className="px-6 py-4 text-gray-700">
                      {r.score} / {r.totalQuestions}
                    </td>
                    <td className="px-6 py-4 text-gray-700">{r.percentage}%</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          r.percentage >= 50
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {r.percentage >= 50 ? 'Passed' : 'Failed'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {new Date(r.submittedAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      <FooterPage />
    </div>
  );
}

export default ResultsPage;
