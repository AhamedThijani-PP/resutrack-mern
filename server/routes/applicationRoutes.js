const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication
} = require('../controllers/applicationController');
const { analyzeResume } = require('../controllers/resumeController');

router.route('/').get(getApplications).post(createApplication);
router.route('/:id').get(getApplicationById).patch(updateApplication).delete(deleteApplication);
router.post('/:id/analyze', upload.single('resume'), analyzeResume);

module.exports = router;
