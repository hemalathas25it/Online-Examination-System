const Exam = require('../models/Exam');
const Result = require('../models/Result');
const User = require('../models/User');

const validateQuestions = (questions) => {
  if (!Array.isArray(questions) || questions.length === 0) {
    return 'Exam must include at least one question';
  }
  for (let i = 0; i < questions.length; i += 1) {
    const q = questions[i];
    if (!q.questionText || !q.questionText.trim()) {
      return `Question ${i + 1} text is required`;
    }
    if (!Array.isArray(q.options) || q.options.length < 2) {
      return `Question ${i + 1} must have at least 2 options`;
    }
    if (
      typeof q.correctOption !== 'number' ||
      q.correctOption < 0 ||
      q.correctOption >= q.options.length
    ) {
      return `Question ${i + 1} has an invalid correctOption index`;
    }
  }
  return null;
};

const getExams = async (req, res, next) => {
  try {
    const exams = await Exam.find({})
      .select('-questions.correctOption')
      .sort({ createdAt: -1 });
    res.json(exams);
  } catch (error) {
    next(error);
  }
};

const getExamById = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id).select('-questions.correctOption');
    if (!exam) {
      res.status(404);
      throw new Error('Exam not found');
    }
    res.json(exam);
  } catch (error) {
    next(error);
  }
};

const createExam = async (req, res, next) => {
  try {
    const { title, description, duration, questions } = req.body;
    if (!title || !description) {
      res.status(400);
      throw new Error('Title and description are required');
    }

    const qError = validateQuestions(questions);
    if (qError) {
      res.status(400);
      throw new Error(qError);
    }

    const exam = await Exam.create({
      title: title.trim(),
      description: description.trim(),
      duration: Number(duration) > 0 ? Number(duration) : 15,
      questions,
      createdBy: req.user._id,
    });

    res.status(201).json(exam);
  } catch (error) {
    next(error);
  }
};

const updateExam = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) {
      res.status(404);
      throw new Error('Exam not found');
    }

    const { title, description, duration, questions } = req.body;
    if (title) exam.title = title.trim();
    if (description) exam.description = description.trim();
    if (duration && Number(duration) > 0) exam.duration = Number(duration);
    if (questions) {
      const qError = validateQuestions(questions);
      if (qError) {
        res.status(400);
        throw new Error(qError);
      }
      exam.questions = questions;
    }

    const updated = await exam.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

const deleteExam = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) {
      res.status(404);
      throw new Error('Exam not found');
    }
    await exam.deleteOne();
    res.json({ message: 'Exam deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const submitExam = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) {
      res.status(404);
      throw new Error('Exam not found');
    }

    const { answers = [], autoSubmitted = false } = req.body;
    let score = 0;

    const review = exam.questions.map((question, index) => {
      const selectedOption =
        Array.isArray(answers) && typeof answers[index] === 'number' ? answers[index] : -1;
      const isCorrect = selectedOption === question.correctOption;
      if (isCorrect) score += 1;

      return {
        questionText: question.questionText,
        options: question.options,
        selectedOption,
        correctOption: question.correctOption,
        isCorrect,
      };
    });

    const totalQuestions = exam.questions.length;
    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

    const result = await Result.create({
      user: req.user._id,
      exam: exam._id,
      examTitle: exam.title,
      score,
      totalQuestions,
      percentage,
      autoSubmitted: Boolean(autoSubmitted),
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { examsTaken: 1 } });

    res.status(201).json({
      _id: result._id,
      examTitle: exam.title,
      score,
      totalQuestions,
      percentage,
      autoSubmitted: result.autoSubmitted,
      submittedAt: result.submittedAt,
      review,
    });
  } catch (error) {
    next(error);
  }
};

const getMyResults = async (req, res, next) => {
  try {
    const results = await Result.find({ user: req.user._id }).sort({ submittedAt: -1 });
    res.json(results);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getExams,
  getExamById,
  createExam,
  updateExam,
  deleteExam,
  submitExam,
  getMyResults,
};
