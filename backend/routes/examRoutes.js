const express = require('express');
const {
  getExams,
  getExamById,
  createExam,
  updateExam,
  deleteExam,
  submitExam,
  getMyResults,
} = require('../controllers/examController');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

// Must come before /:id so "results" is not treated as an exam ObjectId
router.get('/results/me', protect, getMyResults);

router.route('/').get(getExams).post(protect, admin, createExam);
router
  .route('/:id')
  .get(getExamById)
  .put(protect, admin, updateExam)
  .delete(protect, admin, deleteExam);
router.post('/:id/submit', protect, submitExam);

module.exports = router;
