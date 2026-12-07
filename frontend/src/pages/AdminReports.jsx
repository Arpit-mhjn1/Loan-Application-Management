import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import { ActionButton, Surface } from '../components/Polymorphic';
import { fetchAllApplications } from '../utils/api';
import { buildApplicationsCsv } from '../utils/finance';

const LOAN_CATEGORIES = ['Personal', 'Home', 'Education', 'Business'];

function ReportsContent() {
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAllApplications()
      .then(setApplications)
      .catch(() => setError('Could not load underwriting analytics from port 8080.'));
  }, []);

  const stats = useMemo(() => {
    const total = applications.length;
    const totalRequested = applications.reduce((sum, a) => sum + (Number(a.loanAmount) || 0), 0);
    const avgTicket = total > 0 ? Math.round(totalRequested / total) : 0;
    const compliantCount = applications.filter((a) => {
      const inc = Number(a.monthlyIncome) || 0;
      return inc > 0 && Number(a.loanAmount) <= inc * 20;
    }).length;

    const byType = LOAN_CATEGORIES.map((type) => {
      const matching = applications.filter(
        (a) => String(a.loanType || '').toLowerCase() === type.toLowerCase()
      );
      const volume = matching.reduce((sum, a) => sum + (Number(a.loanAmount) || 0), 0);
      const approved = matching.filter((a) => a.status === 'APPROVED').length;
      const share = total > 0 ? Math.round((matching.length / total) * 100) : 0;
      return { type, count: matching.length, volume, approved, share };
    });

    return { total, totalRequested, avgTicket, compliantCount, byType };
  }, [applications]);

  const handleExportCsv = () => {
    const csv = buildApplicationsCsv(applications);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'loan-underwriting-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {error && <div className="inline-banner inline-banner--error">{error}</div>}

      <div className="kpi-grid-4">
        <Surface variant="glass" style={{ padding: '18px 20px', borderRadius: 18 }}>
          <div className="field-label">Total Requested Volume</div>
          <div className="font-mono" style={{ fontSize: '1.55rem', fontWeight: 700 }}>
            ${stats.totalRequested.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 2 }}>
            Across {stats.total} submissions
          </div>
        </Surface>

        <Surface variant="glass" style={{ padding: '18px 20px', borderRadius: 18 }}>
          <div className="field-label">Average Loan Size</div>
          <div className="font-mono" style={{ fontSize: '1.55rem', fontWeight: 700 }}>
            ${stats.avgTicket.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 2 }}>
            Portfolio mean ticket
          </div>
        </Surface>

        <Surface variant="cobalt" style={{ padding: '18px 20px', borderRadius: 18 }}>
          <div className="field-label" style={{ color: 'var(--cobalt-hint)' }}>
            20× Cap Compliance
          </div>
          <div
            className="font-mono"
            style={{ fontSize: '1.55rem', fontWeight: 700, color: 'var(--cobalt-hint)' }}
          >
            {stats.compliantCount} / {stats.total}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 2 }}>
            Within income policy limit
          </div>
        </Surface>

        <Surface
          variant="crimson"
          style={{
            padding: '18px 20px',
            borderRadius: 18,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div className="field-label" style={{ color: 'rgba(254, 226, 226, 0.9)' }}>
            Export Audit Data
          </div>
          <ActionButton
            variant="cream"
            size="sm"
            onClick={handleExportCsv}
            disabled={applications.length === 0}
          >
            <Download size={15} />
            Download CSV Report
          </ActionButton>
        </Surface>
      </div>

      {/* Category Distribution Breakdown */}
      <Surface variant="glass" style={{ padding: '24px', borderRadius: 24 }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: 16 }}>Portfolio Distribution by Loan Type</h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {stats.byType.map((item) => (
            <Surface key={item.type} variant="recessed" style={{ padding: '16px 18px', borderRadius: 16 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                  marginBottom: 8,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                  {item.type} Loan{' '}
                  <span style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.88rem' }}>
                    ({item.count} apps · {item.approved} approved)
                  </span>
                </div>
                <div className="font-mono" style={{ fontWeight: 700, color: 'var(--cobalt-hint)' }}>
                  ${item.volume.toLocaleString()} ({item.share}%)
                </div>
              </div>

              <div style={{ height: 9, borderRadius: 999, background: 'rgba(36, 3, 10, 0.55)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${item.share}%`,
                    height: '100%',
                    borderRadius: 999,
                    background:
                      item.type === 'Home' || item.type === 'Business'
                        ? 'var(--crimson-primary)'
                        : 'var(--cobalt-fill)',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </Surface>
          ))}
        </div>
      </Surface>
    </div>
  );
}

export default function AdminReports() {
  return (
    <AdminLayout subtitle="Portfolio Analytics · Volume Breakdown, Cap Compliance & CSV Export">
      <ReportsContent />
    </AdminLayout>
  );
}
