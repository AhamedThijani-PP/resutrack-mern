const pdfParse = require('pdf-parse');
const Application = require('../models/Application');
const { analyzeResumeAgainstJD } = require('../utils/atsScorer');

const analyzeResume = async (req, res, next) => {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) {
      return res.status(404).json({ success: false, error: 'Application not found' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Please upload a PDF resume file' });
    }

    const parsed = await pdfParse(req.file.buffer);
    const resumeText = (parsed.text || '').trim();

    if (!resumeText) {
      return res.status(422).json({
        success: false,
        error: 'Could not extract text from PDF. Ensure it is not a scanned image.'
      });
    }

    const analysis = analyzeResumeAgainstJD(resumeText, app.jobDescription);
    app.resumeFileName = req.file.originalname;
    app.atsAnalysis = analysis;
    await app.save();

    res.json({ success: true, data: app });
  } catch (err) {
    next(err);
  }
};

module.exports = { analyzeResume };
