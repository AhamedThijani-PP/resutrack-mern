import { useEffect, useState } from 'react';
import { Plus, Trash2, FileText, Search } from 'lucide-react';
import {
  fetchApplications,
  createApplication,
  updateApplication,
  deleteApplication
} from './services/api';
import ApplicationModal from './components/ApplicationModal';
import AtsReviewPanel from './components/AtsReviewPanel';
import './index.css';

const COLUMNS = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];

export default function App() {
  const [apps, setApps] = useState([]);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');

  const load = async (q = search) => {
    try {
      const data = await fetchApplications(q ? { search: q } : {});
      setApps(data);
      setError('');
    } catch {
      setError('Cannot reach backend API. Ensure server is running on port 5000.');
    }
  };

  useEffect(() => {
    load('');
  }, []);

  const handleCreate = async (payload) => {
    const created = await createApplication(payload);
    setApps((prev) => [created, ...prev]);
  };

  const handleStatusChange = async (id, status) => {
    const updated = await updateApplication(id, { status });
    setApps((prev) => prev.map((a) => (a._id === id ? updated : a)));
  };

  const handleDelete = async (id) => {
    await deleteApplication(id);
    setApps((prev) => prev.filter((a) => a._id !== id));
    if (selected?._id === id) setSelected(null);
  };

  const handleUpdated = (updated) => {
    setApps((prev) => prev.map((a) => (a._id === updated._id ? updated : a)));
    setSelected(updated);
  };

  return (
    <div className="container">
      <header className="topbar">
        <div>
          <h1>ResuTrack AI</h1>
          <p className="muted">ATS Resume Reviewer &amp; Job Application Tracker</p>
        </div>
        <div className="topbar-actions">
          <div className="search-wrap">
            <Search size={16} />
            <input
              placeholder="Search company or role..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                load(e.target.value);
              }}
            />
          </div>
          <button className="btn-primary" onClick={() => setShowAdd(true)}>
            <Plus size={16} /> Add Job
          </button>
        </div>
      </header>

      {error && <div className="alert-error">{error}</div>}

      <div className="kanban">
        {COLUMNS.map((col) => {
          const items = apps.filter((a) => a.status === col);
          return (
            <div key={col} className="column">
              <div className="column-head">
                <h3>{col}</h3>
                <span className="badge">{items.length}</span>
              </div>
              <div className="card-list">
                {items.map((item) => (
                  <div key={item._id} className="job-card">
                    <div className="job-card-top">
                      <strong>{item.role}</strong>
                      {item.atsAnalysis && (
                        <span className="score-pill">{item.atsAnalysis.matchScore}%</span>
                      )}
                    </div>
                    <p className="muted">{item.company}</p>
                    <select
                      value={item.status}
                      onChange={(e) => handleStatusChange(item._id, e.target.value)}
                    >
                      {COLUMNS.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <div className="card-actions">
                      <button className="btn-secondary" onClick={() => setSelected(item)}>
                        <FileText size={14} /> ATS Check
                      </button>
                      <button className="icon-btn danger" onClick={() => handleDelete(item._id)}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {showAdd && (
        <ApplicationModal onClose={() => setShowAdd(false)} onSave={handleCreate} />
      )}

      {selected && (
        <AtsReviewPanel
          app={selected}
          onClose={() => setSelected(null)}
          onUpdated={handleUpdated}
        />
      )}
    </div>
  );
}
