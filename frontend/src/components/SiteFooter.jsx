import { Link, useLocation } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { StatusBadge, Surface } from './Polymorphic';

/**
 * Polymorphic frosted-glass footer — expands to a 4-column directory on Landing Page (/)
 * and compacts to a clean single strip on internal workspace routes.
 */
export default function SiteFooter() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  if (!isHome) {
    return (
      <Surface as="footer" variant="glass" className="site-footer site-footer--compact">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Shield size={16} color="var(--crimson-primary)" />
          <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>CrimsonVault</span>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
            · Loan Application Management System
          </span>
        </div>

        <nav className="footer-inline-links" aria-label="Footer Quick Links">
          <Link to="/">Home</Link>
          <Link to="/calculator">EMI Calculator</Link>
          <Link to="/login">Sign In</Link>
          <Link to="/admin">Officer Portal</Link>
        </nav>

        <span style={{ fontSize: '0.78rem', color: 'var(--cobalt-hint)', fontWeight: 600 }}>
          Built by Arpit Mahajan
        </span>
      </Surface>
    );
  }

  return (
    <Surface as="footer" variant="glass" className="site-footer">
      <div className="footer-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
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

          <p style={{ fontSize: '0.87rem', color: 'var(--text-muted)', lineHeight: 1.55, maxWidth: 290 }}>
            Polymorphic frosted-glass lending platform featuring instant 20× income verification,
            EMI modeling, and role-based underwriting.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <StatusBadge status="VERIFIED" label="20× Cap Guardrail Active" />
          </div>
        </div>

        <div className="footer-col">
          <div className="field-label" style={{ color: 'var(--crimson-primary)' }}>
            Loan Studio
          </div>
          <Link to="/">Overview &amp; Quote</Link>
          <Link to="/calculator">EMI Calculator</Link>
          <Link to="/apply">New Application</Link>
          <Link to="/applications">Track Applications</Link>
        </div>

        <div className="footer-col">
          <div className="field-label" style={{ color: 'var(--cobalt-hint)' }}>
            Portals &amp; Access
          </div>
          <Link to="/register">Create Applicant Account</Link>
          <Link to="/login">Applicant Sign In</Link>
          <Link to="/dashboard">Applicant Dashboard</Link>
          <Link to="/admin">Loan Officer Portal</Link>
        </div>

        <div className="footer-col">
          <div className="field-label">Policy Standards</div>
          <span>Applicant Age ≥ 18 Years</span>
          <span>Max Loan ≤ 20× Monthly Income</span>
          <span>PAN (10) / Aadhar (12) KYC</span>
          <span>Documents: PDF / JPG &lt; 2 MB</span>
        </div>
      </div>

      <div className="footer-bottom-bar">
        <span>© {new Date().getFullYear()} CrimsonVault · Loan Application Management System</span>
        <span>
          Designed &amp; built by{' '}
          <strong style={{ color: 'var(--crimson-primary)' }}>Arpit Mahajan</strong> · React, Spring
          Boot &amp; SQLite
        </span>
      </div>
    </Surface>
  );
}
