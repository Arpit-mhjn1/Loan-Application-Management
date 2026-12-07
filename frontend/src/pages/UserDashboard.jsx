import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bell, Calculator, FileText, PlusCircle } from 'lucide-react';
import ApplicantLayout from '../components/ApplicantLayout';
import { ActionButton, StatusBadge, Surface } from '../components/Polymorphic';
import { fetchUserApplications, getStoredSession } from '../utils/api';

function OverviewContent({ user }) {
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUserApplications(user.id)
      .then(setApplications)
      .catch(() => setError('Could not reach backend on port 8080 to load applications.'));
  }, [user.id]);

  const totalRequested = applications.reduce((sum, a) => sum + (Number(a.loanAmount) || 0), 0);
  const pendingCount = applications.filter((a) => a.status === 'PENDING').length;
  const approvedCount = applications.filter((a) => a.status === 'APPROVED').length;
  const rejectedCount = applications.filter((a) => a.status === 'REJECTED').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {error && <div className="inline-banner inline-banner--error">{error}</div>}

      {/* 3 Executive Overview KPIs */}
      <div className="kpi-grid-3">
        <Surface variant="glass" interactive style={{ padding: '18px 20px', borderRadius: 18 }}>
          <div className="field-label">Total Applications</div>
          <div className="font-mono" style={{ fontSize: '1.6rem', fontWeight: 700, margin: '4px 0' }}>
            {String(applications.length).padStart(2, '0')}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            {pendingCount} Pending · {approvedCount} Approved · {rejectedCount} Rejected
          </div>
        </Surface>

        <Surface variant="cobalt" style={{ padding: '18px 20px', borderRadius: 18 }}>
          <div className="field-label" style={{ color: 'var(--cobalt-hint)' }}>
            Total Amount Requested
          </div>
          <div
            className="font-mono"
            style={{ fontSize: '1.6rem', fontWeight: 700, margin: '4px 0', color: 'var(--cobalt-hint)' }}
          >
            ${totalRequested.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Across all loan categories
          </div>
        </Surface>

        <Surface variant="crimson" style={{ padding: '18px 20px', borderRadius: 18 }}>
          <div className="field-label" style={{ color: 'rgba(254, 226, 226, 0.9)' }}>
            Ready for Another Loan?
          </div>
          <div className="font-mono" style={{ fontSize: '1.45rem', fontWeight: 700, margin: '4px 0' }}>
            Up to 20× Income
          </div>
          <div style={{ fontSize: '0.84rem', color: 'rgba(254, 226, 226, 0.9)' }}>
            Rates starting at 7.9% APR
          </div>
        </Surface>
      </div>

      {/* Feature Navigation Cards */}
      <div className="home-products-grid">
        {[
          {
            to: '/apply',
            title: 'New Application',
            desc: 'Submit Personal, Home, Education, or Business loans with 20× cap checks.',
            icon: PlusCircle,
            color: 'var(--crimson-primary)',
          },
          {
            to: '/applications',
            title: 'Track Status',
            desc: 'Filter submissions, inspect ratios, and read underwriting review notes.',
            icon: FileText,
            color: 'var(--cobalt-hint)',
          },
          {
            to: '/calculator',
            title: 'EMI Calculator',
            desc: 'Simulate monthly EMIs, interest split, and yearly repayment schedules.',
            icon: Calculator,
            color: 'var(--cobalt-hint)',
          },
          {
            to: '/notifications',
            title: 'Notifications',
            desc: 'Check approval updates, submission receipts, and officer feedback.',
            icon: Bell,
            color: 'var(--crimson-primary)',
          },
        ].map(({ to, title, desc, icon: Icon, color }) => (
          <Surface
            key={to}
            as={Link}
            to={to}
            variant="glass"
            interactive
            style={{
              padding: '20px',
              borderRadius: 18,
              textDecoration: 'none',
              color: 'inherit',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <Icon size={20} color={color} />
            <div style={{ fontWeight: 700, fontSize: '1rem' }}>{title}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              {desc}
            </div>
          </Surface>
        ))}
      </div>

      {/* Recent Applications Preview */}
      <Surface variant="glass" style={{ padding: '22px', borderRadius: 22 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 14,
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <h2 style={{ fontSize: '1.2rem' }}>Recent Applications</h2>
          <ActionButton as={Link} to="/applications" variant="cream" size="sm">
            View All Applications <ArrowRight size={14} />
          </ActionButton>
        </div>

        {applications.length === 0 ? (
          <Surface variant="recessed" style={{ padding: 28, textAlign: 'center', borderRadius: 16 }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: 12 }}>
              You haven&apos;t submitted any loan applications yet.
            </p>
            <ActionButton as={Link} to="/apply" variant="crimson" size="sm">
              <PlusCircle size={15} />
              Create Your First Application
            </ActionButton>
          </Surface>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {applications.slice(0, 3).map((app) => (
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
                    {app.loanType} Loan{' '}
                    <span className="font-mono" style={{ color: 'var(--cobalt-hint)', fontSize: '0.84rem' }}>
                      #{app.id}
                    </span>
                  </div>
                  <div className="font-mono" style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    ${Number(app.loanAmount || 0).toLocaleString()} · {app.reason || 'Underwriting review'}
                  </div>
                </div>
                <StatusBadge status={app.status} />
              </Surface>
            ))}
          </div>
        )}
      </Surface>
    </div>
  );
}

export default function UserDashboard() {
  const session = getStoredSession('user');
  return (
    <ApplicantLayout
      title={`Welcome back${session?.fullName ? `, ${session.fullName}` : ''}`}
      subtitle="Applicant Dashboard Overview · Manage loans, estimates, and underwriting status."
      actionSlot={
        <ActionButton as={Link} to="/apply" variant="crimson" size="sm">
          <PlusCircle size={16} />
          New Application
        </ActionButton>
      }
    >
      {(user) => <OverviewContent user={user} />}
    </ApplicantLayout>
  );
}
