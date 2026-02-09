import { format } from 'date-fns';
import { normalizeMobileNumber } from './validation';
import type { Language } from '../i18n/translations';

export function generateWhatsAppMessage(
  studentName: string,
  present: boolean,
  date: Date,
  language: Language
): string {
  const status = present
    ? language === 'hi' ? 'उपस्थित' : 'Present'
    : language === 'hi' ? 'अनुपस्थित' : 'Absent';
  
  const formattedDate = format(date, 'dd/MM/yyyy (EEEE)');

  if (language === 'hi') {
    return `प्रिय अभिभावक, यह सूचित करना है कि आपका बच्चा ${studentName} सन शाइन अकादमी का ${status} ${formattedDate} को। धन्यवाद।`;
  } else {
    return `Dear Parent, this is to inform you that your child ${studentName} of Sun Shine Academy is ${status} on ${formattedDate}. Thank you.`;
  }
}

export function generateWhatsAppUrl(mobile: string, message: string): string {
  const normalizedMobile = normalizeMobileNumber(mobile);
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/91${normalizedMobile}?text=${encodedMessage}`;
}

export function buildBulkWhatsAppUrl(mobile: string, message: string): string {
  return generateWhatsAppUrl(mobile, message);
}
