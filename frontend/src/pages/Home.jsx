import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowRight, Calculator, CheckCircle2, FileCheck2, Shield, Sparkles } from 'lucide-react';
import { ActionButton, StatusBadge, Surface } from '../components/Polymorphic';
import { LOAN_BASE_RATES, calculateEmi } from '../utils/finance';
import loan3dHero from '../assets/loan-3d-hero.jpg';

const LOAN_PROGRAMS = [
  {
    type: 'Personal',
    rate: '10.8% APR',
    desc: 'Up to 60 months · Fast unsecured financing for medical, travel, or life milestones.',
    variant: 'glass',
  },
  {
    type: 'Home',
    rate: '8.4% APR',
    desc: 'Flagship low-rate financing up to 84 months with clear EMI & principal tracking.',
    variant: 'crimson',
  },
  {
    type: 'Education',
    rate: '7.9% APR',
    desc: 'Lowest Cobalt-tier rate tailored for university tuition, research & global degrees.',
    variant: 'cobalt',
  },
  {
    type: 'Business',
    rate: '11.5% APR',
    desc: 'Working capital & equipment expansion lines anchored to monthly income metrics.',
    variant: 'glass',
  },
];

const WORKFLOW_STEPS = [
  {
    tag: '01 · Instant Eligibility',
    title: '20× Income Cap Guardrail',
    copy: 'Automated verification ensures requested amounts never exceed 20× verified monthly income and applicant age is 18+.',
  },
  {
    tag: '02 · Verified Documents',
    title: 'PAN, Aadhar & PDF/JPG',
    copy: 'Real-time validation enforces strict 10-character PAN / 12-digit Aadhar IDs and document attachments under 2 MB.',
  },
  {
    tag: '03 · Transparent Review',
    title: 'Real-Time Officer Queue',
    copy: 'Loan Officers inspect income ratios, leave review notes, and publish instant Approve or Reject decisions.',
  },
];

