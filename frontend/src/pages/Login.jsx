import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, Lock, Sparkles } from 'lucide-react';
import { ActionButton, FormField, StatusBadge, Surface, TopBrandBar } from '../components/Polymorphic';
import { API_BASE_URL } from '../utils/finance';

export default function Login() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRoleSwitch = (adminMode) => {
    setIsAdmin(adminMode);
    setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = isAdmin ? '/api/auth/admin/login' : '/api/auth/login';
    const payload = isAdmin ? { username: identifier.trim(), password } : { email: identifier.trim(), password };

    try {
      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok) {
        if (isAdmin || data.role === 'ADMIN') {
          localStorage.setItem('admin', JSON.stringify(data));
          navigate('/admin');
        } else {
          localStorage.setItem('user', JSON.stringify(data));
          navigate('/dashboard');
        }
      } else {
        setError(data.error || 'Invalid credentials. Please verify and try again.');
      }
    } catch {
      setError('Cannot reach Spring Boot backend on port 8080. Start BackendApplication.java first.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <TopBrandBar
        subtitle="Polymorphic Fintech Underwriting Platform"
        rightSlot={
          <>
            <StatusBadge status="VERIFIED" label="Spring Boot + SQLite" />
            <ActionButton
              as="button"
              type="button"
              variant="cream"
              size="sm"
              onClick={() => handleRoleSwitch(true)}
            >
              Officer Sign In →
            </ActionButton>
          </>
        }
      />

      <Surface as="section" variant="glass" className="auth-split-grid">
        {/* Left Crimson Velvet Hero Panel */}
        <Surface
          as="div"
          variant="crimson"
          style={{
            borderRadius: 0,
            padding: '44px 40px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 32,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                alignSelf: 'flex-start',
                padding: '6px 12px',
                borderRadius: 999,
                background: 'var(--cobalt-fill)',
                fontSize: '0.7rem',
                fontWeight: 700,
                letterSpacing: '0.07em',
                textTransform: 'uppercase',
                color: 'var(--cream-50)',
              }}
            >
              <Sparkles size={13} />
              Polymorphic Fintech Portal
            </div>

            <h1 style={{ fontSize: '2.25rem', lineHeight: 1.18 }}>
              Capital Clarity, Crafted Around Trust.
            </h1>

            <p style={{ color: 'rgba(254, 226, 226, 0.92)', lineHeight: 1.6, fontSize: '0.95rem' }}>
              Apply for Personal, Home, Education, or Business loans with instant 20× monthly income
              validation, live EMI forecasting, and transparent underwriting.
            </p>
          </div>

          <div className="form-grid-2">
            <div
              style={{
                padding: '14px 16px',
                borderRadius: 16,
                background: 'rgba(252, 249, 243, 0.14)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
              }}
            >
              <div className="font-mono" style={{ fontSize: '1.35rem', fontWeight: 700 }}>
                8.4% APR
              </div>
              <div style={{ fontSize: '0.8rem', color: 'rgba(254, 226, 226, 0.88)', marginTop: 2 }}>
                Starting Rate
              </div>
            </div>

            <div
              style={{
                padding: '14px 16px',
                borderRadius: 16,
                background: 'rgba(252, 249, 243, 0.14)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
              }}
            >
              <div className="font-mono" style={{ fontSize: '1.35rem', fontWeight: 700 }}>
                20× Cap
              </div>
              <div style={{ fontSize: '0.8rem', color: 'rgba(254, 226, 226, 0.88)', marginTop: 2 }}>
                Eligibility Cap
              </div>
            </div>
          </div>
        </Surface>

        {/* Right Frosted Cream Glass Form */}
        <div style={{ padding: '44px 42px', display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div>
            <h2 style={{ fontSize: '1.8rem', marginBottom: 4 }}>Welcome Back</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.93rem' }}>
              Sign in to submit applications or manage underwriting reviews
            </p>
          </div>

          {/* Polymorphic Recessed Role Switcher */}
          <div className="segmented-well" role="tablist" aria-label="Account Role">
            <button
              type="button"
              role="tab"
              aria-selected={!isAdmin}
              className={`segmented-tab ${!isAdmin ? 'is-active' : ''}`}
              onClick={() => handleRoleSwitch(false)}
            >
              Applicant Portal
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isAdmin}
              className={`segmented-tab ${isAdmin ? 'is-active-cobalt' : ''}`}
              onClick={() => handleRoleSwitch(true)}
            >
              Loan Officer (Admin)
            </button>
          </div>

          {error && <div className="inline-banner inline-banner--error">{error}</div>}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <FormField
              label={isAdmin ? 'Admin Username' : 'Email Address'}
              type={isAdmin ? 'text' : 'email'}
              placeholder={isAdmin ? 'admin' : 'you@example.com'}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />

            <FormField
              label="Password"
              type="password"
              placeholder={isAdmin ? 'Enter officer password' : 'Enter your password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.85rem',
                color: 'var(--text-muted)',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Lock size={14} color="var(--cobalt-hint)" />
                Role-based session active
              </span>
              {isAdmin && (
                <span style={{ color: 'var(--cobalt-hint)', fontWeight: 600 }}>
                  Default: admin / admin123
                </span>
              )}
            </div>

            <ActionButton type="submit" variant={isAdmin ? 'cobalt' : 'crimson'} disabled={loading}>
              {loading
                ? 'Authenticating...'
                : isAdmin
                  ? 'Sign In to Admin Portal'
                  : 'Sign In to Applicant Portal'}
              <ArrowRight size={17} />
            </ActionButton>
          </form>

          {!isAdmin && (
            <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              New to CrimsonVault?{' '}
              <Link
                to="/register"
                style={{ color: 'var(--cobalt-hint)', textDecoration: 'none', fontWeight: 600 }}
              >
                Create an Account →
              </Link>
            </div>
          )}
        </div>
      </Surface>
    </div>
  );
}
