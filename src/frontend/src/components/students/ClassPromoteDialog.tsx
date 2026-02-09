import { useState, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useI18n } from '../../hooks/useI18n';
import { useListClasses, useListStudents, usePromoteStudents } from '../../hooks/useQueries';
import { Loader2, AlertCircle, TrendingUp, ArrowRight } from 'lucide-react';
import type { SectionMapping } from '../../backend';

interface ClassPromoteDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function ClassPromoteDialog({ open, onClose }: ClassPromoteDialogProps) {
  const { t } = useI18n();
  const { data: classes } = useListClasses();
  const { data: students } = useListStudents();
  const { mutate: promoteStudents, isPending } = usePromoteStudents();

  const [sourceClass, setSourceClass] = useState<string>('');
  const [targetClass, setTargetClass] = useState<string>('');
  const [sectionMappings, setSectionMappings] = useState<Record<string, string>>({});

  const sourceClassData = classes?.find((c) => c.className === sourceClass);
  const targetClassData = classes?.find((c) => c.className === targetClass);

  const sourceSections = sourceClassData?.sections || [];
  const targetSections = targetClassData?.sections || [];

  const studentCount = useMemo(() => {
    if (!students || !sourceClass) return 0;
    return students.filter((s) => s.className === sourceClass).length;
  }, [students, sourceClass]);

  const sectionStudentCounts = useMemo(() => {
    if (!students || !sourceClass) return {};
    const counts: Record<string, number> = {};
    students
      .filter((s) => s.className === sourceClass)
      .forEach((s) => {
        counts[s.section] = (counts[s.section] || 0) + 1;
      });
    return counts;
  }, [students, sourceClass]);

  const promoteStudentCountMessage = useMemo(() => {
    return t('promoteStudentCount')
      .replace('{count}', studentCount.toString())
      .replace('{className}', sourceClass);
  }, [t, studentCount, sourceClass]);

  // Initialize section mappings when source class changes
  useMemo(() => {
    if (!sourceClass || !targetClass) {
      setSectionMappings({});
      return;
    }

    const newMappings: Record<string, string> = {};
    sourceSections.forEach((sourceSection) => {
      // Default to same section if it exists in target
      if (targetSections.includes(sourceSection)) {
        newMappings[sourceSection] = sourceSection;
      } else {
        newMappings[sourceSection] = '';
      }
    });
    setSectionMappings(newMappings);
  }, [sourceClass, targetClass, sourceSections, targetSections]);

  const handleSectionMappingChange = (sourceSection: string, targetSection: string) => {
    setSectionMappings((prev) => ({
      ...prev,
      [sourceSection]: targetSection,
    }));
  };

  const canPromote = useMemo(() => {
    if (!sourceClass || !targetClass || sourceSections.length === 0) return false;
    // All source sections must have a target section selected
    return sourceSections.every((section) => sectionMappings[section]);
  }, [sourceClass, targetClass, sourceSections, sectionMappings]);

  const handlePromote = () => {
    if (!canPromote) return;

    const mappings: SectionMapping[] = sourceSections.map((sourceSection) => ({
      sourceSection,
      targetSection: sectionMappings[sourceSection],
    }));

    promoteStudents(
      {
        sourceClassName: sourceClass,
        targetClassName: targetClass,
        sectionMappings: mappings,
      },
      {
        onSuccess: () => {
          handleClose();
        },
      }
    );
  };

  const handleClose = () => {
    setSourceClass('');
    setTargetClass('');
    setSectionMappings({});
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <TrendingUp className="h-6 w-6" />
            {t('promoteClassTitle')}
          </DialogTitle>
          <DialogDescription>{t('promoteClassDescription')}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sourceClass">{t('sourceClass')}</Label>
              <Select value={sourceClass} onValueChange={setSourceClass} disabled={isPending}>
                <SelectTrigger id="sourceClass" className="h-12 text-base">
                  <SelectValue placeholder={t('selectSourceClass')} />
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
              <Label htmlFor="targetClass">{t('targetClass')}</Label>
              <Select value={targetClass} onValueChange={setTargetClass} disabled={!sourceClass || isPending}>
                <SelectTrigger id="targetClass" className="h-12 text-base">
                  <SelectValue placeholder={t('selectTargetClass')} />
                </SelectTrigger>
                <SelectContent>
                  {classes
                    ?.filter((c) => c.className !== sourceClass)
                    .map((classItem) => (
                      <SelectItem key={classItem.className} value={classItem.className}>
                        {classItem.className}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {sourceClass && studentCount > 0 && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {promoteStudentCountMessage}
              </AlertDescription>
            </Alert>
          )}

          {sourceClass && targetClass && sourceSections.length > 0 && (
            <div className="space-y-4">
              <div className="rounded-lg border bg-muted/50 p-4">
                <h3 className="mb-4 font-semibold">{t('sectionMapping')}</h3>
                <div className="space-y-3">
                  {sourceSections.map((sourceSection) => (
                    <div key={sourceSection} className="flex items-center gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 rounded-md border bg-background px-3 py-2">
                          <span className="font-medium">{sourceSection}</span>
                          <span className="text-xs text-muted-foreground">
                            ({sectionStudentCounts[sourceSection] || 0} {t('students').toLowerCase()})
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground" />
                      <div className="flex-1">
                        <Select
                          value={sectionMappings[sourceSection] || ''}
                          onValueChange={(value) => handleSectionMappingChange(sourceSection, value)}
                          disabled={isPending}
                        >
                          <SelectTrigger className="h-10">
                            <SelectValue placeholder={t('selectTargetSection')} />
                          </SelectTrigger>
                          <SelectContent>
                            {targetSections.map((targetSection) => (
                              <SelectItem key={targetSection} value={targetSection}>
                                {targetSection}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {!canPromote && targetClass && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{t('promoteMappingRequired')}</AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {sourceClass && studentCount === 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{t('promoteNoStudents')}</AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={handleClose} disabled={isPending} className="h-12">
            {t('cancel')}
          </Button>
          <Button onClick={handlePromote} disabled={!canPromote || isPending} className="h-12">
            {isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
            <TrendingUp className="mr-2 h-5 w-5" />
            {t('promoteStudents')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
