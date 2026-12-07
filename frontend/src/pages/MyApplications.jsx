import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, FileText, PlusCircle, Search } from 'lucide-react';
import ApplicantLayout from '../components/ApplicantLayout';
import DocumentViewerModal from '../components/DocumentViewerModal';
import { ActionButton, StatusBadge, Surface } from '../components/Polymorphic';
import { fetchUserApplications } from '../utils/api';

function MyApplicationsContent({ user }) {
  const [applications, setApplications] = useState([]);
  const [viewerDoc, setViewerDoc] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');

  const loadApps = () => {
    fetchUserApplications(user.id)
      .then(setApplications)
      .catch(() => setError('Could not load applications from port 8080.'));
  };

  useEffect(() => {
    loadApps();
  }, [user.id]);

  const counts = useMemo(
    () => ({
      ALL: applications.length,
      PENDING: applications.filter((a) => a.status === 'PENDING').length,
      APPROVED: applications.filter((a) => a.status === 'APPROVED').length,
      REJECTED: applications.filter((a) => a.status === 'REJECTED').length,
    }),
    [applications]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      if (statusFilter !== 'ALL' && String(app.status).toUpperCase() !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        String(app.id).includes(q) ||
        (app.loanType || '').toLowerCase().includes(q) ||
        (app.reason || '').toLowerCase().includes(q) ||
        (app.panAadhar || '').toLowerCase().includes(q)
      );
    });
  }, [applications, statusFilter, searchQuery]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {error && <div className="inline-banner inline-banner--error">{error}</div>}

      <Surface variant="glass" style={{ padding: '22px', borderRadius: 22 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 18,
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
              minWidth: 260,
              flex: '1 1 280px',
              maxWidth: 380,
            }}
          >
            <Search size={16} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search by loan type, #ID, PAN, or reason..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                border: 'none',
                background: 'transparent',
                outline: 'none',
                width: '100%',
                color: 'var(--text-ink)',
                fontFamily: 'inherit',
                fontSize: '0.9rem',
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
              <ActionButton
                key={st}
                variant={statusFilter === st ? 'cobalt' : 'cream'}
                size="sm"
                onClick={() => setStatusFilter(st)}
              >
                {st} ({counts[st]})
              </ActionButton>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filtered.length === 0 ? (
            <Surface variant="recessed" style={{ padding: 32, textAlign: 'center', borderRadius: 16 }}>
              <p style={{ color: 'var(--text-muted)', marginBottom: 12 }}>
                No applications match your current filter.
              </p>
              <ActionButton as={Link} to="/apply" variant="crimson" size="sm">
                <PlusCircle size={15} />
                Apply for a Loan
              </ActionButton>
            </Surface>
          ) : (
            filtered.map((app) => {
              const income = Number(app.monthlyIncome) || 0;
              const amount = Number(app.loanAmount) || 0;
              const ratio = income > 0 ? (amount / income).toFixed(1) : 'N/A';

              return (
                <Surface
                  key={app.id}
                  variant="recessed"
                  style={{
                    padding: '18px 20px',
                    borderRadius: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <FileText size={18} color="var(--crimson-primary)" />
                      <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>{app.loanType} Loan</span>
                      <span className="font-mono" style={{ color: 'var(--cobalt-hint)', fontWeight: 700 }}>
                        #{app.id}
                      </span>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>

                  <div className="form-grid-2" style={{ fontSize: '0.87rem', color: 'var(--text-muted)' }}>
                    <div>
                      <strong>Requested:</strong>{' '}
                      <span className="font-mono">${amount.toLocaleString()}</span> ({ratio}× monthly income)
                    </div>
                    <div>
                      <strong>Employment:</strong> {app.employmentType || 'Not specified'} · PAN/ID:{' '}
                      <span className="font-mono">{app.panAadhar || 'N/A'}</span>
                    </div>
                    <div>
                      <strong>Purpose:</strong> {app.reason || 'General financing'}
                    </div>
                    <div>
                      <strong>Documents:</strong> {app.idProofPath || 'ID'} · {app.incomeProofPath || 'Income'}
                    </div>
                  </div>

                  {app.adminComments && (
                    <div className="inline-banner inline-banner--cobalt" style={{ padding: '8px 12px' }}>
                      <span>
                        <strong>Officer Feedback:</strong> {app.adminComments}
                      </span>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <ActionButton
                      size="sm"
                      variant="cream"
                      onClick={() =>
                        setViewerDoc({
                          application: app,
                          docType: 'id',
                          filename: app.idProofPath,
                        })
                      }
                    >
                      <Eye size={14} />
                      View ID Proof
                    </ActionButton>
                    <ActionButton
                      size="sm"
                      variant="cream"
                      onClick={() =>
                        setViewerDoc({
                          application: app,
                          docType: 'income',
                          filename: app.incomeProofPath,
                        })
                      }
                    >
                      <Eye size={14} />
                      View Income Proof
                    </ActionButton>
                  </div>
                </Surface>
              );
            })
          )}
        </div>
      </Surface>

      <DocumentViewerModal
        isOpen={Boolean(viewerDoc)}
        onClose={() => setViewerDoc(null)}
        application={viewerDoc?.application}
        docType={viewerDoc?.docType}
        filename={viewerDoc?.filename}
        onDocumentUpdated={loadApps}
      />
    </div>
  );
}

export default function MyApplications() {
  return (
    <ApplicantLayout
      title="My Applications"
      subtitle="Full status history, submitted documents, and underwriting feedback."
      actionSlot={
        <ActionButton as={Link} to="/apply" variant="crimson" size="sm">
          <PlusCircle size={16} />
          New Application
        </ActionButton>
      }
    >
      {(user) => <MyApplicationsContent user={user} />}
    </ApplicantLayout>
  );
}
