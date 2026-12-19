import { useState } from 'react';
import { Upload, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { analyzeResume } from '../services/api';

export default function AtsReviewPanel({ app, onClose, onUpdated }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!app) return null;

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Select a PDF resume first.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const updated = await analyzeResume(app._id, file);
      onUpdated(updated);
      setFile(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze resume.');
    } finally {
      setLoading(false);
    }
  };

  const ats = app.atsAnalysis;

  return (
    <div className="modal-backdrop">
      <div className="modal-card wide">
        <div className="modal-header">
          <div>
            <h2>{app.role}</h2>
            <p className="muted">{app.company} • {app.status}</p>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleAnalyze} className="upload-box">
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
          <button type="submit" className="btn-primary" disabled={loading}>
            <Upload size={16} />
            {loading ? 'Analyzing...' : 'Run ATS Check'}
          </button>
        </form>

        {error && <div className="alert-error">{error}</div>}

        {ats ? (
          <div className="ats-report">
            <div className="score-banner">
              <div className={`score-circle ${ats.matchScore >= 75 ? 'good' : ats.matchScore >= 50 ? 'mid' : 'low'}`}>
                {ats.matchScore}%
              </div>
              <div>
                <h3>ATS Match Score</h3>
                <p>{ats.summary}</p>
                <small className="muted">Resume: {app.resumeFileName}</small>
              </div>
            </div>

            <div className="kw-grid">
              <div>
                <h4><CheckCircle2 size={15} /> Matched Keywords ({ats.matchedKeywords.length})</h4>
                <div className="chip-list">
                  {ats.matchedKeywords.map((kw) => (
                    <span key={kw} className="chip chip-ok">{kw}</span>
                  ))}
                </div>
              </div>
              <div>
                <h4><AlertCircle size={15} /> Missing Keywords ({ats.missingKeywords.length})</h4>
                <div className="chip-list">
                  {ats.missingKeywords.map((kw) => (
                    <span key={kw} className="chip chip-miss">{kw}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="suggestions">
              <h4>Recommendations</h4>
              <ul>
                {ats.suggestions.map((s, idx) => <li key={idx}>{s}</li>)}
              </ul>
            </div>
          </div>
        ) : (
          <p className="muted">Upload a PDF resume above to compare it against this job description.</p>
        )}
      </div>
    </div>
  );
}
