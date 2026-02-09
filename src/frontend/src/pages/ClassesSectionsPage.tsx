import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useI18n } from '../hooks/useI18n';
import { useListClasses } from '../hooks/useQueries';
import { Plus, Loader2 } from 'lucide-react';
import ClassEditor from '../components/classes/ClassEditor';
import type { ClassView } from '../backend';

export default function ClassesSectionsPage() {
  const { t } = useI18n();
  const { data: classes, isLoading } = useListClasses();
  const [editingClass, setEditingClass] = useState<ClassView | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('classes')}</h1>
          <p className="text-muted-foreground">Manage classes and sections</p>
        </div>
        <Button onClick={() => setIsCreating(true)} size="lg">
          <Plus className="mr-2 h-5 w-5" />
          {t('addNewClass')}
        </Button>
      </div>

      {classes && classes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="mb-2 text-lg font-medium text-muted-foreground">{t('noClasses')}</p>
            <p className="mb-6 text-sm text-muted-foreground">{t('createFirstClass')}</p>
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="mr-2 h-4 w-4" />
              {t('addNewClass')}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {classes?.map((classItem) => (
            <Card key={classItem.className} className="group cursor-pointer transition-all hover:shadow-lg" onClick={() => setEditingClass(classItem)}>
              <CardHeader>
                <CardTitle className="text-xl">{classItem.className}</CardTitle>
                <CardDescription>
                  {classItem.sections.length} {classItem.sections.length === 1 ? 'section' : 'sections'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {classItem.sections.map((section) => (
                    <span
                      key={section}
                      className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary"
                    >
                      {section}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {(isCreating || editingClass) && (
        <ClassEditor
          classData={editingClass}
          onClose={() => {
            setIsCreating(false);
            setEditingClass(null);
          }}
        />
      )}
    </div>
  );
}
