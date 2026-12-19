const mongoose = require('mongoose');

const atsAnalysisSchema = new mongoose.Schema(
  {
    matchScore: { type: Number, min: 0, max: 100, required: true },
    matchedKeywords: [{ type: String }],
    missingKeywords: [{ type: String }],
    suggestions: [{ type: String }],
    summary: { type: String, required: true },
    engine: { type: String, default: 'local-keyword-matcher' },
    analyzedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: 120
    },
    role: {
      type: String,
      required: [true, 'Role title is required'],
      trim: true,
      maxlength: 120
    },
    jobDescription: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true
    },
    status: {
      type: String,
      enum: ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'],
      default: 'Wishlist'
    },
    jobUrl: { type: String, trim: true, default: '' },
    appliedDate: { type: Date, default: Date.now },
    notes: { type: String, default: '' },
    resumeFileName: { type: String, default: '' },
    atsAnalysis: { type: atsAnalysisSchema, default: null }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Application', applicationSchema);
