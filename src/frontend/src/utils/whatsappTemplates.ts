import type { StudentView, AttendanceRecord } from '../backend';
import { format } from 'date-fns';

export interface TemplateContext {
  student: StudentView;
  date?: Date;
  status?: 'present' | 'absent';
}

export function substituteTemplatePlaceholders(
  template: string,
  context: TemplateContext
): string {
  let result = template;
  
  // Replace student placeholders
  result = result.replace(/{studentName}/g, context.student.studentName);
  result = result.replace(/{rollNumber}/g, context.student.rollNumber.toString());
  result = result.replace(/{className}/g, context.student.className);
  result = result.replace(/{section}/g, context.student.section);
  
  // Replace date placeholder if available
  if (context.date) {
    result = result.replace(/{date}/g, format(context.date, 'dd/MM/yyyy (EEEE)'));
  }
  
  // Replace status placeholder if available
  if (context.status) {
    result = result.replace(/{status}/g, context.status === 'present' ? 'Present' : 'Absent');
  }
  
  return result;
}

export function getDefaultCommonMessageTemplate(language: 'en' | 'hi'): string {
  if (language === 'hi') {
    return 'प्रिय अभिभावकगण, यह सूचित करना है कि सन शाइन अकादमी में आज एक महत्वपूर्ण सूचना है। कृपया संपर्क करें। धन्यवाद।';
  }
  return 'Dear Parents, this is to inform you about an important announcement from Sun Shine Academy. Please contact us. Thank you.';
}

export function getDefaultStudentMessageTemplate(language: 'en' | 'hi'): string {
  if (language === 'hi') {
    return 'प्रिय अभिभावक, यह सूचित करना है कि आपका बच्चा {studentName} (रोल नंबर: {rollNumber}) कक्षा {className}-{section} का {status} {date} को। धन्यवाद।';
  }
  return 'Dear Parent, this is to inform you that your child {studentName} (Roll No: {rollNumber}) of class {className}-{section} is {status} on {date}. Thank you.';
}

export function getPlaceholderDocumentation(language: 'en' | 'hi'): string {
  if (language === 'hi') {
    return 'उपलब्ध प्लेसहोल्डर: {studentName}, {rollNumber}, {className}, {section}, {date}, {status}';
  }
  return 'Available placeholders: {studentName}, {rollNumber}, {className}, {section}, {date}, {status}';
}
