import type { StudentView } from '../backend';

export function validateMobileNumber(mobile: string): boolean {
  // Basic validation: 10 digits, optionally starting with +91 or 91
  const cleaned = mobile.replace(/\s+/g, '');
  const pattern = /^(\+91|91)?[6-9]\d{9}$/;
  return pattern.test(cleaned);
}

export function validateRollNumberUnique(
  rollNumber: number,
  className: string,
  section: string,
  students: StudentView[],
  currentRollNumber?: bigint
): boolean {
  const duplicate = students.find(
    (s) =>
      s.rollNumber === BigInt(rollNumber) &&
      s.className === className &&
      s.section === section &&
      (currentRollNumber === undefined || s.rollNumber !== currentRollNumber)
  );
  return !duplicate;
}

export function normalizeMobileNumber(mobile: string): string {
  // Remove spaces and ensure it starts with country code
  let cleaned = mobile.replace(/\s+/g, '');
  if (cleaned.startsWith('+91')) {
    cleaned = cleaned.substring(3);
  } else if (cleaned.startsWith('91') && cleaned.length === 12) {
    cleaned = cleaned.substring(2);
  }
  return cleaned;
}

export function isValidMobileForWhatsApp(mobile: string): boolean {
  if (!mobile || mobile.trim() === '') return false;
  return validateMobileNumber(mobile);
}

export function getInvalidMobileReason(mobile: string): string | null {
  if (!mobile || mobile.trim() === '') return 'Missing mobile number';
  if (!validateMobileNumber(mobile)) return 'Invalid mobile number format';
  return null;
}
