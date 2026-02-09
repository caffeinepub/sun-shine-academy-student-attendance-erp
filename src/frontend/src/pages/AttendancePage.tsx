import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useI18n } from '../hooks/useI18n';
import { useListClasses, useSearchStudentsByClassAndSection, useGetAttendanceByDateAndClass } from '../hooks/useQueries';
import { Loader2 } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { dateToTime, timeToDate } from '../utils/dates';
import AttendanceRoster from '../components/attendance/AttendanceRoster';

export default function AttendancePage() {
  const { t } = useI18n();
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  
  const { data: classes, isLoading: classesLoading } = useListClasses();
  const { data: students, isLoading: studentsLoading } = useSearchStudentsByClassAndSection(
    selectedClass,
    selectedSection
  );
  const { data: attendanceRecords, isLoading: attendanceLoading } = useGetAttendanceByDateAndClass(
    dateToTime(selectedDate),
    selectedClass,
    selectedSection
  );

  const selectedClassData = classes?.find((c) => c.className === selectedClass);

  useEffect(() => {
    if (selectedClass && !selectedClassData?.sections.includes(selectedSection)) {
      setSelectedSection('');
    }
  }, [selectedClass, selectedClassData, selectedSection]);

  const canShowRoster = selectedClass && selectedSection;

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('attendance')}</h1>
        <p className="text-muted-foreground">Mark student attendance</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('selectClass')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="class">{t('class')}</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass} disabled={classesLoading}>
                <SelectTrigger id="class" className="h-12 text-base">
                  <SelectValue placeholder={t('selectClass')} />
                </SelectTrigger>
                <SelectContent>
                  {classes?.map((classItem) => (
                    <SelectItem key={classItem.className} value={classItem.className}>
                      {classItem.className}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="section">{t('section')}</Label>
              <Select value={selectedSection} onValueChange={setSelectedSection} disabled={!selectedClass}>
                <SelectTrigger id="section" className="h-12 text-base">
                  <SelectValue placeholder={t('selectSection')} />
                </SelectTrigger>
                <SelectContent>
                  {selectedClassData?.sections.map((section) => (
                    <SelectItem key={section} value={section}>
                      {section}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t('date')}</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="h-12 w-full justify-start text-left text-base font-normal">
                    <CalendarIcon className="mr-2 h-5 w-5" />
                    {format(selectedDate, 'PPP')}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </CardContent>
      </Card>

      {canShowRoster && (
        <>
          {studentsLoading || attendanceLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : students && students.length > 0 ? (
            <AttendanceRoster
              students={students}
              attendanceRecords={attendanceRecords || []}
              date={dateToTime(selectedDate)}
              className={selectedClass}
              section={selectedSection}
            />
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <p className="mb-2 text-lg font-medium text-muted-foreground">{t('noStudentsInClass')}</p>
                <p className="text-sm text-muted-foreground">{t('addStudentsFirst')}</p>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
