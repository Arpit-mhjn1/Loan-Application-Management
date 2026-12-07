import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, ClipboardList, Eye } from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import DocumentViewerModal from '../components/DocumentViewerModal';
import { ActionButton, StatusBadge, Surface } from '../components/Polymorphic';
import { fetchAllApplications } from '../utils/api';

export default function AdminDashboard() {
  const [applications, setApplications] = useState([]);
  const [viewerDoc, setViewerDoc] = useState(null);
  const [error, setError] = useState('');

  const loadApps = () => {
    fetchAllApplications()
      .then(setApplications)
      .catch(() => setError('Failed to connect to Spring Boot backend on port 8080.'));
  };

  useEffect(() => {
    loadApps();
  }, []);

  const metrics = useMemo(() => {
    const total = applications.length;
    const pendingApps = applications.filter((a) => a.status === 'PENDING');
    const approvedApps = applications.filter((a) => a.status === 'APPROVED');
    const rejected = applications.filter((a) => a.status === 'REJECTED').length;
    const approvedVolume = approvedApps.reduce((acc, a) => acc + (Number(a.loanAmount) || 0), 0);
    const reviewed = approvedApps.length + rejected;
    const approvalRate = reviewed > 0 ? ((approvedApps.length / reviewed) * 100).toFixed(1) : '0.0';
    return {
      total,
      pendingApps,
      approved: approvedApps.length,
      approvedVolume,
      approvalRate,
    };
  }, [applications]);

  return (
    <AdminLayout subtitle="Executive Underwriting Overview · Portfolio Summary & Recent Applications">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {error && <div className="inline-banner inline-banner--error">{error}</div>}

      <div className="kpi-grid-4">
        <Surface variant="glass" interactive style={{ padding: '18px 20px', borderRadius: 18 }}>
          <div className="field-label">Total Applications</div>
          <div className="font-mono" style={{ fontSize: '1.6rem', fontWeight: 700 }}>
            {String(metrics.total).padStart(2, '0')}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 2 }}>
            All active &amp; historical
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
            {String(metrics.pendingApps.length).padStart(2, '0')}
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

      <div className="form-grid-2">
        <Surface
          as={Link}
          to="/admin/applications"
          variant="glass"
          interactive
          style={{
            padding: '22px',
            borderRadius: 20,
            textDecoration: 'none',
            color: 'inherit',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <ClipboardList size={24} color="var(--cobalt-hint)" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>Applications Queue</div>
              <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                Search, inspect KYC docs, leave comments, and Approve or Reject loans
              </div>
            </div>
          </div>
          <ArrowRight size={18} color="var(--cobalt-hint)" />
        </Surface>

        <Surface
          as={Link}
          to="/admin/reports"
          variant="glass"
          interactive
          style={{
            padding: '22px',
            borderRadius: 20,
            textDecoration: 'none',
            color: 'inherit',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <BarChart3 size={24} color="var(--crimson-primary)" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>Reports &amp; Analytics</div>
              <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                Loan category breakdown, 20× policy audit &amp; CSV report download
              </div>
            </div>
          </div>
          <ArrowRight size={18} color="var(--crimson-primary)" />
        </Surface>
      </div>

      {/* Recent Applications Snapshot (including Approved/Reviewed) */}
      <Surface variant="glass" style={{ padding: '22px', borderRadius: 22 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 14,
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <h2 style={{ fontSize: '1.2rem' }}>Recent Applications &amp; Documents</h2>
          <ActionButton as={Link} to="/admin/applications" variant="cobalt" size="sm">
            Open Review Queue <ArrowRight size={14} />
          </ActionButton>
        </div>

        {applications.length === 0 ? (
          <Surface variant="recessed" style={{ padding: 28, textAlign: 'center', borderRadius: 16 }}>
            <span style={{ color: 'var(--text-muted)' }}>No applications found yet.</span>
          </Surface>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {applications.slice(0, 5).map((app) => (
              <Surface
                key={app.id}
                variant="recessed"
                style={{
                  padding: '14px 16px',
                  borderRadius: 14,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700 }}>
                    {app.fullName} · {app.loanType} Loan{' '}
                    <span className="font-mono" style={{ color: 'var(--cobalt-hint)', fontSize: '0.84rem' }}>
                      #{app.id}
                    </span>
                  </div>
                  <div className="font-mono" style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    ${Number(app.loanAmount || 0).toLocaleString()} requested · Monthly Income $
                    {Number(app.monthlyIncome || 0).toLocaleString()}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <StatusBadge status={app.status} />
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
                </div>
              </Surface>
            ))}
          </div>
        )}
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
    </AdminLayout>
  );
}
