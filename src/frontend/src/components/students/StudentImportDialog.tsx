import { useState, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { useI18n } from '../../hooks/useI18n';
import { useListClasses, useAddOrUpdateStudent } from '../../hooks/useQueries';
import { parseCSV, normalizeHeaderName } from '../../utils/csvImport';
import { validateMobileNumber, normalizeMobileNumber } from '../../utils/validation';
import { Upload, FileText, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import type { Student } from '../../backend';
import { useQueryClient } from '@tanstack/react-query';

interface StudentImportDialogProps {
  open: boolean;
  onClose: () => void;
}

interface ParsedRow {
  studentName: string;
  rollNumber: number;
  parentMobile: string;
  isValid: boolean;
  error?: string;
}

export default function StudentImportDialog({ open, onClose }: StudentImportDialogProps) {
  const { t } = useI18n();
  const { data: classes } = useListClasses();
  const { mutateAsync: saveStudent } = useAddOrUpdateStudent();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [selectedSection, setSelectedSection] = useState<string>('');
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [detectedHeaders, setDetectedHeaders] = useState<string[]>([]);
  const [headerError, setHeaderError] = useState<string>('');
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState({ processed: 0, total: 0 });
  const [importComplete, setImportComplete] = useState(false);
  const [importSummary, setImportSummary] = useState({ imported: 0, skipped: 0, total: 0 });
  const [cancelImport, setCancelImport] = useState(false);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setHeaderError('');
    setParsedRows([]);
    setImportComplete(false);

    try {
      const content = await file.text();
      const { headers, rows, headerMapping } = parseCSV(content);

      setDetectedHeaders(headers);

      if (!headerMapping) {
        setHeaderError(t('importHeaderError'));
        return;
      }

      // Parse and validate rows
      const parsed: ParsedRow[] = rows
        .filter(row => row.some(cell => cell.trim())) // Skip empty rows
        .map((row) => {
          const studentName = row[headerMapping.nameIndex]?.trim() || '';
          const rollNumberStr = row[headerMapping.rollNumberIndex]?.trim() || '';
          const parentMobile = row[headerMapping.parentMobileIndex]?.trim() || '';

          const rollNumber = parseInt(rollNumberStr, 10);
          const isValidRollNumber = !isNaN(rollNumber) && rollNumber > 0;
          const isValidMobile = validateMobileNumber(parentMobile);
          const isValidName = studentName.length > 0;

          let error = '';
          if (!isValidName) error = t('importErrorMissingName');
          else if (!isValidRollNumber) error = t('importErrorInvalidRollNumber');
          else if (!isValidMobile) error = t('importErrorInvalidMobile');

          return {
            studentName,
            rollNumber,
            parentMobile: normalizeMobileNumber(parentMobile),
            isValid: isValidName && isValidRollNumber && isValidMobile,
            error,
          };
        });

      setParsedRows(parsed);
    } catch (error) {
      setHeaderError(t('importFileReadError'));
    }
  };

  const handleImport = async () => {
    if (!selectedClass || !selectedSection) {
      alert(t('importSelectClassSection'));
      return;
    }

    const validRows = parsedRows.filter((row) => row.isValid);
    if (validRows.length === 0) return;

    setIsImporting(true);
    setCancelImport(false);
    setImportProgress({ processed: 0, total: validRows.length });

    let imported = 0;
    let skipped = 0;

    for (let i = 0; i < validRows.length; i++) {
      if (cancelImport) break;

      const row = validRows[i];
      try {
        const student: Student = {
          studentName: row.studentName,
          rollNumber: BigInt(row.rollNumber),
          className: selectedClass,
          section: selectedSection,
          parentMobile: row.parentMobile,
        };

        await saveStudent(student);
        imported++;
      } catch (error) {
        skipped++;
      }

      setImportProgress({ processed: i + 1, total: validRows.length });
    }

    setImportSummary({ imported, skipped, total: validRows.length });
    setImportComplete(true);
    setIsImporting(false);

    // Invalidate queries to refresh student list
    queryClient.invalidateQueries({ queryKey: ['students'] });
  };

  const handleClose = () => {
    setSelectedFile(null);
    setSelectedClass('');
    setSelectedSection('');
    setParsedRows([]);
    setDetectedHeaders([]);
    setHeaderError('');
    setIsImporting(false);
    setImportProgress({ processed: 0, total: 0 });
    setImportComplete(false);
    setImportSummary({ imported: 0, skipped: 0, total: 0 });
    setCancelImport(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onClose();
  };

  const selectedClassData = classes?.find((c) => c.className === selectedClass);
  const validRowsCount = parsedRows.filter((row) => row.isValid).length;
  const invalidRowsCount = parsedRows.length - validRowsCount;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">{t('importStudents')}</DialogTitle>
          <DialogDescription>{t('importStudentsDescription')}</DialogDescription>
        </DialogHeader>

        {!importComplete ? (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="csvFile">{t('importSelectFile')}</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="csvFile"
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileSelect}
                  disabled={isImporting}
                  className="h-12 text-base"
                />
                {selectedFile && (
                  <FileText className="h-6 w-6 text-primary" />
                )}
              </div>
            </div>

            {detectedHeaders.length > 0 && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>{t('importDetectedColumns')}</strong> {detectedHeaders.join(', ')}
                </AlertDescription>
              </Alert>
            )}

            {headerError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{headerError}</AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="className">{t('class')}</Label>
                <Select value={selectedClass} onValueChange={(value) => { setSelectedClass(value); setSelectedSection(''); }} disabled={isImporting}>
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
              </div>

              <div className="space-y-2">
                <Label htmlFor="section">{t('section')}</Label>
                <Select value={selectedSection} onValueChange={setSelectedSection} disabled={!selectedClass || isImporting}>
                  <SelectTrigger id="section" className="h-12 text-base">
                    <SelectValue placeholder="Select section" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedClassData?.sections.map((sec) => (
                      <SelectItem key={sec} value={sec}>
                        {sec}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {parsedRows.length > 0 && (
              <div className="rounded-lg border bg-muted/50 p-4">
                <h3 className="mb-3 font-semibold">{t('importPreviewSummary')}</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>{t('importTotalRows')}:</span>
                    <span className="font-medium">{parsedRows.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-green-600 dark:text-green-400">{t('importValidRows')}:</span>
                    <span className="font-medium text-green-600 dark:text-green-400">{validRowsCount}</span>
                  </div>
                  {invalidRowsCount > 0 && (
                    <div className="flex justify-between">
                      <span className="text-destructive">{t('importInvalidRows')}:</span>
                      <span className="font-medium text-destructive">
                        {invalidRowsCount} ({t('importWillBeSkipped')})
                      </span>
                    </div>
                  )}
                  {selectedClass && selectedSection && (
                    <div className="mt-3 flex justify-between border-t pt-2">
                      <span>{t('importTargetClass')}:</span>
                      <span className="font-medium">{selectedClass} - {selectedSection}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {isImporting && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>{t('importInProgress')}</span>
                  <span className="font-medium">
                    {importProgress.processed} / {importProgress.total}
                  </span>
                </div>
                <Progress value={(importProgress.processed / importProgress.total) * 100} />
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4 py-6 text-center">
            <CheckCircle2 className="mx-auto h-16 w-16 text-green-600" />
            <h3 className="text-xl font-semibold">{t('importComplete')}</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>{t('importSuccessful')}:</span>
                <span className="font-medium text-green-600">{importSummary.imported}</span>
              </div>
              {importSummary.skipped > 0 && (
                <div className="flex justify-between">
                  <span>{t('importSkipped')}:</span>
                  <span className="font-medium text-destructive">{importSummary.skipped}</span>
                </div>
              )}
              <div className="flex justify-between border-t pt-2">
                <span>{t('importTotal')}:</span>
                <span className="font-medium">{importSummary.total}</span>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2">
          {!importComplete ? (
            <>
              <Button type="button" variant="outline" onClick={handleClose} disabled={isImporting} className="h-12">
                {t('importCancel')}
              </Button>
              <Button
                onClick={handleImport}
                disabled={!selectedFile || !selectedClass || !selectedSection || validRowsCount === 0 || isImporting}
                className="h-12"
              >
                {isImporting ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    {t('importInProgress')}
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-5 w-5" />
                    {t('importStart')}
                  </>
                )}
              </Button>
            </>
          ) : (
            <Button onClick={handleClose} className="h-12">
              {t('close')}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
