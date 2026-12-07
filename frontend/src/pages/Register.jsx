import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, Sparkles, ShieldAlert } from 'lucide-react';
import { ActionButton, FormField, Surface, TopBrandBar } from '../components/Polymorphic';
import { API_BASE_URL } from '../utils/finance';

export default function Register() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password should be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        navigate('/login');
      } else {
        setError(data.error || 'Registration failed. Try a different email.');
      }
    } catch {
      setError('Cannot connect to server on port 8080.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <TopBrandBar
        subtitle="Applicant Onboarding"
        rightSlot={
          <ActionButton as={Link} to="/login" variant="cream" size="sm">
            ← Back to Sign In
          </ActionButton>
        }
      />

      <Surface
        as="section"
        variant="glass"
        style={{
          maxWidth: 560,
          margin: '24px auto',
          padding: '38px 40px',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            alignSelf: 'flex-start',
            padding: '6px 12px',
            borderRadius: 999,
            background: 'var(--cobalt-tint)',
            border: '1px solid var(--cobalt-border)',
            color: 'var(--cobalt-hint)',
            fontSize: '0.72rem',
            fontWeight: 700,
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
          }}
        >
          <Sparkles size={14} />
          Instant Applicant Onboarding
        </div>

        <div>
          <h1 style={{ fontSize: '1.9rem', marginBottom: 4 }}>Create Your Account</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem', lineHeight: 1.55 }}>
            Register to apply for Personal, Home, Education, or Business loans and monitor approvals
            in real time.
          </p>
        </div>

        {error && <div className="inline-banner inline-banner--error">{error}</div>}

        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <FormField
            label="Full Legal Name"
            type="text"
            placeholder="Arpit Mahajan"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <FormField
            label="Email Address"
            type="email"
            placeholder="arpit@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <FormField
            label="Create Password"
            type="password"
            placeholder="Minimum 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="inline-banner inline-banner--error" style={{ justifyContent: 'flex-start' }}>
            <ShieldAlert size={18} style={{ flexShrink: 0 }} />
            <span>
              Policy check: Applicants must be 18+ and loan amounts are capped at 20× monthly income.
            </span>
          </div>

          <ActionButton type="submit" variant="crimson" disabled={loading} style={{ marginTop: 4 }}>
            {loading ? 'Creating Account...' : 'Create Account & Continue'}
            <ArrowRight size={17} />
          </ActionButton>
        </form>

        <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <Link
            to="/login"
            style={{ color: 'var(--cobalt-hint)', textDecoration: 'none', fontWeight: 600 }}
          >
            Sign in here
          </Link>
        </div>
      </Surface>
    </div>
  );
}
