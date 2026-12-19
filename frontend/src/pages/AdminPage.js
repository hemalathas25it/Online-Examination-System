import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';
import HeaderPage from '../components/HeaderPage';
import FooterPage from '../components/FooterPage';

const emptyQuestion = () => ({
  questionText: '',
  options: ['', '', '', ''],
  correctOption: 0,
});

function AdminPage() {
  const [exams, setExams] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState(10);
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [submitting, setSubmitting] = useState(false);

  const loadExams = async () => {
    try {
      const { data } = await api.get('/exams');
      setExams(data);
    } catch {
      toast.error('Failed to fetch exams');
    }
  };

  useEffect(() => {
    loadExams();
  }, []);

  const updateQuestionText = (idx, value) => {
    setQuestions((prev) => prev.map((q, i) => (i === idx ? { ...q, questionText: value } : q)));
  };

  const updateOption = (qIdx, oIdx, value) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q;
        const opts = [...q.options];
        opts[oIdx] = value;
        return { ...q, options: opts };
      })
    );
  };

  const updateCorrectOption = (qIdx, value) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === qIdx ? { ...q, correctOption: Number(value) } : q))
    );
  };

  const handleCreateExam = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/exams', {
        title,
        description,
        duration: Number(duration),
        questions,
      });
      toast.success('Exam created!');
      setTitle('');
      setDescription('');
      setDuration(10);
      setQuestions([emptyQuestion()]);
      loadExams();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create exam');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteExam = async (examId) => {
    try {
      await api.delete(`/exams/${examId}`);
      toast.success('Exam deleted');
      setExams((prev) => prev.filter((e) => e._id !== examId));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50">
      <HeaderPage />

      <main className="flex-grow container mx-auto px-4 py-12 max-w-5xl space-y-10">
        <h1 className="text-3xl font-bold text-indigo-900">Admin: Exam Management</h1>

        <form onSubmit={handleCreateExam} className="bg-white p-8 rounded-2xl shadow-lg space-y-6">
          <h2 className="text-xl font-bold text-gray-800">Create New Exam</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Computer Networks Quiz"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Duration (minutes)
              </label>
              <input
                type="number"
                min="1"
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              required
              rows="2"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="TCP/IP, routing, DNS, and HTTP basics."
            />
          </div>

          <div className="space-y-6">
            {questions.map((q, qIdx) => (
              <div key={qIdx} className="p-4 bg-indigo-50 rounded-xl space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-indigo-900">Question {qIdx + 1}</span>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== qIdx))}
                      className="text-xs text-red-600 font-semibold hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  required
                  placeholder="Enter question text"
                  value={q.questionText}
                  onChange={(e) => updateQuestionText(qIdx, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {q.options.map((opt, oIdx) => (
                    <input
                      key={oIdx}
                      type="text"
                      required
                      placeholder={`Option ${oIdx + 1}`}
                      value={opt}
                      onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-md bg-white"
                    />
                  ))}
                </div>

                <div className="flex items-center gap-3 text-sm">
                  <label className="font-medium text-gray-700">Correct Option:</label>
                  <select
                    value={q.correctOption}
                    onChange={(e) => updateCorrectOption(qIdx, e.target.value)}
                    className="px-3 py-1.5 border border-gray-300 rounded-md bg-white"
                  >
                    {q.options.map((_, oIdx) => (
                      <option key={oIdx} value={oIdx}>
                        Option {oIdx + 1}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setQuestions((prev) => [...prev, emptyQuestion()])}
              className="bg-indigo-100 text-indigo-800 font-semibold px-4 py-2 rounded-full hover:bg-indigo-200"
            >
              + Add Question
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-indigo-600 text-white font-semibold px-6 py-2 rounded-full hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? 'Creating...' : 'Create Exam'}
            </button>
          </div>
        </form>

        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Existing Exams ({exams.length})</h2>
          <div className="divide-y divide-gray-200">
            {exams.map((exam) => (
              <div key={exam._id} className="py-4 flex justify-between items-center gap-4">
                <div>
                  <p className="font-semibold text-gray-900">{exam.title}</p>
                  <p className="text-sm text-gray-500">
                    {exam.questions?.length || 0} questions · {exam.duration || 15} mins
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteExam(exam._id)}
                  className="bg-red-600 text-white text-sm font-semibold px-4 py-1.5 rounded-full hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>

      <FooterPage />
    </div>
  );
}

export default AdminPage;
