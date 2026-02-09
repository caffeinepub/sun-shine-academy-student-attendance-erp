import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useI18n } from '../../hooks/useI18n';
import { useAddOrUpdateClass } from '../../hooks/useQueries';
import { Plus, X, Loader2 } from 'lucide-react';
import type { ClassView } from '../../backend';

interface ClassEditorProps {
  classData: ClassView | null;
  onClose: () => void;
}

export default function ClassEditor({ classData, onClose }: ClassEditorProps) {
  const { t } = useI18n();
  const [className, setClassName] = useState('');
  const [sections, setSections] = useState<string[]>(['A', 'B']);
  const [newSection, setNewSection] = useState('');
  const { mutate: saveClass, isPending } = useAddOrUpdateClass();

  useEffect(() => {
    if (classData) {
      setClassName(classData.className);
      setSections(classData.sections.length > 0 ? classData.sections : ['A', 'B']);
    }
  }, [classData]);

  const handleAddSection = () => {
    if (newSection.trim() && !sections.includes(newSection.trim())) {
      setSections([...sections, newSection.trim()]);
      setNewSection('');
    }
  };

  const handleRemoveSection = (section: string) => {
    setSections(sections.filter((s) => s !== section));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!className.trim() || sections.length === 0) return;

    saveClass(
      { className: className.trim(), sections },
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
            {classData ? t('editClass') : t('addNewClass')}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="className">{t('className')}</Label>
            <Input
              id="className"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="e.g., Class 1, Class 2"
              required
              className="h-12 text-base"
            />
          </div>
          <div className="space-y-2">
            <Label>{t('sections')}</Label>
            <div className="flex flex-wrap gap-2 mb-3">
              {sections.map((section) => (
                <span
                  key={section}
                  className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary"
                >
                  {section}
                  <button
                    type="button"
                    onClick={() => handleRemoveSection(section)}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newSection}
                onChange={(e) => setNewSection(e.target.value)}
                placeholder="Add section (e.g., C, D)"
                className="h-12 text-base"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSection();
                  }
                }}
              />
              <Button type="button" onClick={handleAddSection} size="lg" variant="outline">
                <Plus className="h-5 w-5" />
              </Button>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose} className="h-12">
              {t('cancel')}
            </Button>
            <Button type="submit" disabled={isPending || !className.trim() || sections.length === 0} className="h-12">
              {isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
              {t('save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
