import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import ApplicantLayout from '../components/ApplicantLayout';
import { ActionButton, StatusBadge, Surface } from '../components/Polymorphic';
import { fetchUserApplications } from '../utils/api';

function NotificationsContent({ user }) {
  const storageKey = `read_notifications_${user.id}`;
  const [applications, setApplications] = useState([]);
  const [readIds, setReadIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || '[]');
    } catch {
      return [];
    }
  });
  const [filterMode, setFilterMode] = useState('ALL');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUserApplications(user.id)
      .then(setApplications)
      .catch(() => setError('Could not load status alerts from port 8080.'));
  }, [user.id]);

  const notifications = useMemo(
    () =>
      applications.map((app) => {
        const key = `${app.id}-${app.status}`;
        let headline = `${app.loanType} Loan (#${app.id}) submitted`;
        let detail = `Amount $${Number(app.loanAmount || 0).toLocaleString()} is currently awaiting officer review.`;
        if (app.status === 'APPROVED') {
          headline = `${app.loanType} Loan (#${app.id}) approved`;
          detail = app.adminComments || 'Approved by underwriting officer.';
        } else if (app.status === 'REJECTED') {
          headline = `${app.loanType} Loan (#${app.id}) requires attention`;
          detail = app.adminComments || 'Application was declined during underwriting review.';
        }
        return {
          key,
          status: app.status,
          headline,
          detail,
          isRead: readIds.includes(key),
        };
      }),
    [applications, readIds]
  );

  const persistRead = (next) => {
    setReadIds(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  };

  const markRead = (key) => {
    if (!readIds.includes(key)) persistRead([...readIds, key]);
  };

  const markAllRead = () => {
    persistRead(notifications.map((n) => n.key));
  };

  const visible =
    filterMode === 'UNREAD' ? notifications.filter((n) => !n.isRead) : notifications;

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
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', gap: 8 }}>
            <ActionButton
              variant={filterMode === 'ALL' ? 'cobalt' : 'cream'}
              size="sm"
              onClick={() => setFilterMode('ALL')}
            >
              All ({notifications.length})
            </ActionButton>
            <ActionButton
              variant={filterMode === 'UNREAD' ? 'cobalt' : 'cream'}
              size="sm"
              onClick={() => setFilterMode('UNREAD')}
            >
              Unread ({notifications.filter((n) => !n.isRead).length})
            </ActionButton>
          </div>

          {notifications.length > 0 && (
            <ActionButton variant="ghost" size="sm" onClick={markAllRead}>
              <CheckCheck size={15} />
              Mark All Read
            </ActionButton>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {visible.length === 0 ? (
            <Surface variant="recessed" style={{ padding: 28, textAlign: 'center', borderRadius: 16 }}>
              <p style={{ color: 'var(--text-muted)', marginBottom: 12 }}>
                No notifications to display right now.
              </p>
              <ActionButton as={Link} to="/apply" variant="crimson" size="sm">
                Submit a New Application
              </ActionButton>
            </Surface>
          ) : (
            visible.map((item) => (
              <Surface
                key={item.key}
                variant={item.isRead ? 'recessed' : 'cobalt'}
                style={{
                  padding: '16px 18px',
                  borderRadius: 16,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 14,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  <Bell
                    size={18}
                    color={item.isRead ? 'var(--text-muted)' : 'var(--cobalt-hint)'}
                    style={{ marginTop: 2 }}
                  />
                  <div>
                    <div style={{ fontWeight: 700 }}>{item.headline}</div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 3 }}>
                      {item.detail}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <StatusBadge status={item.status} />
                  {!item.isRead && (
                    <ActionButton variant="cream" size="sm" onClick={() => markRead(item.key)}>
                      Mark Read
                    </ActionButton>
                  )}
                </div>
              </Surface>
            ))
          )}
        </div>
      </Surface>
    </div>
  );
}

export default function Notifications() {
  return (
    <ApplicantLayout
      title="Notifications & Updates"
      subtitle="Stay updated on loan submissions and officer underwriting decisions."
    >
      {(user) => <NotificationsContent user={user} />}
    </ApplicantLayout>
  );
}
