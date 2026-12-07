import { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Calculator,
  FileText,
  LogOut,
  PlusCircle,
  Shield,
  UploadCloud,
  CheckCircle2,
} from 'lucide-react';
import { ActionButton, FormField, StatusBadge, Surface } from '../components/Polymorphic';
import {
  API_BASE_URL,
  LOAN_BASE_RATES,
  calculateEmi,
  computeAgeFromDob,
  isValidPanOrAadhar,
  validateDocumentFile,
} from '../utils/finance';

const LOAN_TYPES = ['Personal', 'Home', 'Education', 'Business'];
const EMPLOYMENT_TYPES = ['Salaried · Full-Time', 'Self-Employed', 'Business Owner', 'Student'];

export default function UserDashboard() {
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [activeNav, setActiveNav] = useState('studio');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const navigate = useNavigate();
  const location = useLocation();
  const quoteState = location.state || {};

  // Form state matching backend model.LoanApplication
  const [loanType, setLoanType] = useState(
    LOAN_TYPES.includes(quoteState.loanType) ? quoteState.loanType : 'Home'
  );
  const [loanAmount, setLoanAmount] = useState(quoteState.loanAmount || '24500');
  const [monthlyIncome, setMonthlyIncome] = useState('3200');
  const [dob, setDob] = useState('2000-05-14');
  const [panAadhar, setPanAadhar] = useState('');
  const [employmentType, setEmploymentType] = useState(EMPLOYMENT_TYPES[0]);
  const [reason, setReason] = useState('');
  const [idProofFile, setIdProofFile] = useState(null);
  const [incomeProofFile, setIncomeProofFile] = useState(null);

  // Interactive EMI Estimator controls
  const [tenureMonths, setTenureMonths] = useState(36);
  const [customRate, setCustomRate] = useState(LOAN_BASE_RATES.Home);

  // Non-blocking feedback
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) {
      navigate('/login');
      return;
    }
    const userData = JSON.parse(stored);
    setUser(userData);
    fetchApplications(userData.id);
  }, [navigate]);

  useEffect(() => {
    setCustomRate(LOAN_BASE_RATES[loanType] || 9.5);
  }, [loanType]);

  const fetchApplications = async (userId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/loans/user/${userId}`);
      if (res.ok) {
        const data = await res.json();
        setApplications(data);
      }
    } catch {
      setFeedback({ type: 'error', text: 'Could not load applications. Is backend running on port 8080?' });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const amountNum = parseFloat(loanAmount) || 0;
  const incomeNum = parseFloat(monthlyIncome) || 0;
  const maxAllowed = incomeNum * 20;
  const capRatio = incomeNum > 0 ? amountNum / incomeNum : 0;
  const capPercent = maxAllowed > 0 ? Math.min(100, (amountNum / maxAllowed) * 100) : 0;
  const exceedsCap = incomeNum > 0 && amountNum > maxAllowed;
  const age = computeAgeFromDob(dob);

  const emiSummary = useMemo(
    () => calculateEmi(amountNum, customRate, tenureMonths),
    [amountNum, customRate, tenureMonths]
  );

  const handleFilePick = (setter) => (e) => {
    const file = e.target.files?.[0] || null;
    const check = validateDocumentFile(file);
    if (!check.valid) {
      setFeedback({ type: 'error', text: check.message });
      e.target.value = '';
      setter(null);
      return;
    }
    setFeedback(null);
    setter(file);
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (age === null || age < 18) {
      setFeedback({ type: 'error', text: 'Applicant must be at least 18 years old.' });
      return;
    }
    if (amountNum <= 0 || incomeNum <= 0) {
      setFeedback({ type: 'error', text: 'Enter positive values for loan amount and monthly income.' });
      return;
    }
    if (exceedsCap) {
      setFeedback({
        type: 'error',
        text: `Requested amount ($${amountNum.toLocaleString()}) exceeds 20× monthly income cap ($${maxAllowed.toLocaleString()}).`,
      });
      return;
    }
    if (!isValidPanOrAadhar(panAadhar)) {
      setFeedback({ type: 'error', text: 'PAN (10 characters) or Aadhar (12 digits) is required.' });
      return;
    }

    const payload = {
      userId: user.id,
      fullName: user.fullName,
      dob,
      panAadhar: panAadhar.trim().toUpperCase(),
      loanType,
      loanAmount: amountNum,
      monthlyIncome: incomeNum,
      employmentType,
      reason: reason.trim() || `${loanType} Loan Request`,
      idProofPath: idProofFile ? idProofFile.name : 'id-proof-pending.pdf',
      incomeProofPath: incomeProofFile ? incomeProofFile.name : 'income-proof-pending.pdf',
      status: 'PENDING',
    };

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/loans/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setFeedback({ type: 'success', text: 'Loan application submitted for underwriting review.' });
        setPanAadhar('');
        setReason('');
        setIdProofFile(null);
        setIncomeProofFile(null);
        fetchApplications(user.id);
      } else {
        const err = await res.json().catch(() => ({}));
        setFeedback({ type: 'error', text: err.error || 'Submission rejected by server.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error communicating with Spring Boot backend.' });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredApplications = useMemo(() => {
    if (statusFilter === 'ALL') return applications;
    return applications.filter((a) => String(a.status).toUpperCase() === statusFilter);
  }, [applications, statusFilter]);

  const approvedCount = applications.filter((a) => a.status === 'APPROVED').length;
  const pendingCount = applications.filter((a) => a.status === 'PENDING').length;

  if (!user) return null;

  const principalRatio =
    emiSummary.totalPayment > 0 ? (amountNum / emiSummary.totalPayment) * 100 : 100;

  return (
    <div className="dashboard-layout">
      {/* Left Frosted Cream Glass Sidebar */}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 4 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                display: 'grid',
                placeItems: 'center',
                background: 'var(--crimson-soft)',
                border: '1px solid rgba(185, 28, 28, 0.25)',
              }}
            >
              <Shield size={18} color="var(--crimson-primary)" />
            </div>
            <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>CrimsonVault</span>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {[
              { id: 'studio', label: 'Loan Studio & Apply', icon: PlusCircle },
              { id: 'apps', label: `My Applications (${applications.length})`, icon: FileText },
              { id: 'emi', label: 'EMI Calculator', icon: Calculator },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={`sidebar-nav-item ${activeNav === id ? 'is-active' : ''}`}
                onClick={() => setActiveNav(id)}
              >
                <span className="sidebar-nav-indicator" />
                <Icon size={17} />
                <span>{label}</span>
              </button>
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

      {/* Main Content Workspace */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Header Bar */}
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
            <h1 style={{ fontSize: '1.9rem', marginBottom: 4 }}>Welcome back, {user.fullName}</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Track underwriting decisions, compute EMIs, and submit verified loan requests.
            </p>
          </div>
          <ActionButton
            variant="crimson"
            size="sm"
            onClick={() => setActiveNav('studio')}
          >
            <PlusCircle size={16} />
            New Application
          </ActionButton>
        </div>

        {feedback && (
          <div
            className={`inline-banner inline-banner--${
              feedback.type === 'error' ? 'error' : 'success'
            }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'inherit',
                fontWeight: 700,
              }}
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 3 KPI Polymorphic Glass Cards */}
        <div className="kpi-grid-3">
          <Surface variant="glass" interactive style={{ padding: '18px 20px', borderRadius: 18 }}>
            <div className="field-label">Active Applications</div>
            <div className="font-mono" style={{ fontSize: '1.55rem', fontWeight: 700, margin: '4px 0' }}>
              {String(applications.length).padStart(2, '0')} Submissions
            </div>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              {pendingCount} Pending · {approvedCount} Approved
            </div>
          </Surface>

          <Surface variant="glass" interactive style={{ padding: '18px 20px', borderRadius: 18 }}>
            <div className="field-label" style={{ color: 'var(--cobalt-hint)' }}>
              Eligibility Headroom (20× Rule)
            </div>
            <div className="font-mono" style={{ fontSize: '1.55rem', fontWeight: 700, margin: '4px 0' }}>
              ${maxAllowed.toLocaleString()}
            </div>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Based on ${incomeNum.toLocaleString()}/mo income
            </div>
          </Surface>

          <Surface variant="crimson" style={{ padding: '18px 20px', borderRadius: 18 }}>
            <div
              className="field-label"
              style={{ color: 'rgba(254, 226, 226, 0.88)' }}
            >
              Estimated Monthly EMI
            </div>
            <div className="font-mono" style={{ fontSize: '1.55rem', fontWeight: 700, margin: '4px 0' }}>
              ${emiSummary.monthlyEmi.toLocaleString()} / mo
            </div>
            <div style={{ fontSize: '0.84rem', color: 'rgba(254, 226, 226, 0.9)' }}>
              {loanType} Loan · {customRate}% APR · {tenureMonths} mo
            </div>
          </Surface>
        </div>

        {/* Interactive 2-Column Workspace */}
        <div className="workspace-grid-2">
          {/* Left: New Loan Application Studio */}
          {(activeNav === 'studio' || activeNav === 'emi') && (
            <Surface variant="glass" style={{ padding: '24px', borderRadius: 22 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  marginBottom: 16,
                }}
              >
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>New Loan Application</h3>
                <StatusBadge
                  status={exceedsCap ? 'REJECTED' : 'VERIFIED'}
                  label={exceedsCap ? 'Exceeds 20× Limit' : 'Age 18+ & 20× Validated'}
                />
              </div>

              {/* Polymorphic Loan Type Selector */}
              <div className="segmented-well" style={{ marginBottom: 18 }}>
                {LOAN_TYPES.map((lt) => (
                  <button
                    key={lt}
                    type="button"
                    className={`segmented-tab ${loanType === lt ? 'is-active' : ''}`}
                    onClick={() => setLoanType(lt)}
                  >
                    {lt}
                  </button>
                ))}
              </div>

              <form
                onSubmit={handleSubmitApplication}
                style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
              >
                <div className="form-grid-2">
                  <FormField
                    label="Loan Amount ($)"
                    type="number"
                    min="100"
                    value={loanAmount}
                    error={exceedsCap ? 'Cannot exceed 20× income' : ''}
                    onChange={(e) => setLoanAmount(e.target.value)}
                    required
                  />
                  <FormField
                    label="Monthly Income ($)"
                    type="number"
                    min="100"
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(e.target.value)}
                    required
                  />
                </div>

                <div className="form-grid-2">
                  <FormField
                    label={`Date of Birth ${age !== null ? `(Age ${age})` : ''}`}
                    type="date"
                    value={dob}
                    error={age !== null && age < 18 ? 'Must be 18 or older' : ''}
                    onChange={(e) => setDob(e.target.value)}
                    required
                  />
                  <FormField
                    label="PAN (10) / Aadhar (12)"
                    type="text"
                    placeholder="ABCDE1234F"
                    maxLength={12}
                    value={panAadhar}
                    onChange={(e) => setPanAadhar(e.target.value)}
                    required
                  />
                </div>

                <div className="form-grid-2">
                  <FormField
                    as="select"
                    label="Employment Type"
                    value={employmentType}
                    onChange={(e) => setEmploymentType(e.target.value)}
                  >
                    {EMPLOYMENT_TYPES.map((emp) => (
                      <option key={emp} value={emp}>
                        {emp}
                      </option>
                    ))}
                  </FormField>

                  <FormField
                    label="Purpose / Reason"
                    type="text"
                    placeholder="Home solar & remodel"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    required
                  />
                </div>

                {/* Document Upload Strip (PDF/JPG < 2MB) */}
                <div className="form-grid-2">
                  <label
                    className="poly-surface poly-surface--recessed"
                    style={{
                      padding: '10px 14px',
                      borderRadius: 12,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      cursor: 'pointer',
                      fontSize: '0.84rem',
                    }}
                  >
                    <UploadCloud size={17} color="var(--cobalt-hint)" />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {idProofFile ? idProofFile.name : 'ID Proof (PDF/JPG < 2MB)'}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg"
                      onChange={handleFilePick(setIdProofFile)}
                      style={{ display: 'none' }}
                    />
                  </label>

                  <label
                    className="poly-surface poly-surface--recessed"
                    style={{
                      padding: '10px 14px',
                      borderRadius: 12,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      cursor: 'pointer',
                      fontSize: '0.84rem',
                    }}
                  >
                    <UploadCloud size={17} color="var(--crimson-primary)" />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {incomeProofFile ? incomeProofFile.name : 'Income Proof (PDF/JPG < 2MB)'}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg"
                      onChange={handleFilePick(setIncomeProofFile)}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>

                {/* Live 20x Cap Meter */}
                <Surface
                  variant={exceedsCap ? 'glass' : 'cobalt'}
                  style={{
                    padding: '12px 16px',
                    borderRadius: 14,
                    borderColor: exceedsCap ? 'var(--crimson-primary)' : undefined,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      marginBottom: 8,
                    }}
                  >
                    <span>
                      20× Income Cap Check: ${amountNum.toLocaleString()} / $
                      {maxAllowed.toLocaleString()}
                    </span>
                    <span
                      style={{
                        color: exceedsCap ? 'var(--crimson-primary)' : 'var(--cobalt-hint)',
                      }}
                    >
                      {capRatio.toFixed(1)}× {exceedsCap ? 'OVER CAP' : 'SAFE'}
                    </span>
                  </div>
                  <div
                    style={{
                      height: 8,
                      borderRadius: 999,
                      background: 'var(--cream-200)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${capPercent}%`,
                        height: '100%',
                        borderRadius: 999,
                        background: exceedsCap ? 'var(--crimson-primary)' : 'var(--cobalt-hint)',
                        transition: 'width 0.25s ease',
                      }}
                    />
                  </div>
                </Surface>

                <ActionButton type="submit" variant="crimson" disabled={submitting}>
                  <CheckCircle2 size={17} />
                  {submitting ? 'Submitting Application...' : 'Submit Loan Application'}
                </ActionButton>
              </form>
            </Surface>
          )}

          {/* Right Column: Interactive EMI Calculator + My Applications Feed */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
              gridColumn: activeNav === 'apps' ? '1 / -1' : undefined,
            }}
          >
            {/* Interactive EMI Calculator (Cobalt Blue Hint Surface) */}
            {activeNav !== 'apps' && (
              <Surface variant="cobalt" style={{ padding: '22px', borderRadius: 22 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                    <Calculator size={18} color="var(--cobalt-hint)" />
                    Interactive EMI Estimator
                  </div>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: 'var(--cobalt-hint)',
                    }}
                  >
                    {customRate}% APR · {tenureMonths} MO
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    marginBottom: 12,
                  }}
                >
                  <div className="font-mono" style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--cobalt-hint)' }}>
                    ${emiSummary.monthlyEmi.toLocaleString()} / mo
                  </div>
                  <div style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--crimson-primary)' }}>
                    Total Interest: ${emiSummary.totalInterest.toLocaleString()}
                  </div>
                </div>

                {/* Principal (Crimson) vs Interest (Cobalt) visual bar */}
                <div style={{ display: 'flex', gap: 4, height: 10, marginBottom: 14 }}>
                  <div
                    style={{
                      width: `${principalRatio}%`,
                      borderRadius: 999,
                      background: 'var(--crimson-primary)',
                      transition: 'width 0.25s ease',
                    }}
                    title="Principal"
                  />
                  <div
                    style={{
                      flex: 1,
                      borderRadius: 999,
                      background: 'var(--cobalt-hint)',
                    }}
                    title="Interest"
                  />
                </div>

                <div className="form-grid-2">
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
                  <div>
                    <label className="field-label">Interest Rate: {customRate}%</label>
                    <input
                      type="range"
                      min="6"
                      max="18"
                      step="0.2"
                      className="cobalt-slider"
                      value={customRate}
                      onChange={(e) => setCustomRate(Number(e.target.value))}
                    />
                  </div>
                </div>
              </Surface>
            )}

            {/* My Loan Applications Tracker */}
            <Surface variant="glass" style={{ padding: '22px', borderRadius: 22 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                  marginBottom: 14,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                  <FileText size={18} color="var(--crimson-primary)" />
                  My Loan Applications
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
                    <ActionButton
                      key={st}
                      type="button"
                      variant={statusFilter === st ? 'cobalt' : 'ghost'}
                      size="sm"
                      onClick={() => setStatusFilter(st)}
                    >
                      {st}
                    </ActionButton>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {filteredApplications.length === 0 ? (
                  <Surface variant="recessed" style={{ padding: '28px', textAlign: 'center', borderRadius: 16 }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                      No applications match this filter yet.
                    </div>
                  </Surface>
                ) : (
                  filteredApplications.map((app) => (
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
                        <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>
                          {app.loanType} Loan{' '}
                          <span className="font-mono" style={{ color: 'var(--cobalt-hint)', fontSize: '0.85rem' }}>
                            #{app.id}
                          </span>
                        </div>
                        <div className="font-mono" style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          ${Number(app.loanAmount || 0).toLocaleString()} · Income $
                          {Number(app.monthlyIncome || 0).toLocaleString()}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>
                          {app.adminComments
                            ? `Officer note: ${app.adminComments}`
                            : app.reason || 'Awaiting underwriting review'}
                        </div>
                      </div>
                      <StatusBadge status={app.status} />
                    </Surface>
                  ))
                )}
              </div>
            </Surface>
          </div>
        </div>
      </div>
    </div>
  );
}
