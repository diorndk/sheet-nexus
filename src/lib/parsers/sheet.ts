import * as XLSX from 'xlsx';
import type { Result, ParsedSheet, SheetMetadata, SheetData } from '@/types/sheet';

export function parseExcelFile(file: File): Promise<Result<ParsedSheet>> {
  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) {
          resolve({ success: false, error: 'Failed to read file' });
          return;
        }

        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheet];

        if (!worksheet) {
          resolve({ success: false, error: 'No worksheet found' });
          return;
        }

        const jsonData = XLSX.utils.sheet_to_json(worksheet, {
          defval: null,
          blankrows: false,
        }) as SheetData;

        const headers = XLSX.utils.sheet_to_json(worksheet, { header: 1 })[0] as string[];

        const metadata: SheetMetadata = {
          headers: headers || [],
          rowCount: jsonData.length,
          columnCount: headers?.length || 0,
        };

        resolve({
          success: true,
          data: {
            data: jsonData,
            metadata,
          },
        });
      } catch (error) {
        resolve({
          success: false,
          error: `Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`,
        });
      }
    };

    reader.onerror = () => {
      resolve({ success: false, error: 'Failed to read file' });
    };

    reader.readAsArrayBuffer(file);
  });
}

export function parseCsvString(csvContent: string): Result<ParsedSheet> {
  try {
    const workbook = XLSX.read(csvContent, { type: 'string' });
    const firstSheet = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheet];

    if (!worksheet) {
      return { success: false, error: 'No data found in CSV' };
    }

    const jsonData = XLSX.utils.sheet_to_json(worksheet, {
      defval: null,
      blankrows: false,
    }) as SheetData;

    const headers = XLSX.utils.sheet_to_json(worksheet, { header: 1 })[0] as string[];

    const metadata: SheetMetadata = {
      headers: headers || [],
      rowCount: jsonData.length,
      columnCount: headers?.length || 0,
    };

    return {
      success: true,
      data: {
        data: jsonData,
        metadata,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: `Failed to parse CSV: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}
