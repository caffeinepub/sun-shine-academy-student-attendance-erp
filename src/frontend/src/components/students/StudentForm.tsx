import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useI18n } from '../../hooks/useI18n';
import { useAddOrUpdateStudent, useListClasses, useListStudents } from '../../hooks/useQueries';
import { Loader2 } from 'lucide-react';
import type { StudentView } from '../../backend';
import { validateMobileNumber, validateRollNumberUnique } from '../../utils/validation';

interface StudentFormProps {
  student: StudentView | null;
  onClose: () => void;
}

export default function StudentForm({ student, onClose }: StudentFormProps) {
  const { t } = useI18n();
  const [studentName, setStudentName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [className, setClassName] = useState('');
  const [section, setSection] = useState('');
  const [parentMobile, setParentMobile] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const { data: classes } = useListClasses();
  const { data: students } = useListStudents();
  const { mutate: saveStudent, isPending } = useAddOrUpdateStudent();

  const selectedClass = classes?.find((c) => c.className === className);
  const isEditing = !!student;

  useEffect(() => {
    if (student) {
      setStudentName(student.studentName);
      setRollNumber(student.rollNumber.toString());
      setClassName(student.className);
      setSection(student.section);
      setParentMobile(student.parentMobile);
    }
  }, [student]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!studentName.trim()) {
      newErrors.studentName = 'Student name is required';
    }

    if (!rollNumber.trim() || isNaN(Number(rollNumber)) || Number(rollNumber) <= 0) {
      newErrors.rollNumber = 'Valid roll number is required';
    } else if (students && className && section) {
      const isDuplicate = validateRollNumberUnique(
        Number(rollNumber),
        className,
        section,
        students,
        student?.rollNumber
      );
      if (!isDuplicate) {
        newErrors.rollNumber = 'Roll number already exists in this class and section';
      }
    }

    if (!className) {
      newErrors.className = 'Class is required';
    }

    if (!section) {
      newErrors.section = 'Section is required';
    }

    if (!parentMobile.trim()) {
      newErrors.parentMobile = 'Parent mobile number is required';
    } else if (!validateMobileNumber(parentMobile)) {
      newErrors.parentMobile = 'Invalid mobile number format';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    saveStudent(
      {
        studentName: studentName.trim(),
        rollNumber: BigInt(rollNumber),
        className,
        section,
        parentMobile: parentMobile.trim(),
      },
      {
        onSuccess: () => {
          onClose();
        },
      }
    );
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {student ? t('editStudent') : t('addNewStudent')}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="studentName">{t('studentName')}</Label>
            <Input
              id="studentName"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Enter student name"
              className="h-12 text-base"
            />
            {errors.studentName && <p className="text-sm text-destructive">{errors.studentName}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="rollNumber">{t('rollNumber')}</Label>
            <Input
              id="rollNumber"
              type="number"
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              placeholder="Enter roll number"
              className="h-12 text-base"
              disabled={isEditing}
            />
            {errors.rollNumber && <p className="text-sm text-destructive">{errors.rollNumber}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="className">{t('class')}</Label>
            <Select value={className} onValueChange={(value) => { setClassName(value); setSection(''); }} disabled={isEditing}>
              <SelectTrigger id="className" className="h-12 text-base">
                <SelectValue placeholder="Select class" />
              </SelectTrigger>
              <SelectContent>
                {classes?.map((classItem) => (
                  <SelectItem key={classItem.className} value={classItem.className}>
                    {classItem.className}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.className && <p className="text-sm text-destructive">{errors.className}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="section">{t('section')}</Label>
            <Select value={section} onValueChange={setSection} disabled={!className || isEditing}>
              <SelectTrigger id="section" className="h-12 text-base">
                <SelectValue placeholder="Select section" />
              </SelectTrigger>
              <SelectContent>
                {selectedClass?.sections.map((sec) => (
                  <SelectItem key={sec} value={sec}>
                    {sec}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.section && <p className="text-sm text-destructive">{errors.section}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="parentMobile">{t('parentMobile')}</Label>
            <Input
              id="parentMobile"
              type="tel"
              value={parentMobile}
              onChange={(e) => setParentMobile(e.target.value)}
              placeholder="Enter parent mobile number"
              className="h-12 text-base"
            />
            {errors.parentMobile && <p className="text-sm text-destructive">{errors.parentMobile}</p>}
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose} className="h-12">
              {t('cancel')}
            </Button>
            <Button type="submit" disabled={isPending} className="h-12">
              {isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
              {t('save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
