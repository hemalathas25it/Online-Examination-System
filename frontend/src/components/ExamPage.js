import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../utils/api';
import useAuth from '../hooks/useAuth';
import HeaderPage from './HeaderPage';
import FooterPage from './FooterPage';

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function ExamPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();

  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const answersRef = useRef({});
  const submittedRef = useRef(false);

  useEffect(() => {
    const fetchExam = async () => {
      try {
        const { data } = await api.get(`/exams/${id}`);
        setExam(data);
        setTimeLeft((data.duration || 15) * 60);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load exam.');
      } finally {
        setLoading(false);
      }
    };
    fetchExam();
  }, [id]);

  const handleSubmit = useCallback(
    async (isAuto = false) => {
      if (!exam || submittedRef.current) return;
      submittedRef.current = true;
      setSubmitting(true);

      const answerArray = exam.questions.map((_, idx) =>
        typeof answersRef.current[idx] === 'number' ? answersRef.current[idx] : -1
      );

      try {
        const { data } = await api.post(`/exams/${id}/submit`, {
          answers: answerArray,
          autoSubmitted: isAuto,
        });
        setResult(data);
        if (isAuto) {
          toast.info('Time is up! Your exam was auto-submitted.');
        } else {
          toast.success('Exam submitted successfully!');
        }
        refreshProfile().catch(() => {});
      } catch (err) {
        submittedRef.current = false;
        toast.error(err.response?.data?.message || 'Submission failed. Please try again.');
      } finally {
        setSubmitting(false);
      }
    },
    [exam, id, refreshProfile]
  );

  useEffect(() => {
    if (!exam || result) return undefined;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [exam, result]);

  useEffect(() => {
    if (exam && timeLeft === 0 && !result && !submittedRef.current) {
      handleSubmit(true);
    }
  }, [exam, timeLeft, result, handleSubmit]);

  const handleChange = (questionIndex, optionIndex) => {
    const next = { ...answersRef.current, [questionIndex]: optionIndex };
    answersRef.current = next;
    setAnswers(next);
  };

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <HeaderPage />

      <main className="flex-grow container mx-auto px-4 py-10 max-w-4xl">
        {loading && (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600" />
          </div>
        )}

        {!loading && error && (
          <div className="bg-red-100 border border-red-300 text-red-700 p-6 rounded-xl text-center">
            <p className="mb-4">{error}</p>
            <button
              onClick={() => navigate('/exam')}
              className="bg-indigo-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-indigo-700"
            >
              Back to Exams
            </button>
          </div>
        )}

        {!loading && !error && result && (
          <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12">
            <div className="text-center mb-10">
              <h1 className="text-4xl font-extrabold text-indigo-900 mb-3">
                Score: {result.score} / {result.totalQuestions}
              </h1>
              <p className="text-xl text-gray-700 mb-2">
                {result.percentage}% {result.percentage >= 50 ? '— Passed' : '— Keep Practicing'}
              </p>
              {result.autoSubmitted && (
                <p className="text-sm text-amber-700 bg-amber-100 inline-block px-3 py-1 rounded-full">
                  Auto-submitted when timer expired
                </p>
              )}
            </div>

            <div className="space-y-4 mb-10">
              {result.review.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-5 rounded-xl border ${
                    item.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                  }`}
                >
                  <p className="font-semibold text-gray-900 mb-2">
                    {idx + 1}. {item.questionText}
                  </p>
                  <p className="text-sm text-gray-700">
                    Your answer:{' '}
                    <span className="font-medium">
                      {item.selectedOption >= 0 ? item.options[item.selectedOption] : 'Not answered'}
                    </span>
                  </p>
                  {!item.isCorrect && (
                    <p className="text-sm text-green-800 mt-1">
                      Correct answer: <span className="font-semibold">{item.options[item.correctOption]}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap justify-center gap-4">
              <button
                onClick={() => navigate('/exam')}
                className="py-3 px-8 bg-indigo-600 text-white font-semibold rounded-full hover:bg-indigo-700"
              >
                Back to Exams
              </button>
              <button
                onClick={() => navigate('/results')}
                className="py-3 px-8 bg-purple-600 text-white font-semibold rounded-full hover:bg-purple-700"
              >
                View All Results
              </button>
            </div>
          </div>
        )}

        {!loading && !error && exam && !result && (
          <div className="bg-white rounded-3xl shadow-xl p-6 md:p-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-gray-200 pb-6 mb-8">
              <div>
                <h1 className="text-3xl font-extrabold text-indigo-900">{exam.title}</h1>
                <p className="text-gray-600 mt-1">{exam.description}</p>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <span className="text-sm text-gray-600 font-medium">
                  Answered: {answeredCount}/{exam.questions.length}
                </span>
                <span
                  className={`px-4 py-2 rounded-full font-mono font-bold text-lg ${
                    timeLeft !== null && timeLeft <= 60
                      ? 'bg-red-100 text-red-700'
                      : 'bg-indigo-100 text-indigo-800'
                  }`}
                >
                  {timeLeft !== null ? formatTime(timeLeft) : '--:--'}
                </span>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit(false);
              }}
            >
              {exam.questions.map((question, index) => (
                <div key={index} className="mb-8 p-6 bg-indigo-50 rounded-2xl">
                  <h3 className="text-lg font-bold text-indigo-900 mb-4">
                    Question {index + 1}: {question.questionText}
                  </h3>
                  <div className="space-y-3">
                    {question.options.map((option, optionIndex) => (
                      <label
                        key={optionIndex}
                        className="flex items-center space-x-3 p-3 bg-white rounded-xl hover:bg-indigo-100 transition cursor-pointer"
                      >
                        <input
                          type="radio"
                          name={`question-${index}`}
                          value={optionIndex}
                          checked={answers[index] === optionIndex}
                          onChange={() => handleChange(index, optionIndex)}
                          className="h-5 w-5 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="text-gray-800">{option}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}

              <div className="flex justify-end mt-8">
                <button
                  type="submit"
                  disabled={submitting}
                  className="py-3 px-10 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-lg font-semibold rounded-full shadow-lg hover:from-indigo-700 hover:to-purple-700 disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : 'Submit Exam'}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      <FooterPage />
    </div>
  );
}

export default ExamPage;
