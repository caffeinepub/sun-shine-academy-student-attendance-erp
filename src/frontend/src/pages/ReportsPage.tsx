import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useI18n } from '../hooks/useI18n';
import { useListClasses, useListStudents } from '../hooks/useQueries';
import { Download } from 'lucide-react';
import ReportFilters from '../components/reports/ReportFilters';
import { exportToCSV } from '../utils/csv';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function ReportsPage() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState('daily');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date());
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedSection, setSelectedSection] = useState<string>('all');

  const { data: classes } = useListClasses();
  const { data: students } = useListStudents();

  // For demo purposes, we'll show placeholder data
  // In a real app, you'd fetch actual attendance data and compute these stats
  const dailyReportData = useMemo(() => {
    if (!students) return [];
    
    const filtered = students.filter((s) => {
      if (selectedClass !== 'all' && s.className !== selectedClass) return false;
      if (selectedSection !== 'all' && s.section !== selectedSection) return false;
      return true;
    });

    return filtered.map((s) => ({
      rollNumber: s.rollNumber.toString(),
      studentName: s.studentName,
      className: s.className,
      section: s.section,
      status: Math.random() > 0.2 ? 'Present' : 'Absent',
    }));
  }, [students, selectedClass, selectedSection]);

  const monthlyReportData = useMemo(() => {
    if (!students) return [];
    
    const filtered = students.filter((s) => {
      if (selectedClass !== 'all' && s.className !== selectedClass) return false;
      if (selectedSection !== 'all' && s.section !== selectedSection) return false;
      return true;
    });

    return filtered.map((s) => {
      const totalDays = 20;
      const presentDays = Math.floor(Math.random() * 5) + 15;
      return {
        rollNumber: s.rollNumber.toString(),
        studentName: s.studentName,
        className: s.className,
        section: s.section,
        totalPresent: presentDays,
        totalAbsent: totalDays - presentDays,
        percentage: ((presentDays / totalDays) * 100).toFixed(1),
      };
    });
  }, [students, selectedClass, selectedSection]);

  const classWiseData = useMemo(() => {
    if (!students || !classes) return [];

    return classes.map((classItem) => {
      return classItem.sections.map((section) => {
        const classStudents = students.filter(
          (s) => s.className === classItem.className && s.section === section
        );
        const totalStudents = classStudents.length;
        const presentCount = Math.floor(totalStudents * 0.85);
        
        return {
          className: classItem.className,
          section,
          totalStudents,
          totalPresent: presentCount,
          totalAbsent: totalStudents - presentCount,
          percentage: totalStudents > 0 ? ((presentCount / totalStudents) * 100).toFixed(1) : '0',
        };
      });
    }).flat();
  }, [students, classes]);

  const handleExportDaily = () => {
    const headers = ['Roll No', 'Student Name', 'Class', 'Section', 'Status'];
    const rows = dailyReportData.map((d) => [
      d.rollNumber,
      d.studentName,
      d.className,
      d.section,
      d.status,
    ]);
    exportToCSV(headers, rows, `daily-attendance-${selectedDate.toISOString().split('T')[0]}.csv`);
  };

  const handleExportMonthly = () => {
    const headers = ['Roll No', 'Student Name', 'Class', 'Section', 'Present', 'Absent', 'Attendance %'];
    const rows = monthlyReportData.map((d) => [
      d.rollNumber,
      d.studentName,
      d.className,
      d.section,
      d.totalPresent.toString(),
      d.totalAbsent.toString(),
      d.percentage,
    ]);
    exportToCSV(headers, rows, `monthly-attendance-${selectedMonth.toISOString().slice(0, 7)}.csv`);
  };

  const handleExportClassWise = () => {
    const headers = ['Class', 'Section', 'Total Students', 'Present', 'Absent', 'Attendance %'];
    const rows = classWiseData.map((d) => [
      d.className,
      d.section,
      d.totalStudents.toString(),
      d.totalPresent.toString(),
      d.totalAbsent.toString(),
      d.percentage,
    ]);
    exportToCSV(headers, rows, 'class-wise-summary.csv');
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('reports')}</h1>
        <p className="text-muted-foreground">View and export attendance reports</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="daily">{t('dailyReport')}</TabsTrigger>
          <TabsTrigger value="monthly">{t('monthlyReport')}</TabsTrigger>
          <TabsTrigger value="classwise">{t('classWiseSummary')}</TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('dailyReport')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ReportFilters
                type="daily"
                selectedDate={selectedDate}
                onDateChange={setSelectedDate}
                selectedClass={selectedClass}
                onClassChange={setSelectedClass}
                selectedSection={selectedSection}
                onSectionChange={setSelectedSection}
                classes={classes || []}
              />
              <Button onClick={handleExportDaily} className="w-full sm:w-auto">
                <Download className="mr-2 h-4 w-4" />
                {t('exportCSV')}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('rollNumber')}</TableHead>
                      <TableHead>{t('studentName')}</TableHead>
                      <TableHead>{t('class')}</TableHead>
                      <TableHead>{t('section')}</TableHead>
                      <TableHead>{t('status')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dailyReportData.map((row) => (
                      <TableRow key={row.rollNumber}>
                        <TableCell>{row.rollNumber}</TableCell>
                        <TableCell>{row.studentName}</TableCell>
                        <TableCell>{row.className}</TableCell>
                        <TableCell>{row.section}</TableCell>
                        <TableCell>
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                              row.status === 'Present'
                                ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                                : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                            }`}
                          >
                            {row.status}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monthly" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('monthlyReport')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ReportFilters
                type="monthly"
                selectedMonth={selectedMonth}
                onMonthChange={setSelectedMonth}
                selectedClass={selectedClass}
                onClassChange={setSelectedClass}
                selectedSection={selectedSection}
                onSectionChange={setSelectedSection}
                classes={classes || []}
              />
              <Button onClick={handleExportMonthly} className="w-full sm:w-auto">
                <Download className="mr-2 h-4 w-4" />
                {t('exportCSV')}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('rollNumber')}</TableHead>
                      <TableHead>{t('studentName')}</TableHead>
                      <TableHead>{t('class')}</TableHead>
                      <TableHead>{t('section')}</TableHead>
                      <TableHead>{t('totalPresent')}</TableHead>
                      <TableHead>{t('totalAbsent')}</TableHead>
                      <TableHead>{t('attendancePercentage')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {monthlyReportData.map((row) => (
                      <TableRow key={row.rollNumber}>
                        <TableCell>{row.rollNumber}</TableCell>
                        <TableCell>{row.studentName}</TableCell>
                        <TableCell>{row.className}</TableCell>
                        <TableCell>{row.section}</TableCell>
                        <TableCell>{row.totalPresent}</TableCell>
                        <TableCell>{row.totalAbsent}</TableCell>
                        <TableCell>
                          <span className="font-medium">{row.percentage}%</span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="classwise" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('classWiseSummary')}</CardTitle>
            </CardHeader>
            <CardContent>
              <Button onClick={handleExportClassWise} className="w-full sm:w-auto">
                <Download className="mr-2 h-4 w-4" />
                {t('exportCSV')}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('class')}</TableHead>
                      <TableHead>{t('section')}</TableHead>
                      <TableHead>{t('total')}</TableHead>
                      <TableHead>{t('totalPresent')}</TableHead>
                      <TableHead>{t('totalAbsent')}</TableHead>
                      <TableHead>{t('attendancePercentage')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {classWiseData.map((row, idx) => (
                      <TableRow key={`${row.className}-${row.section}-${idx}`}>
                        <TableCell className="font-medium">{row.className}</TableCell>
                        <TableCell>{row.section}</TableCell>
                        <TableCell>{row.totalStudents}</TableCell>
                        <TableCell>{row.totalPresent}</TableCell>
                        <TableCell>{row.totalAbsent}</TableCell>
                        <TableCell>
                          <span className="font-medium">{row.percentage}%</span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
