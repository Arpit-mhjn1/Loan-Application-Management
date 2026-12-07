import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Calculator, CheckCircle2, ShieldCheck, UploadCloud } from 'lucide-react';
import ApplicantLayout from '../components/ApplicantLayout';
import { ActionButton, FormField, StatusBadge, Surface } from '../components/Polymorphic';
import { submitLoanApplication, uploadLoanDocument } from '../utils/api';
import {
  LOAN_BASE_RATES,
  calculateEmi,
  computeAgeFromDob,
  isValidPanOrAadhar,
  validateDocumentFile,
} from '../utils/finance';

const LOAN_TYPES = ['Personal', 'Home', 'Education', 'Business'];
const EMPLOYMENT_TYPES = ['Salaried · Full-Time', 'Self-Employed', 'Business Owner', 'Student'];

function ApplyLoanForm({ user }) {
  const location = useLocation();
  const quote = location.state || {};

  const [loanType, setLoanType] = useState(
    LOAN_TYPES.includes(quote.loanType) ? quote.loanType : 'Home'
  );
  const [loanAmount, setLoanAmount] = useState(quote.loanAmount || '24500');
  const [monthlyIncome, setMonthlyIncome] = useState('3200');
  const [tenureMonths] = useState(Number(quote.tenureMonths) || 36);
  const [dob, setDob] = useState('2000-05-14');
  const [panAadhar, setPanAadhar] = useState('');
  const [employmentType, setEmploymentType] = useState(EMPLOYMENT_TYPES[0]);
  const [reason, setReason] = useState('');
  const [idProofFile, setIdProofFile] = useState(null);
  const [incomeProofFile, setIncomeProofFile] = useState(null);

  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const amountNum = parseFloat(loanAmount) || 0;
  const incomeNum = parseFloat(monthlyIncome) || 0;
  const maxAllowed = incomeNum * 20;
  const capRatio = incomeNum > 0 ? amountNum / incomeNum : 0;
  const capPercent = maxAllowed > 0 ? Math.min(100, (amountNum / maxAllowed) * 100) : 0;
  const exceedsCap = incomeNum > 0 && amountNum > maxAllowed;
  const age = computeAgeFromDob(dob);
  const apr = LOAN_BASE_RATES[loanType] || 8.4;

  const emiSummary = useMemo(
    () => calculateEmi(amountNum, apr, tenureMonths),
    [amountNum, apr, tenureMonths]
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (age === null || age < 18) {
      setFeedback({ type: 'error', text: 'Applicant must be at least 18 years old.' });
      return;
    }
    if (amountNum <= 0 || incomeNum <= 0) {
      setFeedback({ type: 'error', text: 'Enter positive amounts for loan and monthly income.' });
      return;
    }
    if (exceedsCap) {
      setFeedback({
        type: 'error',
        text: `Requested amount ($${amountNum.toLocaleString()}) exceeds 20× monthly income ($${maxAllowed.toLocaleString()}).`,
      });
      return;
    }
    if (!isValidPanOrAadhar(panAadhar)) {
      setFeedback({ type: 'error', text: 'Enter a valid 10-character PAN or 12-digit Aadhar.' });
      return;
    }

    setSubmitting(true);
    try {
      let idProofPath = 'id-proof-pending.pdf';
      let incomeProofPath = 'income-proof-pending.pdf';

      if (idProofFile) {
        const up = await uploadLoanDocument(idProofFile);
        idProofPath = up.storedName;
      }
      if (incomeProofFile) {
        const up = await uploadLoanDocument(incomeProofFile);
        incomeProofPath = up.storedName;
      }

      await submitLoanApplication({
        userId: user.id,
        fullName: user.fullName,
        dob,
        panAadhar: panAadhar.trim().toUpperCase(),
        loanType,
        loanAmount: amountNum,
        monthlyIncome: incomeNum,
        employmentType,
        reason: reason.trim() || `${loanType} Loan Request`,
        idProofPath,
        incomeProofPath,
        status: 'PENDING',
      });
      setFeedback({
        type: 'success',
        text: 'Loan application submitted! You can track status updates in My Applications.',
      });
      setPanAadhar('');
      setReason('');
      setIdProofFile(null);
      setIncomeProofFile(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {feedback && (
        <div
          className={`inline-banner inline-banner--${
            feedback.type === 'error' ? 'error' : 'success'
          }`}
        >
          <span>{feedback.text}</span>
          {feedback.type === 'success' && (
            <ActionButton as={Link} to="/applications" variant="cream" size="sm">
              View My Applications →
            </ActionButton>
          )}
        </div>
      )}

      <div className="workspace-grid-2">
        {/* Main Application Form */}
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
            <h2 style={{ fontSize: '1.25rem' }}>Loan Application Details</h2>
            <StatusBadge
              status={exceedsCap ? 'REJECTED' : 'VERIFIED'}
              label={exceedsCap ? 'Exceeds 20× Limit' : 'Age 18+ & 20× Validated'}
            />
          </div>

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

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-grid-2">
              <FormField
                label="Loan Amount ($)"
                type="number"
                min="100"
                value={loanAmount}
                error={exceedsCap ? 'Cannot exceed 20× monthly income' : ''}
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
                error={age !== null && age < 18 ? 'Applicant must be 18+' : ''}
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

            <div className="form-grid-2">
              <label
                className="poly-surface poly-surface--recessed"
                style={{
                  padding: '11px 14px',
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
                  padding: '11px 14px',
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
                <span style={{ color: exceedsCap ? 'var(--crimson-primary)' : 'var(--cobalt-hint)' }}>
                  {capRatio.toFixed(1)}× {exceedsCap ? 'OVER CAP' : 'SAFE'}
                </span>
              </div>
              <div style={{ height: 8, borderRadius: 999, background: 'var(--cream-200)', overflow: 'hidden' }}>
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

        {/* Side Live Summary & Policy Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Surface variant="crimson" style={{ padding: '22px', borderRadius: 22 }}>
            <div className="field-label" style={{ color: 'rgba(254, 226, 226, 0.9)' }}>
              Estimated Payment Preview
            </div>
            <div className="font-mono" style={{ fontSize: '1.75rem', fontWeight: 700, margin: '6px 0' }}>
              ${emiSummary.monthlyEmi.toLocaleString()} / mo
            </div>
            <div style={{ fontSize: '0.88rem', color: 'rgba(254, 226, 226, 0.92)' }}>
              {loanType} Loan · {apr}% APR · {tenureMonths} months · Total Interest $
              {emiSummary.totalInterest.toLocaleString()}
            </div>
            <div style={{ marginTop: 16 }}>
              <ActionButton as={Link} to="/calculator" variant="cream" size="sm">
                <Calculator size={15} />
                Customize Tenure in EMI Studio →
              </ActionButton>
            </div>
          </Surface>

          <Surface variant="glass" style={{ padding: '22px', borderRadius: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
              <ShieldCheck size={18} color="var(--cobalt-hint)" />
              Pre-Submission Checklist
            </div>
            <ul style={{ paddingLeft: 18, color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.7 }}>
              <li>Applicant age must be <strong>18+ years</strong></li>
              <li>Loan amount capped at <strong>20× monthly income</strong></li>
              <li>PAN (10 chars) or Aadhar (12 digits) required</li>
              <li>ID &amp; Income documents must be PDF/JPG under 2 MB</li>
            </ul>
          </Surface>
        </div>
      </div>
    </div>
  );
}

export default function ApplyLoan() {
  return (
    <ApplicantLayout
      title="New Loan Application"
      subtitle="Complete your application details with instant 20× eligibility verification."
    >
      {(user) => <ApplyLoanForm user={user} />}
    </ApplicantLayout>
  );
}
