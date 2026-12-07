import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Calculator,
  FileText,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  Shield,
} from 'lucide-react';
import { ActionButton, Surface } from './Polymorphic';
import { getStoredSession } from '../utils/api';

const APPLICANT_NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/apply', label: 'New Application', icon: PlusCircle },
  { to: '/applications', label: 'My Applications', icon: FileText },
  { to: '/calculator', label: 'EMI Calculator', icon: Calculator },
  { to: '/notifications', label: 'Notifications', icon: Bell },
];

/**
 * Shared protected layout for all Applicant portal feature routes.
 */
export default function ApplicantLayout({ title, subtitle, actionSlot, children }) {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const session = getStoredSession('user');
    if (!session) {
      navigate('/login');
      return;
    }
    setUser(session);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="dashboard-layout">
      <Surface
        as="aside"
        variant="glass"
        style={{
          padding: '22px 18px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          minHeight: 'calc(100vh - 76px)',
          gap: 24,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              paddingLeft: 4,
              textDecoration: 'none',
              color: 'var(--text-ink)',
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                display: 'grid',
                placeItems: 'center',
                background: 'var(--crimson-soft)',
                border: '1px solid rgba(250, 243, 230, 0.32)',
              }}
            >
              <Shield size={18} color="var(--crimson-primary)" />
            </div>
            <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>CrimsonVault</span>
          </Link>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 6 }} aria-label="Applicant Navigation">
            {APPLICANT_NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => `sidebar-nav-item ${isActive ? 'is-active' : ''}`}
              >
                <span className="sidebar-nav-indicator" />
                <Icon size={17} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Surface as="div" variant="recessed" style={{ padding: '12px 14px', borderRadius: 14 }}>
            <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{user.fullName}</div>
            <div
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.06em',
                color: 'var(--cobalt-hint)',
                textTransform: 'uppercase',
                marginTop: 2,
              }}
            >
              Applicant · ID #{user.id}
            </div>
          </Surface>

          <ActionButton variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut size={15} />
            Sign Out
          </ActionButton>
        </div>
      </Surface>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <h1 style={{ fontSize: '1.9rem', marginBottom: 4 }}>{title}</h1>
            {subtitle && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>{subtitle}</p>
            )}
          </div>
          {actionSlot}
        </div>

        {typeof children === 'function' ? children(user) : children}
      </div>
    </div>
  );
}
