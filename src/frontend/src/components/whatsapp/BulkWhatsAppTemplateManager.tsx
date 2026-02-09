import { useState } from 'react';
import { useI18n } from '../../hooks/useI18n';
import {
  useListBulkMessageTemplates,
  useCreateBulkMessageTemplate,
  useUpdateBulkMessageTemplate,
  useDeleteBulkMessageTemplate,
} from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Edit, Trash2, Info } from 'lucide-react';
import { getDefaultCommonMessageTemplate, getDefaultStudentMessageTemplate, substituteTemplatePlaceholders } from '../../utils/whatsappTemplates';
import type { WhatsAppBulkMessageTemplate } from '../../backend';

interface BulkWhatsAppTemplateManagerProps {
  open: boolean;
  onClose: () => void;
  onSelectTemplate?: (template: WhatsAppBulkMessageTemplate) => void;
}

export default function BulkWhatsAppTemplateManager({
  open,
  onClose,
  onSelectTemplate,
}: BulkWhatsAppTemplateManagerProps) {
  const { t, language } = useI18n();
  const { data: templates, isLoading } = useListBulkMessageTemplates();
  const createMutation = useCreateBulkMessageTemplate();
  const updateMutation = useUpdateBulkMessageTemplate();
  const deleteMutation = useDeleteBulkMessageTemplate();

  const [editingTemplate, setEditingTemplate] = useState<WhatsAppBulkMessageTemplate | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deletingTemplate, setDeletingTemplate] = useState<WhatsAppBulkMessageTemplate | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    commonMessage: '',
    studentMessageTemplate: '',
  });

  const handleCreate = () => {
    setIsCreating(true);
    setFormData({
      name: language === 'hi' ? 'नया टेम्पलेट' : 'New Template',
      commonMessage: getDefaultCommonMessageTemplate(language),
      studentMessageTemplate: getDefaultStudentMessageTemplate(language),
    });
  };

  const handleEdit = (template: WhatsAppBulkMessageTemplate) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      commonMessage: template.commonMessage,
      studentMessageTemplate: template.studentMessageTemplate,
    });
  };

  const handleSave = async () => {
    if (!formData.name.trim()) return;

    if (editingTemplate) {
      await updateMutation.mutateAsync({
        id: editingTemplate.id,
        ...formData,
      });
    } else {
      await createMutation.mutateAsync(formData);
    }

    setIsCreating(false);
    setEditingTemplate(null);
    setFormData({ name: '', commonMessage: '', studentMessageTemplate: '' });
  };

  const handleDelete = async () => {
    if (!deletingTemplate) return;
    await deleteMutation.mutateAsync(deletingTemplate.id);
    setDeletingTemplate(null);
  };

  const handleSelect = (template: WhatsAppBulkMessageTemplate) => {
    if (onSelectTemplate) {
      onSelectTemplate(template);
      onClose();
    }
  };

  const samplePreview = formData.studentMessageTemplate
    ? substituteTemplatePlaceholders(formData.studentMessageTemplate, {
        student: {
          studentName: 'Rahul Kumar',
          rollNumber: BigInt(15),
          className: 'Class 5',
          section: 'A',
          parentMobile: '9876543210',
        },
        date: new Date(),
        status: 'present',
      })
    : '';

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t('templateManager')}</DialogTitle>
            <DialogDescription>
              {t('createTemplateFirst')}
            </DialogDescription>
          </DialogHeader>

          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              <strong>{t('templatePlaceholders')}:</strong> {t('templatePlaceholdersDesc')}
              <div className="mt-2 space-y-1 text-sm">
                <div>• {t('placeholderStudentName')}</div>
                <div>• {t('placeholderRollNumber')}</div>
                <div>• {t('placeholderClassName')}</div>
                <div>• {t('placeholderSection')}</div>
                <div>• {t('placeholderDate')}</div>
                <div>• {t('placeholderStatus')}</div>
              </div>
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">{t('noTemplates') ? (templates?.length === 0 ? t('noTemplates') : `${templates?.length || 0} ${t('total')}`) : ''}</h3>
              <Button onClick={handleCreate}>
                <Plus className="mr-2 h-4 w-4" />
                {t('createTemplate')}
              </Button>
            </div>

            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">{t('loading')}</div>
            ) : templates && templates.length > 0 ? (
              <div className="grid gap-4">
                {templates.map((template) => (
                  <Card key={template.id.toString()} className="cursor-pointer hover:border-primary transition-colors" onClick={() => onSelectTemplate && handleSelect(template)}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-base">{template.name}</CardTitle>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEdit(template);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeletingTemplate(template);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <div>
                        <strong>{t('commonMessageTemplate')}:</strong>
                        <p className="text-muted-foreground mt-1 line-clamp-2">{template.commonMessage}</p>
                      </div>
                      <div>
                        <strong>{t('studentMessageTemplate')}:</strong>
                        <p className="text-muted-foreground mt-1 line-clamp-2">{template.studentMessageTemplate}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                {t('noTemplates')}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              {t('close')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create/Edit Dialog */}
      <Dialog open={isCreating || !!editingTemplate} onOpenChange={() => {
        setIsCreating(false);
        setEditingTemplate(null);
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingTemplate ? t('editTemplate') : t('createTemplate')}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="templateName">{t('templateName')}</Label>
              <Input
                id="templateName"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder={t('templateName')}
              />
            </div>

            <div>
              <Label htmlFor="commonMessage">{t('commonMessageTemplate')}</Label>
              <Textarea
                id="commonMessage"
                value={formData.commonMessage}
                onChange={(e) => setFormData({ ...formData, commonMessage: e.target.value })}
                placeholder={t('commonMessageDesc')}
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="studentMessage">{t('studentMessageTemplate')}</Label>
              <Textarea
                id="studentMessage"
                value={formData.studentMessageTemplate}
                onChange={(e) => setFormData({ ...formData, studentMessageTemplate: e.target.value })}
                placeholder={t('sequentialMessageDesc')}
                rows={4}
              />
            </div>

            {samplePreview && (
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>{t('templatePreview')}:</strong>
                  <p className="mt-2 text-sm">{samplePreview}</p>
                </AlertDescription>
              </Alert>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsCreating(false);
              setEditingTemplate(null);
            }}>
              {t('cancel')}
            </Button>
            <Button onClick={handleSave} disabled={!formData.name.trim()}>
              {t('save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingTemplate} onOpenChange={() => setDeletingTemplate(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('deleteTemplate')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('deleteTemplateConfirm')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>
              {t('delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
