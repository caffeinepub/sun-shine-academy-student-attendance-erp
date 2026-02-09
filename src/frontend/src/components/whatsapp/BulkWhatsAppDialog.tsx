import { useState, useMemo } from 'react';
import { useI18n } from '../../hooks/useI18n';
import { useListBulkMessageTemplates } from '../../hooks/useQueries';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageSquare, Users, AlertCircle, Info, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { isValidMobileForWhatsApp } from '../../utils/validation';
import { buildBulkWhatsAppUrl } from '../../utils/whatsapp';
import { substituteTemplatePlaceholders } from '../../utils/whatsappTemplates';
import type { StudentView, AttendanceRecord, WhatsAppBulkMessageTemplate } from '../../backend';
import BulkWhatsAppTemplateManager from './BulkWhatsAppTemplateManager';

interface BulkWhatsAppDialogProps {
  open: boolean;
  onClose: () => void;
  students: StudentView[];
  attendanceRecords?: AttendanceRecord[];
  date?: Date;
}

export default function BulkWhatsAppDialog({
  open,
  onClose,
  students,
  attendanceRecords,
  date,
}: BulkWhatsAppDialogProps) {
  const { t, language } = useI18n();
  const { data: templates } = useListBulkMessageTemplates();
  
  const [mode, setMode] = useState<'common' | 'sequential'>('common');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [showTemplateManager, setShowTemplateManager] = useState(false);
  const [sequenceIndex, setSequenceIndex] = useState(0);

  // Filter students with valid mobile numbers
  const { validStudents, invalidStudents } = useMemo(() => {
    const valid: StudentView[] = [];
    const invalid: StudentView[] = [];
    
    students.forEach((student) => {
      if (isValidMobileForWhatsApp(student.parentMobile)) {
        valid.push(student);
      } else {
        invalid.push(student);
      }
    });
    
    return { validStudents: valid, invalidStudents: invalid };
  }, [students]);

  const selectedTemplate = useMemo(() => {
    if (!selectedTemplateId || !templates) return null;
    return templates.find((t) => t.id.toString() === selectedTemplateId) || null;
  }, [selectedTemplateId, templates]);

  // Auto-select first template if available
  useMemo(() => {
    if (templates && templates.length > 0 && !selectedTemplateId) {
      setSelectedTemplateId(templates[0].id.toString());
    }
  }, [templates, selectedTemplateId]);

  const handleSendCommon = () => {
    if (!selectedTemplate) return;
    
    validStudents.forEach((student) => {
      const message = selectedTemplate.commonMessage;
      const url = buildBulkWhatsAppUrl(student.parentMobile, message);
      window.open(url, '_blank');
    });
  };

  const handleStartSequence = () => {
    setSequenceIndex(0);
    if (validStudents.length > 0) {
      openWhatsAppForStudent(0);
    }
  };

  const openWhatsAppForStudent = (index: number) => {
    if (!selectedTemplate || index >= validStudents.length) return;
    
    const student = validStudents[index];
    const attendanceRecord = attendanceRecords?.find(
      (r) => r.studentRollNumber === student.rollNumber
    );
    
    const message = substituteTemplatePlaceholders(
      selectedTemplate.studentMessageTemplate,
      {
        student,
        date,
        status: attendanceRecord ? (attendanceRecord.present ? 'present' : 'absent') : undefined,
      }
    );
    
    const url = buildBulkWhatsAppUrl(student.parentMobile, message);
    window.open(url, '_blank');
  };

  const handleNext = () => {
    const nextIndex = sequenceIndex + 1;
    if (nextIndex < validStudents.length) {
      setSequenceIndex(nextIndex);
      openWhatsAppForStudent(nextIndex);
    }
  };

  const handlePrevious = () => {
    const prevIndex = sequenceIndex - 1;
    if (prevIndex >= 0) {
      setSequenceIndex(prevIndex);
      openWhatsAppForStudent(prevIndex);
    }
  };

  const handleComplete = () => {
    setSequenceIndex(0);
    onClose();
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t('bulkWhatsAppTitle')}</DialogTitle>
            <DialogDescription>
              {t('studentsSelected')}: {students.length} | {t('validNumbers')}: {validStudents.length} | {t('invalidNumbers')}: {invalidStudents.length}
            </DialogDescription>
          </DialogHeader>

          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              <strong>{t('dataPersistenceNote')}:</strong> {t('dataPersistenceDesc')}
            </AlertDescription>
          </Alert>

          {invalidStudents.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>{t('skippedStudents')} ({invalidStudents.length}):</strong>
                <div className="mt-2 max-h-32 overflow-y-auto text-sm">
                  {invalidStudents.map((s) => (
                    <div key={s.rollNumber.toString()}>
                      • {s.studentName} (Roll: {s.rollNumber.toString()}) - {t('missingMobile')}
                    </div>
                  ))}
                </div>
              </AlertDescription>
            </Alert>
          )}

          <Tabs value={mode} onValueChange={(v) => setMode(v as 'common' | 'sequential')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="common">
                <MessageSquare className="mr-2 h-4 w-4" />
                {t('commonMessage')}
              </TabsTrigger>
              <TabsTrigger value="sequential">
                <Users className="mr-2 h-4 w-4" />
                {t('sequentialMessage')}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="common" className="space-y-4">
              <Card>
                <CardContent className="pt-6 space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">{t('selectTemplate')}</label>
                    <div className="flex gap-2">
                      <Select value={selectedTemplateId} onValueChange={setSelectedTemplateId}>
                        <SelectTrigger>
                          <SelectValue placeholder={t('selectTemplate')} />
                        </SelectTrigger>
                        <SelectContent>
                          {templates && templates.length > 0 ? (
                            templates.map((template) => (
                              <SelectItem key={template.id.toString()} value={template.id.toString()}>
                                {template.name}
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem value="none" disabled>
                              {t('noTemplatesAvailable')}
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                      <Button variant="outline" onClick={() => setShowTemplateManager(true)}>
                        {t('manageTemplates')}
                      </Button>
                    </div>
                  </div>

                  {selectedTemplate && (
                    <Alert>
                      <Info className="h-4 w-4" />
                      <AlertDescription>
                        <strong>{t('commonMessageTemplate')}:</strong>
                        <p className="mt-2 text-sm">{selectedTemplate.commonMessage}</p>
                      </AlertDescription>
                    </Alert>
                  )}

                  <p className="text-sm text-muted-foreground">
                    {t('commonMessageDesc')}
                  </p>

                  <Button
                    onClick={handleSendCommon}
                    disabled={validStudents.length === 0 || !selectedTemplate}
                    className="w-full"
                    size="lg"
                  >
                    <MessageSquare className="mr-2 h-5 w-5" />
                    {t('sendMessages')} ({validStudents.length})
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="sequential" className="space-y-4">
              <Card>
                <CardContent className="pt-6 space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">{t('selectTemplate')}</label>
                    <div className="flex gap-2">
                      <Select value={selectedTemplateId} onValueChange={setSelectedTemplateId}>
                        <SelectTrigger>
                          <SelectValue placeholder={t('selectTemplate')} />
                        </SelectTrigger>
                        <SelectContent>
                          {templates && templates.length > 0 ? (
                            templates.map((template) => (
                              <SelectItem key={template.id.toString()} value={template.id.toString()}>
                                {template.name}
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem value="none" disabled>
                              {t('noTemplatesAvailable')}
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                      <Button variant="outline" onClick={() => setShowTemplateManager(true)}>
                        {t('manageTemplates')}
                      </Button>
                    </div>
                  </div>

                  {selectedTemplate && (
                    <Alert>
                      <Info className="h-4 w-4" />
                      <AlertDescription>
                        <strong>{t('studentMessageTemplate')}:</strong>
                        <p className="mt-2 text-sm">{selectedTemplate.studentMessageTemplate}</p>
                      </AlertDescription>
                    </Alert>
                  )}

                  <p className="text-sm text-muted-foreground">
                    {t('sequentialMessageDesc')}
                  </p>

                  {sequenceIndex === 0 ? (
                    <Button
                      onClick={handleStartSequence}
                      disabled={validStudents.length === 0 || !selectedTemplate}
                      className="w-full"
                      size="lg"
                    >
                      <Users className="mr-2 h-5 w-5" />
                      {t('startSequence')} ({validStudents.length})
                    </Button>
                  ) : (
                    <div className="space-y-4">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground mb-2">{t('sequenceProgress')}</p>
                        <p className="text-2xl font-bold">
                          {sequenceIndex + 1} / {validStudents.length}
                        </p>
                        <p className="text-sm mt-2">
                          {validStudents[sequenceIndex]?.studentName} (Roll: {validStudents[sequenceIndex]?.rollNumber.toString()})
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={handlePrevious}
                          disabled={sequenceIndex === 0}
                          className="flex-1"
                        >
                          <ChevronLeft className="mr-2 h-4 w-4" />
                          {t('previousStudent')}
                        </Button>
                        {sequenceIndex < validStudents.length - 1 ? (
                          <Button onClick={handleNext} className="flex-1">
                            {t('nextStudent')}
                            <ChevronRight className="ml-2 h-4 w-4" />
                          </Button>
                        ) : (
                          <Button onClick={handleComplete} className="flex-1">
                            <Check className="mr-2 h-4 w-4" />
                            {t('completeSequence')}
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      <BulkWhatsAppTemplateManager
        open={showTemplateManager}
        onClose={() => setShowTemplateManager(false)}
        onSelectTemplate={(template) => {
          setSelectedTemplateId(template.id.toString());
          setShowTemplateManager(false);
        }}
      />
    </>
  );
}
