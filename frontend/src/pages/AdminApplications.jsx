import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Eye, Search, X } from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import DocumentViewerModal from '../components/DocumentViewerModal';
import { ActionButton, StatusBadge, Surface } from '../components/Polymorphic';
import { fetchAllApplications, reviewLoanApplication } from '../utils/api';

export default function AdminApplications() {
  const [applications, setApplications] = useState([]);
  const [comments, setComments] = useState({});
  const [expandedId, setExpandedId] = useState(null);
  const [viewerDoc, setViewerDoc] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [feedback, setFeedback] = useState(null);

  const loadQueue = () => {
    fetchAllApplications()
      .then(setApplications)
      .catch(() =>
        setFeedback({ type: 'error', text: 'Failed to connect to Spring Boot backend on port 8080.' })
      );
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const handleDecision = async (appId, status) => {
    const adminComments = (comments[appId] || '').trim();
    try {
      await reviewLoanApplication(appId, status, adminComments);
      setFeedback({ type: 'success', text: `Application #${appId} marked as ${status}.` });
      loadQueue();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const counts = useMemo(
    () => ({
      ALL: applications.length,
      PENDING: applications.filter((a) => a.status === 'PENDING').length,
      APPROVED: applications.filter((a) => a.status === 'APPROVED').length,
      REJECTED: applications.filter((a) => a.status === 'REJECTED').length,
    }),
    [applications]
  );

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      if (statusFilter !== 'ALL' && String(app.status).toUpperCase() !== statusFilter) {
        return false;
      }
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
    <AdminLayout subtitle="Full Underwriting Queue · Filter, Inspect Documents & Issue Decisions">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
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
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'inherit',
                fontWeight: 700,
              }}
            >
              Dismiss
            </button>
          </div>
        )}

        <Surface variant="glass" style={{ padding: '24px', borderRadius: 24 }}>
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
            <div>Applicant &amp; Loan Type</div>
            <div>Amount / Cap Ratio</div>
            <div>Status</div>
            <div>Officer Comment &amp; Documents</div>
          </div>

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
                const isExpanded = expandedId === app.id;

                return (
                  <Surface
                    key={app.id}
                    variant="recessed"
                    style={{
                      padding: '14px 16px',
                      borderRadius: 16,
                      borderColor: isPending ? 'var(--cobalt-border)' : 'var(--border-cream)',
                      borderWidth: isPending ? '1.5px' : '1px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                    }}
                  >
                    <div className="admin-table-row">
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
                            color: exceedsCap ? '#fda4af' : 'var(--cobalt-hint)',
                            marginTop: 2,
                          }}
                        >
                          {income > 0 ? `${ratio.toFixed(1)}× Income` : 'Income N/A'}
                        </div>
                      </div>

                      <div>
                        <StatusBadge status={app.status} />
                      </div>

                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        {isPending ? (
                          <>
                            <input
                              type="text"
                              placeholder="Add review note..."
                              className="field-control"
                              style={{
                                padding: '8px 12px',
                                fontSize: '0.85rem',
                                background: 'var(--glass-cream-strong)',
                                flex: '1 1 130px',
                              }}
                              value={comments[app.id] || ''}
                              onChange={(e) => setComments({ ...comments, [app.id]: e.target.value })}
                            />
                            <ActionButton
                              size="sm"
                              variant="emerald"
                              onClick={() => handleDecision(app.id, 'APPROVED')}
                            >
                              <Check size={15} />
                              Approve
                            </ActionButton>
                            <ActionButton
                              size="sm"
                              variant="crimson"
                              onClick={() => handleDecision(app.id, 'REJECTED')}
                            >
                              <X size={15} />
                              Reject
                            </ActionButton>
                          </>
                        ) : (
                          <>
                            <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)', flex: 1 }}>
                              {app.adminComments || 'No officer comments recorded'}
                            </span>
                            <ActionButton
                              size="sm"
                              variant="cobalt"
                              onClick={() =>
                                setViewerDoc({
                                  application: app,
                                  docType: 'id',
                                  filename: app.idProofPath,
                                })
                              }
                            >
                              <Eye size={14} />
                              View ID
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
                              View Income
                            </ActionButton>
                          </>
                        )}

                        <ActionButton
                          size="sm"
                          variant="ghost"
                          onClick={() => setExpandedId(isExpanded ? null : app.id)}
                          title="Inspect applicant file details"
                        >
                          {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </ActionButton>
                      </div>
                    </div>

                    {isExpanded && (
                      <Surface
                        variant="glass"
                        style={{
                          padding: '14px 16px',
                          borderRadius: 12,
                          fontSize: '0.85rem',
                          color: 'var(--text-muted)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 12,
                        }}
                      >
                        <div className="form-grid-2">
                          <div>
                            <strong>Date of Birth:</strong> {app.dob || 'Not provided'}
                          </div>
                          <div>
                            <strong>Employment:</strong> {app.employmentType || 'Not specified'}
                          </div>
                          <div>
                            <strong>Purpose:</strong> {app.reason || 'Not specified'}
                          </div>
                          <div>
                            <strong>Proof Files:</strong> {app.idProofPath || 'N/A'} ·{' '}
                            {app.incomeProofPath || 'N/A'}
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                          <ActionButton
                            size="sm"
                            variant="cobalt"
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
                    )}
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
          onDocumentUpdated={loadQueue}
        />
      </div>
    </AdminLayout>
  );
}
