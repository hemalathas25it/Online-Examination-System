const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true, trim: true },
  options: {
    type: [{ type: String, required: true, trim: true }],
    validate: [(arr) => arr.length >= 2, 'Each question must have at least 2 options'],
  },
  correctOption: { type: Number, required: true, min: 0 },
});

const examSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    duration: { type: Number, default: 15, min: 1 },
    questions: {
      type: [questionSchema],
      validate: [(arr) => arr.length >= 1, 'An exam must contain at least 1 question'],
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Exam', examSchema);
