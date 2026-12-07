import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator } from 'lucide-react';
import ApplicantLayout from '../components/ApplicantLayout';
import { ActionButton, FormField, StatusBadge, Surface, TopBrandBar } from '../components/Polymorphic';
import { getStoredSession } from '../utils/api';
import { LOAN_BASE_RATES, buildAmortizationSchedule, calculateEmi } from '../utils/finance';

const LOAN_TYPES = ['Personal', 'Home', 'Education', 'Business'];

function CalculatorWorkspace({ isLoggedIn }) {
  const [loanType, setLoanType] = useState('Home');
  const [principal, setPrincipal] = useState(24500);
  const [rate, setRate] = useState(LOAN_BASE_RATES.Home);
  const [tenureMonths, setTenureMonths] = useState(36);

  const handleTypeSelect = (lt) => {
    setLoanType(lt);
    setRate(LOAN_BASE_RATES[lt] || 9.0);
  };

  const summary = useMemo(
    () => calculateEmi(principal, rate, tenureMonths),
    [principal, rate, tenureMonths]
  );

  const schedule = useMemo(
    () => buildAmortizationSchedule(principal, rate, tenureMonths),
    [principal, rate, tenureMonths]
  );

  const principalShare =
    summary.totalPayment > 0 ? Math.min(95, (principal / summary.totalPayment) * 100) : 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="workspace-grid-2">
        {/* Controls Panel */}
        <Surface variant="glass" style={{ padding: '24px', borderRadius: 22, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '1.08rem' }}>
              <Calculator size={18} color="var(--cobalt-hint)" />
              Loan Parameters
            </div>
            <StatusBadge status="VERIFIED" label="Reducing Balance" />
          </div>

          <div className="segmented-well">
            {LOAN_TYPES.map((lt) => (
              <button
                key={lt}
                type="button"
                className={`segmented-tab ${loanType === lt ? 'is-active' : ''}`}
                onClick={() => handleTypeSelect(lt)}
              >
                {lt}
              </button>
            ))}
          </div>

          <FormField
            label="Loan Principal ($)"
            type="number"
            min="1000"
            max="500000"
            value={principal}
            onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value)))}
          />
          <input
            type="range"
            min="2000"
            max="150000"
            step="500"
            className="cobalt-slider"
            value={Math.min(150000, principal)}
            onChange={(e) => setPrincipal(Number(e.target.value))}
          />

          <div className="form-grid-2">
            <div>
              <label className="field-label">Interest Rate: {rate}% APR</label>
              <input
                type="range"
                min="5"
                max="20"
                step="0.1"
                className="cobalt-slider"
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
              />
            </div>

            <div>
              <label className="field-label">Tenure: {tenureMonths} Months</label>
              <input
                type="range"
                min="6"
                max="84"
                step="6"
                className="cobalt-slider"
                value={tenureMonths}
                onChange={(e) => setTenureMonths(Number(e.target.value))}
              />
            </div>
          </div>

          <ActionButton
            as={Link}
            to={isLoggedIn ? '/apply' : '/register'}
            state={{ loanType, loanAmount: String(principal), tenureMonths }}
            variant="crimson"
          >
            Apply With These Terms <ArrowRight size={17} />
          </ActionButton>
        </Surface>

        {/* Output Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Surface variant="crimson" style={{ padding: '24px', borderRadius: 22 }}>
            <div className="field-label" style={{ color: 'rgba(254, 226, 226, 0.88)' }}>
              Monthly Payment ({loanType} · {rate}% APR)
            </div>
            <div className="font-mono" style={{ fontSize: '2.1rem', fontWeight: 700, margin: '6px 0' }}>
              ${summary.monthlyEmi.toLocaleString()} / mo
            </div>
            <div className="form-grid-2" style={{ marginTop: 14, fontSize: '0.88rem' }}>
              <div>
                <div style={{ color: 'rgba(254, 226, 226, 0.82)' }}>Total Payable</div>
                <div className="font-mono" style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                  ${summary.totalPayment.toLocaleString()}
                </div>
              </div>
              <div>
                <div style={{ color: 'rgba(254, 226, 226, 0.82)' }}>Total Interest</div>
                <div className="font-mono" style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                  ${summary.totalInterest.toLocaleString()}
                </div>
              </div>
            </div>
          </Surface>

          <Surface variant="cobalt" style={{ padding: '20px', borderRadius: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: '0.86rem', marginBottom: 8 }}>
              <span>Principal ({principalShare.toFixed(0)}%)</span>
              <span style={{ color: 'var(--cobalt-hint)' }}>
                Interest ({(100 - principalShare).toFixed(0)}%)
              </span>
            </div>
            <div style={{ display: 'flex', gap: 4, height: 11 }}>
              <div
                style={{
                  width: `${principalShare}%`,
                  borderRadius: 999,
                  background: 'var(--crimson-primary)',
                  transition: 'width 0.25s ease',
                }}
              />
              <div style={{ flex: 1, borderRadius: 999, background: 'var(--cobalt-fill)' }} />
            </div>
          </Surface>
        </div>
      </div>

      {/* Yearly Amortization Breakdown */}
      <Surface variant="glass" style={{ padding: '22px', borderRadius: 22 }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Annual Amortization Summary</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {schedule.map((row) => (
            <Surface
              key={row.year}
              variant="recessed"
              style={{
                padding: '12px 16px',
                borderRadius: 12,
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                gap: 12,
                fontSize: '0.88rem',
              }}
            >
              <div>
                <strong>Year {row.year}</strong>{' '}
                <span style={{ color: 'var(--text-muted)' }}>(Mo {row.monthsCovered})</span>
              </div>
              <div className="font-mono">
                Principal: <strong>${row.principalPaid.toLocaleString()}</strong>
              </div>
              <div className="font-mono" style={{ color: 'var(--cobalt-hint)' }}>
                Interest: <strong>${row.interestPaid.toLocaleString()}</strong>
              </div>
              <div className="font-mono" style={{ color: 'var(--crimson-primary)' }}>
                Balance: <strong>${row.endingBalance.toLocaleString()}</strong>
              </div>
            </Surface>
          ))}
        </div>
      </Surface>
    </div>
  );
}

export default function EmiCalculator() {
  const userSession = getStoredSession('user');

  if (userSession) {
    return (
      <ApplicantLayout
        title="EMI & Amortization Studio"
        subtitle="Model repayment terms and push them directly into a new loan application."
      >
        <CalculatorWorkspace isLoggedIn />
      </ApplicantLayout>
    );
  }

  return (
    <div>
      <TopBrandBar
        subtitle="Interactive Loan & EMI Calculator"
        rightSlot={
          <>
            <ActionButton as={Link} to="/login" variant="cream" size="sm">
              Sign In
            </ActionButton>
            <ActionButton as={Link} to="/register" variant="crimson" size="sm">
              Apply Now →
            </ActionButton>
          </>
        }
      />
      <CalculatorWorkspace isLoggedIn={false} />
    </div>
  );
}
