import { useState } from 'react';
import { X } from 'lucide-react';

export default function ApplicationModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    company: '',
    role: '',
    status: 'Wishlist',
    jobUrl: '',
    jobDescription: '',
    notes: ''
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim() || !form.jobDescription.trim()) {
      setError('Company, role, and job description are required.');
      return;
    }
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save application.');
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h2>Add Job Application</h2>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <input
            placeholder="Company *"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
          />
          <input
            placeholder="Role Title *"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            {['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <input
            placeholder="Job Posting URL (optional)"
            value={form.jobUrl}
            onChange={(e) => setForm({ ...form, jobUrl: e.target.value })}
          />
          <textarea
            rows="6"
            placeholder="Paste Job Description *"
            value={form.jobDescription}
            onChange={(e) => setForm({ ...form, jobDescription: e.target.value })}
          />
          <textarea
            rows="2"
            placeholder="Notes (optional)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <button type="submit" className="btn-primary">Save Application</button>
        </form>
      </div>
    </div>
  );
}
