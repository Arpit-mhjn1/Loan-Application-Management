import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, LogOut, Search, X } from 'lucide-react';
import { ActionButton, StatusBadge, Surface, TopBrandBar } from '../components/Polymorphic';
import { API_BASE_URL } from '../utils/finance';

export default function AdminDashboard() {
  const [applications, setApplications] = useState([]);
  const [comments, setComments] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [feedback, setFeedback] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const adminSession = localStorage.getItem('admin');
    if (!adminSession) {
      navigate('/login');
      return;
    }
    fetchApplications();
  }, [navigate]);

  const fetchApplications = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/loans/admin/all`);
      if (res.ok) {
        const data = await res.json();
        setApplications(data);
      }
    } catch {
      setFeedback({ type: 'error', text: 'Failed to connect to Spring Boot backend on port 8080.' });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin');
    navigate('/login');
  };

  const updateStatus = async (appId, status) => {
    const adminComments = (comments[appId] || '').trim();
    try {
      const res = await fetch(`${API_BASE_URL}/api/loans/admin/review/${appId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, comments: adminComments }),
      });
      if (res.ok) {
        setFeedback({ type: 'success', text: `Application #${appId} marked as ${status}.` });
        fetchApplications();
      } else {
        setFeedback({ type: 'error', text: `Could not update application #${appId}.` });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error while updating application.' });
    }
  };

  const metrics = useMemo(() => {
    const total = applications.length;
    const pending = applications.filter((a) => a.status === 'PENDING').length;
    const approvedApps = applications.filter((a) => a.status === 'APPROVED');
    const rejected = applications.filter((a) => a.status === 'REJECTED').length;
    const approvedVolume = approvedApps.reduce((acc, a) => acc + (Number(a.loanAmount) || 0), 0);
    const reviewed = approvedApps.length + rejected;
    const approvalRate = reviewed > 0 ? ((approvedApps.length / reviewed) * 100).toFixed(1) : '0.0';
    return { total, pending, approved: approvedApps.length, rejected, approvedVolume, approvalRate };
  }, [applications]);

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesStatus = statusFilter === 'ALL' || String(app.status).toUpperCase() === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        String(app.id).includes(q) ||
        (app.fullName || '').toLowerCase().includes(q) ||
        (app.loanType || '').toLowerCase().includes(q) ||
        (app.panAadhar || '').toLowerCase().includes(q)
      );
    });
  }, [applications, searchQuery, statusFilter]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <TopBrandBar
        subtitle="Admin Underwriting Portal · Validate 20× Ratios & Publish Decisions"
        rightSlot={
          <>
            <StatusBadge status="VERIFIED" label="Officer: Admin" />
            <ActionButton variant="crimson" size="sm" onClick={handleLogout}>
              <LogOut size={15} />
              Logout
            </ActionButton>
          </>
        }
      />

      {feedback && (
        <div
          className={`inline-banner inline-banner--${
            feedback.type === 'error' ? 'error' : 'success'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', fontWeight: 700 }}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 4 Executive KPI Cards */}
      <div className="kpi-grid-4">
        <Surface variant="glass" interactive style={{ padding: '18px 20px', borderRadius: 18 }}>
          <div className="field-label">Total Applications</div>
          <div className="font-mono" style={{ fontSize: '1.6rem', fontWeight: 700 }}>
            {String(metrics.total).padStart(2, '0')}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 2 }}>
            All active & historical
          </div>
        </Surface>

        <Surface variant="cobalt" style={{ padding: '18px 20px', borderRadius: 18 }}>
          <div className="field-label" style={{ color: 'var(--cobalt-hint)' }}>
            Pending Queue
          </div>
          <div
            className="font-mono"
            style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--cobalt-hint)' }}
          >
            {String(metrics.pending).padStart(2, '0')}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 2 }}>
            Requires officer review
          </div>
        </Surface>

        <Surface variant="glass" interactive style={{ padding: '18px 20px', borderRadius: 18 }}>
          <div className="field-label" style={{ color: 'var(--emerald-fg)' }}>
            Approved Volume
          </div>
          <div className="font-mono" style={{ fontSize: '1.6rem', fontWeight: 700 }}>
            ${metrics.approvedVolume.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 2 }}>
            {metrics.approved} approved loans
          </div>
        </Surface>

        <Surface variant="crimson" style={{ padding: '18px 20px', borderRadius: 18 }}>
          <div className="field-label" style={{ color: 'rgba(254, 226, 226, 0.9)' }}>
            Approval Rate
          </div>
          <div className="font-mono" style={{ fontSize: '1.6rem', fontWeight: 700 }}>
            {metrics.approvalRate}%
          </div>
          <div style={{ fontSize: '0.84rem', color: 'rgba(254, 226, 226, 0.88)', marginTop: 2 }}>
            CrimsonVault Risk Index
          </div>
        </Surface>
      </div>

      {/* Main Frosted Glass Queue Panel */}
      <Surface variant="glass" style={{ padding: '24px', borderRadius: 24 }}>
        {/* Search + Filter Toolbar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 14,
            marginBottom: 20,
          }}
        >
          <div
            className="poly-surface poly-surface--recessed"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 14px',
              borderRadius: 12,
              minWidth: 290,
              flex: '1 1 320px',
              maxWidth: 420,
            }}
          >
            <Search size={17} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search applicant name, PAN, loan type, or #ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                border: 'none',
                background: 'transparent',
                outline: 'none',
                width: '100%',
                color: 'var(--text-ink)',
                fontFamily: 'inherit',
                fontSize: '0.92rem',
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[
              { id: 'ALL', label: `All (${metrics.total})` },
              { id: 'PENDING', label: `Pending (${metrics.pending})` },
              { id: 'APPROVED', label: `Approved (${metrics.approved})` },
              { id: 'REJECTED', label: `Rejected (${metrics.rejected})` },
            ].map((tab) => (
              <ActionButton
                key={tab.id}
                variant={statusFilter === tab.id ? 'cobalt' : 'cream'}
                size="sm"
                onClick={() => setStatusFilter(tab.id)}
              >
                {tab.label}
              </ActionButton>
            ))}
          </div>
        </div>

        {/* Queue Table Header */}
        <div
          className="admin-table-row"
          style={{
            padding: '10px 16px',
            fontSize: '0.72rem',
            fontWeight: 700,
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
          }}
        >
          <div>ID</div>
          <div>Applicant & Loan Type</div>
          <div>Amount / Cap Ratio</div>
          <div>Status</div>
          <div>Officer Comment & Decision</div>
        </div>

        {/* Queue Rows */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filteredApps.length === 0 ? (
            <Surface variant="recessed" style={{ padding: 32, textAlign: 'center', borderRadius: 16 }}>
              <span style={{ color: 'var(--text-muted)' }}>No loan applications match your filters.</span>
            </Surface>
          ) : (
            filteredApps.map((app) => {
              const income = Number(app.monthlyIncome) || 0;
              const amount = Number(app.loanAmount) || 0;
              const ratio = income > 0 ? amount / income : 0;
              const exceedsCap = income > 0 && ratio > 20;
              const isPending = app.status === 'PENDING';

              return (
                <Surface
                  key={app.id}
                  variant="recessed"
                  className="admin-table-row"
                  style={{
                    padding: '14px 16px',
                    borderRadius: 16,
                    borderColor: isPending ? 'var(--cobalt-border)' : 'var(--border-cream)',
                    borderWidth: isPending ? '1.5px' : '1px',
                  }}
                >
                  <div className="font-mono" style={{ fontWeight: 700, color: 'var(--cobalt-hint)' }}>
                    #{app.id}
                  </div>

                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{app.fullName}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {app.loanType} Loan · {app.panAadhar || 'PAN Pending'}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontWeight: 700 }}>${amount.toLocaleString()}</div>
                    <div
                      style={{
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        color: exceedsCap ? 'var(--crimson-primary)' : 'var(--cobalt-hint)',
                        marginTop: 2,
                      }}
                    >
                      {income > 0 ? `${ratio.toFixed(1)}× Income` : 'Income N/A'}
                    </div>
                  </div>

                  <div>
                    <StatusBadge status={app.status} />
                  </div>

                  <div>
                    {isPending ? (
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <input
                          type="text"
                          placeholder="Add review note..."
                          className="field-control"
                          style={{ padding: '8px 12px', fontSize: '0.85rem', background: 'var(--glass-cream-strong)' }}
                          value={comments[app.id] || ''}
                          onChange={(e) => setComments({ ...comments, [app.id]: e.target.value })}
                        />
                        <ActionButton
                          size="sm"
                          variant="cream"
                          style={{ color: 'var(--emerald-fg)', borderColor: 'rgba(4,120,87,0.35)' }}
                          onClick={() => updateStatus(app.id, 'APPROVED')}
                          title="Approve application"
                        >
                          <Check size={15} />
                          Approve
                        </ActionButton>
                        <ActionButton
                          size="sm"
                          variant="crimson"
                          onClick={() => updateStatus(app.id, 'REJECTED')}
                          title="Reject application"
                        >
                          <X size={15} />
                          Reject
                        </ActionButton>
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                        {app.adminComments || 'No officer comments recorded'}
                      </span>
                    )}
                  </div>
                </Surface>
              );
            })
          )}
        </div>
      </Surface>
    </div>
  );
}