export default function Home() {
  const [selectedType, setSelectedType] = useState('Home');
  const [simAmount, setSimAmount] = useState(24500);
  const [simTenure, setSimTenure] = useState(36);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const navigate = useNavigate();

  const apr = LOAN_BASE_RATES[selectedType] || 8.4;

  const emiQuote = useMemo(
    () => calculateEmi(simAmount, apr, simTenure),
    [simAmount, apr, simTenure]
  );

  const principalShare =
    emiQuote.totalPayment > 0 ? Math.min(95, (simAmount / emiQuote.totalPayment) * 100) : 100;

  const handleLockQuote = () => {
    const existingUser = localStorage.getItem('user');
    navigate(existingUser ? '/apply' : '/register', {
      state: { loanType: selectedType, loanAmount: String(simAmount), tenureMonths: simTenure },
    });
  };

  const handleSelectProgram = (type) => {
    setSelectedType(type);
    document.getElementById('simulator')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleHeroTilt = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 9, ry: px * 11 });
  };

  const resetHeroTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
      {/* Floating Frosted Cream Glass Header */}
      <Surface as="header" variant="glass" className="top-glass-bar" style={{ marginBottom: 4 }}>
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            textDecoration: 'none',
            color: 'var(--text-ink)',
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              display: 'grid',
              placeItems: 'center',
              background: 'var(--crimson-soft)',
              border: '1px solid rgba(185, 28, 28, 0.25)',
            }}
          >
            <Shield size={19} color="var(--crimson-primary)" />
          </div>
          <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>CrimsonVault</span>
        </Link>

        <nav className="home-nav-links">
          <a href="#simulator">EMI Simulator</a>
          <a href="#products">Loan Products</a>
          <a href="#policy">20× Policy</a>
          <Link to="/login" style={{ color: 'var(--cobalt-hint)' }}>
            Officer Portal
          </Link>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ActionButton as={Link} to="/login" variant="cream" size="sm">
            Sign In
          </ActionButton>
          <ActionButton as={Link} to="/register" variant="crimson" size="sm">
            Apply Now <ArrowRight size={15} />
          </ActionButton>
        </div>
      </Surface>

      {/* Hero Split Section — Editorial Copy (Left) + Interactive 3D Loan & Money Visual (Right) */}
      <section className="home-hero-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              alignSelf: 'flex-start',
              padding: '7px 14px',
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
            Polymorphic Fintech Engine · 20× Cap Verified
          </div>

          <h1 style={{ fontSize: 'clamp(2.2rem, 4vw, 3.1rem)', lineHeight: 1.14 }}>
            Smart Capital, Crafted Around Clarity &amp; Trust.
          </h1>

          <p style={{ color: 'var(--text-muted)', fontSize: '1.02rem', lineHeight: 1.62, maxWidth: 590 }}>
            Apply for Personal, Home, Education, or Business loans in minutes. Experience instant
            20× monthly income eligibility checks, transparent reducing-balance EMI quotes, and
            real-time officer underwriting.
          </p>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <ActionButton as={Link} to="/register" variant="crimson" size="md">
              Start Loan Application <ArrowRight size={17} />
            </ActionButton>
            <ActionButton as={Link} to="/login" variant="cobalt" size="md">
              Sign In to Portal
            </ActionButton>
            <ActionButton
              as="a"
              href="#simulator"
              variant="cream"
              size="md"
            >
              Quote Simulator <ArrowDown size={16} />
            </ActionButton>
          </div>

          <div className="kpi-grid-3" style={{ marginTop: 4 }}>
            <Surface variant="recessed" style={{ padding: '14px 16px', borderRadius: 14 }}>
              <div className="font-mono" style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--crimson-primary)' }}>
                7.9% APR
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }}>
                Education Starting Rate
              </div>
            </Surface>

            <Surface variant="recessed" style={{ padding: '14px 16px', borderRadius: 14 }}>
              <div className="font-mono" style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--cobalt-hint)' }}>
                20× Cap
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }}>
                Automated Income Rule
              </div>
            </Surface>

            <Surface variant="recessed" style={{ padding: '14px 16px', borderRadius: 14 }}>
              <div className="font-mono" style={{ fontSize: '1.3rem', fontWeight: 700 }}>
                &lt; 24 hrs
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }}>
                Officer Underwriting SLA
              </div>
            </Surface>
          </div>
        </div>

        {/* Right Interactive 3D Loan & Money Showcase */}
        <div
          className="hero-3d-stage"
          onMouseMove={handleHeroTilt}
          onMouseLeave={resetHeroTilt}
        >
          <Surface
            variant="glass"
            className="hero-3d-card"
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            <img
              src={loan3dHero}
              alt="3D illustration of frosted loan card, vault shield, crimson currency notes, gold coins, and home equity icon"
              className="hero-3d-img"
            />

            <div className="hero-3d-badge-top">
              <StatusBadge status="VERIFIED" label="Instant 20× Check" />
            </div>

            <Surface
              variant="glass"
              className="hero-3d-badge-bottom"
              style={{
                padding: '10px 14px',
                borderRadius: 14,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 9,
                  background: 'var(--crimson-primary)',
                  display: 'grid',
                  placeItems: 'center',
                  color: 'var(--cream-50)',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                }}
              >
                $
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>Smart Capital Vault</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--cobalt-hint)', fontWeight: 600 }}>
                  From 7.9% APR · 4 Programs
                </div>
              </div>
            </Surface>
          </Surface>
        </div>
      </section>

      {/* Instant Quote Simulator — Positioned Below Hero */}
      <Surface
        id="simulator"
        as="section"
        variant="glass"
        style={{ padding: '28px', borderRadius: 26 }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Calculator size={20} color="var(--cobalt-hint)" />
            <div>
              <h2 style={{ fontSize: '1.45rem', marginBottom: 2 }}>Instant Quote Simulator</h2>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                Select a loan type and adjust amount or repayment tenure for an instant reducing-balance estimate.
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <StatusBadge status="VERIFIED" label="Live Estimate" />
            <ActionButton as={Link} to="/calculator" variant="cream" size="sm">
              Full Amortization Schedule →
            </ActionButton>
          </div>
        </div>

        <div className="simulator-wide-grid">
          {/* Left Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="segmented-well">
              {LOAN_PROGRAMS.map((p) => (
                <button
                  key={p.type}
                  type="button"
                  className={`segmented-tab ${selectedType === p.type ? 'is-active' : ''}`}
                  onClick={() => setSelectedType(p.type)}
                >
                  {p.type}
                </button>
              ))}
            </div>

            <div className="form-grid-2">
              <div>
                <label className="field-label">Loan Amount: ${simAmount.toLocaleString()}</label>
                <input
                  type="range"
                  min="2000"
                  max="100000"
                  step="500"
                  className="cobalt-slider"
                  value={simAmount}
                  onChange={(e) => setSimAmount(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="field-label">Repayment: {simTenure} Months</label>
                <input
                  type="range"
                  min="12"
                  max="84"
                  step="6"
                  className="cobalt-slider"
                  value={simTenure}
                  onChange={(e) => setSimTenure(Number(e.target.value))}
                />
              </div>
            </div>

            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  marginBottom: 8,
                }}
              >
                <span>Principal: ${simAmount.toLocaleString()}</span>
                <span style={{ color: 'var(--cobalt-hint)' }}>
                  Interest: ${emiQuote.totalInterest.toLocaleString()}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 4, height: 10 }}>
                <div
                  style={{
                    width: `${principalShare}%`,
                    borderRadius: 999,
                    background: 'var(--crimson-primary)',
                    transition: 'width 0.25s ease',
                  }}
                />
                <div
                  style={{
                    flex: 1,
                    borderRadius: 999,
                    background: 'var(--cobalt-hint)',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Right Crimson Velvet Output Card */}
          <Surface
            variant="crimson"
            style={{
              padding: '22px 24px',
              borderRadius: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div>
                <div className="field-label" style={{ color: 'rgba(254, 226, 226, 0.88)', marginBottom: 4 }}>
                  Estimated Monthly EMI
                </div>
                <div className="font-mono" style={{ fontSize: '1.9rem', fontWeight: 700 }}>
                  ${emiQuote.monthlyEmi.toLocaleString()} / mo
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>
                  {apr}% APR · {simTenure} Mo
                </div>
                <div style={{ fontSize: '0.84rem', color: 'rgba(254, 226, 226, 0.9)', marginTop: 2 }}>
                  Total Payable: ${emiQuote.totalPayment.toLocaleString()}
                </div>
              </div>
            </div>

            <ActionButton variant="cream" onClick={handleLockQuote}>
              Lock This Quote &amp; Apply <ArrowRight size={17} />
            </ActionButton>
          </Surface>
        </div>
      </Surface>

      {/* Loan Products Showcase (4 Polymorphic Cards) */}
      <section id="products" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div>
          <div className="field-label" style={{ color: 'var(--cobalt-hint)' }}>
            Tailored Loan Solutions
          </div>
          <h2 style={{ fontSize: '1.85rem' }}>Four Loan Programs, One Unified Studio</h2>
        </div>

        <div className="home-products-grid">
          {LOAN_PROGRAMS.map((item) => {
            const isHero = item.variant === 'crimson';
            return (
              <Surface
                key={item.type}
                as="article"
                variant={item.variant}
                interactive
                onClick={() => handleSelectProgram(item.type)}
                style={{
                  padding: '22px',
                  borderRadius: 20,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div
                  className="field-label"
                  style={{
                    color: isHero ? 'rgba(254, 226, 226, 0.92)' : 'var(--cobalt-hint)',
                    marginBottom: 0,
                  }}
                >
                  {item.rate}
                </div>
                <h3 style={{ fontSize: '1.22rem', fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700 }}>
                  {item.type} Loan
                </h3>
                <p
                  style={{
                    fontSize: '0.88rem',
                    lineHeight: 1.55,
                    color: isHero ? 'rgba(254, 226, 226, 0.9)' : 'var(--text-muted)',
                  }}
                >
                  {item.desc}
                </p>
              </Surface>
            );
          })}
        </div>
      </section>

      {/* Underwriting Guardrails & Workflow */}
      <section id="policy" className="kpi-grid-3">
        {WORKFLOW_STEPS.map((step, idx) => (
          <Surface
            key={step.tag}
            variant="glass"
            interactive
            style={{ padding: '22px', borderRadius: 18, display: 'flex', flexDirection: 'column', gap: 8 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {idx === 0 ? (
                <CheckCircle2 size={16} color="var(--crimson-primary)" />
              ) : idx === 1 ? (
                <FileCheck2 size={16} color="var(--cobalt-hint)" />
              ) : (
                <Shield size={16} color="var(--crimson-primary)" />
              )}
              <span className="field-label" style={{ color: 'var(--crimson-primary)', marginBottom: 0 }}>
                {step.tag}
              </span>
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{step.title}</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>{step.copy}</p>
          </Surface>
        ))}
      </section>

      {/* Bottom Crimson Velvet CTA Banner */}
      <Surface
        as="section"
        variant="crimson"
        style={{
          padding: '28px 34px',
          borderRadius: 24,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 18,
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.65rem', marginBottom: 4 }}>
            Ready to launch your loan application?
          </h2>
          <p style={{ color: 'rgba(254, 226, 226, 0.9)', fontSize: '0.94rem' }}>
            Create an applicant profile or enter the Loan Officer portal (admin / admin123).
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <ActionButton as={Link} to="/register" variant="cream" size="md">
            Create Account <ArrowRight size={16} />
          </ActionButton>
          <ActionButton as={Link} to="/login" variant="cobalt" size="md">
            Sign In
          </ActionButton>
        </div>
      </Surface>
    </div>
  );
}
