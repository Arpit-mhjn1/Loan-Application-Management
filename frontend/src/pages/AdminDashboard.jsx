import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, LogOut, Check, X } from 'lucide-react';

export default function AdminDashboard() {
  const [applications, setApplications] = useState([]);
  const [comments, setComments] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    // Basic auth check for admin (in production, use real JWT/session tokens)
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const res = await fetch('http://localhost:8080/api/loans/admin/all');
      if (res.ok) {
        const data = await res.json();
        setApplications(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    navigate('/login');
  };

  const updateStatus = async (appId, status) => {
    const adminComments = comments[appId] || '';
    try {
      const res = await fetch(`http://localhost:8080/api/loans/admin/review/${appId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, comments: adminComments })
      });
      if (res.ok) {
        alert(`Application ${status}`);
        fetchApplications();
      }
    } catch (err) {
      alert('Error updating status');
    }
  };

  return (
    <div>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <ShieldAlert size={32} color="var(--primary-color)" />
          <div>
            <h2 style={{ margin: 0 }}>Admin Portal</h2>
            <p style={{ margin: 0 }}>Review and manage all loan applications</p>
          </div>
        </div>
        <button onClick={handleLogout} className="btn" style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }}>
          <LogOut size={18} style={{ marginRight: '8px' }} /> Logout
        </button>
      </header>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr 1fr 2fr', gap: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1rem', fontWeight: 'bold', color: 'var(--text-muted)' }}>
          <div>ID</div>
          <div>Applicant</div>
          <div>Amount</div>
          <div>Status</div>
          <div>Actions</div>
        </div>

        {applications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No applications found.</div>
        ) : (
          applications.map(app => (
            <div key={app.id} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr 1fr 2fr', gap: '1rem', alignItems: 'center', padding: '1rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <div>#{app.id}</div>
              <div>
                <div style={{ fontWeight: '500' }}>{app.fullName}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{app.loanType}</div>
              </div>
              <div>${app.loanAmount.toLocaleString()}</div>
              <div>
                <span style={{ 
                  padding: '4px 8px', 
                  borderRadius: '12px', 
                  fontSize: '0.8rem', 
                  fontWeight: '600',
                  background: app.status === 'APPROVED' ? 'rgba(16, 185, 129, 0.2)' : app.status === 'REJECTED' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(99, 102, 241, 0.2)',
                  color: app.status === 'APPROVED' ? 'var(--accent-color)' : app.status === 'REJECTED' ? 'var(--danger-color)' : 'var(--primary-color)'
                }}>
                  {app.status}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {app.status === 'PENDING' ? (
                  <>
                    <input 
                      type="text" 
                      placeholder="Comments..." 
                      className="form-input" 
                      style={{ padding: '0.5rem', width: '120px' }}
                      value={comments[app.id] || ''}
                      onChange={(e) => setComments({...comments, [app.id]: e.target.value})}
                    />
                    <button onClick={() => updateStatus(app.id, 'APPROVED')} className="btn btn-accent" style={{ padding: '0.5rem' }} title="Approve">
                      <Check size={16} />
                    </button>
                    <button onClick={() => updateStatus(app.id, 'REJECTED')} className="btn btn-danger" style={{ padding: '0.5rem' }} title="Reject">
                      <X size={16} />
                    </button>
                  </>
                ) : (
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{app.adminComments || 'No comments'}</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
