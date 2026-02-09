import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useI18n } from '../../hooks/useI18n';
import { useMarkAttendance } from '../../hooks/useQueries';
import type { StudentView, AttendanceRecord } from '../../backend';
import { Check, X, Loader2, MessageSquare } from 'lucide-react';
import WhatsAppShareButton from './WhatsAppShareButton';
import BulkWhatsAppDialog from '../whatsapp/BulkWhatsAppDialog';
import { timeToDate } from '../../utils/dates';

interface AttendanceRosterProps {
  students: StudentView[];
  attendanceRecords: AttendanceRecord[];
  date: bigint;
  className: string;
  section: string;
}

export default function AttendanceRoster({
  students,
  attendanceRecords,
  date,
  className,
  section,
}: AttendanceRosterProps) {
  const { t } = useI18n();
  const { mutate: markAttendance } = useMarkAttendance();
  const [savingStates, setSavingStates] = useState<Record<string, boolean>>({});
  const [showBulkWhatsApp, setShowBulkWhatsApp] = useState(false);

  const getAttendanceStatus = (rollNumber: bigint): boolean | null => {
    const record = attendanceRecords.find((r) => r.studentRollNumber === rollNumber);
    return record ? record.present : null;
  };

  const handleMarkAttendance = (student: StudentView, present: boolean) => {
    const key = student.rollNumber.toString();
    setSavingStates((prev) => ({ ...prev, [key]: true }));

    markAttendance(
      {
        date,
        className,
        section,
        studentRollNumber: student.rollNumber,
        present,
      },
      {
        onSettled: () => {
          setSavingStates((prev) => ({ ...prev, [key]: false }));
        },
      }
    );
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{t('markAttendance')}</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowBulkWhatsApp(true)}
              disabled={students.length === 0}
            >
              <MessageSquare className="mr-2 h-4 w-4" />
              {t('bulkWhatsApp')}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {students.map((student) => {
              const status = getAttendanceStatus(student.rollNumber);
              const isSaving = savingStates[student.rollNumber.toString()];

              return (
                <div key={student.rollNumber.toString()} className="flex items-center gap-4 p-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white truncate">
                      {student.studentName}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Roll No: {student.rollNumber.toString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {isSaving ? (
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    ) : (
                      <>
                        <Button
                          size="lg"
                          variant={status === true ? 'default' : 'outline'}
                          onClick={() => handleMarkAttendance(student, true)}
                          className="h-12 min-w-[100px]"
                        >
                          <Check className="mr-2 h-5 w-5" />
                          {t('present')}
                        </Button>
                        <Button
                          size="lg"
                          variant={status === false ? 'destructive' : 'outline'}
                          onClick={() => handleMarkAttendance(student, false)}
                          className="h-12 min-w-[100px]"
                        >
                          <X className="mr-2 h-5 w-5" />
                          {t('absent')}
                        </Button>
                        {status !== null && (
                          <WhatsAppShareButton
                            student={student}
                            present={status}
                            date={timeToDate(date)}
                          />
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <BulkWhatsAppDialog
        open={showBulkWhatsApp}
        onClose={() => setShowBulkWhatsApp(false)}
        students={students}
        attendanceRecords={attendanceRecords}
        date={timeToDate(date)}
      />
    </>
  );
}
