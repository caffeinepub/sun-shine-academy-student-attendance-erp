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
      console.error('CSV parse error:', error);
    }
  };

  const handleImport = async () => {
    if (!selectedClass || !selectedSection) {
      return;
    }

    const validRows = parsedRows.filter(row => row.isValid);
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
        console.error('Failed to import student:', row, error);
        skipped++;
      }

      setImportProgress({ processed: i + 1, total: validRows.length });
    }

    setIsImporting(false);
    setImportComplete(true);
    setImportSummary({
      imported,
      skipped,
      total: validRows.length,
    });

    // Invalidate students query to refresh the list
    queryClient.invalidateQueries({ queryKey: ['students'] });
  };

  const handleClose = () => {
    if (isImporting) {
      setCancelImport(true);
    }
    setSelectedFile(null);
    setSelectedClass('');
    setSelectedSection('');
    setParsedRows([]);
    setDetectedHeaders([]);
    setHeaderError('');
    setImportComplete(false);
    setImportSummary({ imported: 0, skipped: 0, total: 0 });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onClose();
  };

  const validRowCount = parsedRows.filter(row => row.isValid).length;
  const invalidRowCount = parsedRows.length - validRowCount;
  const canStartImport = selectedFile && selectedClass && selectedSection && validRowCount > 0 && !isImporting;

  const selectedClassData = classes?.find(c => c.className === selectedClass);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{t('importStudents')}</DialogTitle>
          <DialogDescription>{t('importStudentsDescription')}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* File Upload */}
          <div className="space-y-2">
            <Label htmlFor="csv-file">{t('importSelectFile')}</Label>
            <div className="flex items-center gap-3">
              <Input
                id="csv-file"
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                className="flex-1"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4" />
              </Button>
            </div>
            {selectedFile && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <FileText className="h-4 w-4" />
                <span>{selectedFile.name}</span>
              </div>
            )}
          </div>

          {/* Header Error */}
          {headerError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{headerError}</AlertDescription>
            </Alert>
          )}

          {/* Detected Headers */}
          {detectedHeaders.length > 0 && !headerError && (
            <Alert>
              <FileText className="h-4 w-4" />
              <AlertDescription>
                <div className="font-medium mb-1">{t('importDetectedColumns')}</div>
                <div className="text-sm">{detectedHeaders.map(normalizeHeaderName).join(', ')}</div>
              </AlertDescription>
            </Alert>
          )}

          {/* Class and Section Selection */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="import-class">{t('selectClass')} *</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger id="import-class">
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
              <Label htmlFor="import-section">{t('selectSection')} *</Label>
              <Select
                value={selectedSection}
                onValueChange={setSelectedSection}
                disabled={!selectedClass}
              >
                <SelectTrigger id="import-section">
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
          </div>

          {/* Validation Message */}
          {parsedRows.length > 0 && !selectedClass && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{t('importSelectClassSection')}</AlertDescription>
            </Alert>
          )}

          {/* Preview Summary */}
          {parsedRows.length > 0 && selectedClass && selectedSection && (
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-1">
                  <div className="font-medium">{t('importPreviewSummary')}</div>
                  <div className="text-sm">
                    {t('importTotalRows')}: {parsedRows.length}
                  </div>
                  <div className="text-sm text-green-600 dark:text-green-400">
                    {t('importValidRows')}: {validRowCount}
                  </div>
                  {invalidRowCount > 0 && (
                    <div className="text-sm text-amber-600 dark:text-amber-400">
                      {t('importInvalidRows')}: {invalidRowCount} ({t('importWillBeSkipped')})
                    </div>
                  )}
                  <div className="text-sm">
                    {t('importTargetClass')}: {selectedClass} - {selectedSection}
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Import Progress */}
          {isImporting && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>{t('importInProgress')}</span>
                <span>
                  {importProgress.processed} / {importProgress.total}
                </span>
              </div>
              <Progress value={(importProgress.processed / importProgress.total) * 100} />
            </div>
          )}

          {/* Import Complete Summary */}
          {importComplete && (
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-1">
                  <div className="font-medium">{t('importComplete')}</div>
                  <div className="text-sm">
                    {t('importSuccessful')}: {importSummary.imported}
                  </div>
                  {importSummary.skipped > 0 && (
                    <div className="text-sm text-amber-600 dark:text-amber-400">
                      {t('importSkipped')}: {importSummary.skipped}
                    </div>
                  )}
                  <div className="text-sm">
                    {t('importTotal')}: {importSummary.total}
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isImporting}>
            {isImporting ? t('importCancel') : t('close')}
          </Button>
          <Button
            onClick={handleImport}
            disabled={!canStartImport}
          >
            {isImporting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t('importInProgress')}
              </>
            ) : (
              t('importStart')
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
