/**
 * Lightweight CSV parser for student import with header detection and validation
 */

export interface CSVParseResult {
  headers: string[];
  rows: string[][];
  headerMapping: {
    nameIndex: number;
    rollNumberIndex: number;
    parentMobileIndex: number;
  } | null;
}

/**
 * Parse CSV content into headers and rows
 */
export function parseCSV(content: string): CSVParseResult {
  const lines = content.split(/\r?\n/).filter(line => line.trim());
  
  if (lines.length === 0) {
    return { headers: [], rows: [], headerMapping: null };
  }

  const headers = parseCSVLine(lines[0]);
  const rows = lines.slice(1).map(line => parseCSVLine(line));

  const headerMapping = detectHeaderMapping(headers);

  return { headers, rows, headerMapping };
}

/**
 * Parse a single CSV line, handling quoted fields
 */
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current.trim());
  return result;
}

/**
 * Detect required column indices from headers (case-insensitive)
 */
function detectHeaderMapping(headers: string[]): {
  nameIndex: number;
  rollNumberIndex: number;
  parentMobileIndex: number;
} | null {
  const normalizedHeaders = headers.map(h => h.toLowerCase().trim());

  const nameIndex = normalizedHeaders.findIndex(h => 
    h.includes('name') || h === 'student' || h === 'student name'
  );
  
  const rollNumberIndex = normalizedHeaders.findIndex(h => 
    h.includes('roll') || h === 'roll number' || h === 'rollnumber'
  );
  
  const parentMobileIndex = normalizedHeaders.findIndex(h => 
    h.includes('mobile') || h.includes('phone') || h === 'parent mobile' || h === 'parentmobile'
  );

  if (nameIndex === -1 || rollNumberIndex === -1 || parentMobileIndex === -1) {
    return null;
  }

  return { nameIndex, rollNumberIndex, parentMobileIndex };
}

/**
 * Normalize header name for display
 */
export function normalizeHeaderName(header: string): string {
  return header.trim().replace(/[_-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}
