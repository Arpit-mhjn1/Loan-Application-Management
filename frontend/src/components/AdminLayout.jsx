import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { BarChart3, ClipboardList, LayoutDashboard, LogOut } from 'lucide-react';
import { ActionButton, StatusBadge, Surface, TopBrandBar } from './Polymorphic';
import { getStoredSession } from '../utils/api';

const ADMIN_NAV = [
  { to: '/admin', end: true, label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/applications', label: 'Applications Queue', icon: ClipboardList },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
];

/**
 * Shared protected layout for all Loan Officer (Admin) feature routes.
 */
export default function AdminLayout({ subtitle, children }) {
  const [admin, setAdmin] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const session = getStoredSession('admin');
    if (!session) {
      navigate('/login');
      return;
    }
    setAdmin(session);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('admin');
    navigate('/login');
  };

  if (!admin) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <TopBrandBar
        subtitle={subtitle || 'Admin Underwriting Portal · Validate 20× Ratios & Decisions'}
        rightSlot={
          <>
            <StatusBadge status="VERIFIED" label={`Officer: ${admin.username || 'Admin'}`} />
            <ActionButton variant="crimson" size="sm" onClick={handleLogout}>
              <LogOut size={15} />
              Logout
            </ActionButton>
          </>
        }
      />

      <Surface as="nav" variant="glass" className="admin-subnav" aria-label="Admin Portal Navigation">
        {ADMIN_NAV.map(({ to, end, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `admin-subnav-link ${isActive ? 'is-active' : ''}`}
          >
            <Icon size={16} />
            <span>{label}</span>
          </NavLink>
        ))}
      </Surface>

      {typeof children === 'function' ? children(admin) : children}
    </div>
  );
}
