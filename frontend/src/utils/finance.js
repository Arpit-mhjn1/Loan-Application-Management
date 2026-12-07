/**
 * Financial math & SRS loan validation helpers aligned with ValidationUtil.java.
 */

export const API_BASE_URL = 'http://localhost:8080';

export const LOAN_BASE_RATES = {
  Personal: 10.8,
  Home: 8.4,
  Education: 7.9,
  Business: 11.5,
};

/** Computes monthly EMI, total payable, and total interest for a reducing-balance loan. */
export function calculateEmi(principal, annualRatePercent, tenureMonths) {
  const p = Number(principal) || 0;
  const r = (Number(annualRatePercent) || 0) / 12 / 100;
  const n = Math.max(1, Number(tenureMonths) || 1);

  if (p <= 0) {
    return { monthlyEmi: 0, totalPayment: 0, totalInterest: 0 };
  }
  if (r === 0) {
    const monthly = p / n;
    return { monthlyEmi: monthly, totalPayment: p, totalInterest: 0 };
  }

  const factor = Math.pow(1 + r, n);
  const emi = (p * r * factor) / (factor - 1);
  const totalPayment = emi * n;
  return {
    monthlyEmi: Math.round(emi),
    totalPayment: Math.round(totalPayment),
    totalInterest: Math.round(totalPayment - p),
  };
}

/** Computes exact age in years from an ISO YYYY-MM-DD birth date string. */
export function computeAgeFromDob(dobString) {
  if (!dobString) return null;
  const birth = new Date(`${dobString}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return null;

  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age;
}

/** Validates PAN (10 chars) or Aadhar (12 digits) matching backend ValidationUtil. */
export function isValidPanOrAadhar(value) {
  const trimmed = (value || '').trim();
  return trimmed.length === 10 || trimmed.length === 12;
}

/** Validates document upload constraints: PDF/JPG/JPEG and strictly under 2MB. */
export function validateDocumentFile(file) {
  if (!file) return { valid: true, message: '' };
  const lower = file.name.toLowerCase();
  const allowedExt = lower.endsWith('.pdf') || lower.endsWith('.jpg') || lower.endsWith('.jpeg');
  if (!allowedExt) {
    return { valid: false, message: 'Only PDF, JPG, or JPEG files are supported.' };
  }
  if (file.size >= 2 * 1024 * 1024) {
    return { valid: false, message: 'Document size must be under 2 MB.' };
  }
  return { valid: true, message: '' };
}
