import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { useI18n } from '../../hooks/useI18n';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import type { ClassView } from '../../backend';

interface ReportFiltersProps {
  type: 'daily' | 'monthly';
  selectedDate?: Date;
  onDateChange?: (date: Date) => void;
  selectedMonth?: Date;
  onMonthChange?: (date: Date) => void;
  selectedClass: string;
  onClassChange: (className: string) => void;
  selectedSection: string;
  onSectionChange: (section: string) => void;
  classes: ClassView[];
}

export default function ReportFilters({
  type,
  selectedDate,
  onDateChange,
  selectedMonth,
  onMonthChange,
  selectedClass,
  onClassChange,
  selectedSection,
  onSectionChange,
  classes,
}: ReportFiltersProps) {
  const { t } = useI18n();

  const selectedClassData = classes.find((c) => c.className === selectedClass);

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {type === 'daily' && selectedDate && onDateChange && (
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
                onSelect={(date) => date && onDateChange(date)}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      )}

      {type === 'monthly' && selectedMonth && onMonthChange && (
        <div className="space-y-2">
          <Label>{t('month')}</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-12 w-full justify-start text-left text-base font-normal">
                <CalendarIcon className="mr-2 h-5 w-5" />
                {format(selectedMonth, 'MMMM yyyy')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={selectedMonth}
                onSelect={(date) => date && onMonthChange(date)}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      )}

      <div className="space-y-2">
        <Label>{t('class')}</Label>
        <Select value={selectedClass} onValueChange={onClassChange}>
          <SelectTrigger className="h-12 text-base">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('all')}</SelectItem>
            {classes.map((classItem) => (
              <SelectItem key={classItem.className} value={classItem.className}>
                {classItem.className}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>{t('section')}</Label>
        <Select value={selectedSection} onValueChange={onSectionChange} disabled={selectedClass === 'all'}>
          <SelectTrigger className="h-12 text-base">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('all')}</SelectItem>
            {selectedClassData?.sections.map((section) => (
              <SelectItem key={section} value={section}>
                {section}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
