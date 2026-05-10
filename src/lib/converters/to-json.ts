import type { SheetData, Result } from '@/types/sheet';
import { escapeForJson } from '@/lib/utils/type-detector';

export interface JsonConversionOptions {
  includeEmptyValues?: boolean;
  pretty?: boolean;
}

export interface JsonConversionResult {
  data: any;
  format: 'json' | 'jsonl';
  rowCount: number;
  estimatedSize: number;
}

export function toJson(
  data: SheetData,
  headers: string[],
  options: JsonConversionOptions = {}
): Result<{ data: string; preview: any; rowCount: number }> {
  try {
    const { includeEmptyValues = false, pretty = true } = options;

    if (data.length === 0 || headers.length === 0) {
      return { success: false, error: 'Data is empty' };
    }

    // Convert to JSON array
    const jsonArray = data.map((row) => {
      const jsonRow: Record<string, any> = {};

      headers.forEach((header) => {
        const value = row[header];
        if (includeEmptyValues || value !== null) {
          jsonRow[header] = escapeForJson(value);
        }
      });

      return jsonRow;
    });

    const jsonString = pretty ? JSON.stringify(jsonArray, null, 2) : JSON.stringify(jsonArray);

    // Create preview (first 3 rows)
    const preview = jsonArray.slice(0, 3);

    return {
      success: true,
      data: {
        data: jsonString,
        preview,
        rowCount: jsonArray.length,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: `Failed to convert to JSON: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

export function toJsonLines(
  data: SheetData,
  headers: string[],
  options: JsonConversionOptions = {}
): Result<{ data: string; preview: any[]; rowCount: number }> {
  try {
    const { includeEmptyValues = false } = options;

    if (data.length === 0 || headers.length === 0) {
      return { success: false, error: 'Data is empty' };
    }

    const jsonLines = data
      .map((row) => {
        const jsonRow: Record<string, any> = {};

        headers.forEach((header) => {
          const value = row[header];
          if (includeEmptyValues || value !== null) {
            jsonRow[header] = escapeForJson(value);
          }
        });

        return JSON.stringify(jsonRow);
      })
      .join('\n');

    // Create preview
    const lines = jsonLines.split('\n').slice(0, 3);
    const preview = lines.map((line) => JSON.parse(line));

    return {
      success: true,
      data: {
        data: jsonLines,
        preview,
        rowCount: data.length,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: `Failed to convert to JSONL: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

export function toCsv(
  data: SheetData,
  headers: string[]
): Result<{ data: string; rowCount: number }> {
  try {
    if (data.length === 0 || headers.length === 0) {
      return { success: false, error: 'Data is empty' };
    }

    // Escape CSV values
    const escapeCsvValue = (value: any) => {
      if (value === null || value === undefined) {
        return '';
      }
      const stringValue = String(value);
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`;
      }
      return stringValue;
    };

    // Add header row
    const csvLines = [headers.map((h) => escapeCsvValue(h)).join(',')];

    // Add data rows
    data.forEach((row) => {
      const csvRow = headers.map((header) => escapeCsvValue(row[header])).join(',');
      csvLines.push(csvRow);
    });

    const csvString = csvLines.join('\n');

    return {
      success: true,
      data: {
        data: csvString,
        rowCount: data.length,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: `Failed to convert to CSV: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}
export interface ApiMockOptions {
  resourceName?: string;       // e.g. "users" → { "users": [...] }
  withPagination?: boolean;    // adds total, page, pageSize
  pageSize?: number;
  pretty?: boolean;
  includeEmptyValues?: boolean;
}

export function toApiMock(
  data: SheetData,
  headers: string[],
  options: ApiMockOptions = {}
): Result<{ data: string; rowCount: number }> {
  try {
    const {
      resourceName = 'data',
      withPagination = false,
      pageSize = 10,
      pretty = true,
      includeEmptyValues = false,
    } = options;

    if (data.length === 0 || headers.length === 0) {
      return { success: false, error: 'Data is empty' };
    }

    const rows = data.map((row) => {
      const obj: Record<string, any> = {};
      headers.forEach((h) => {
        const v = row[h];
        if (includeEmptyValues || (v !== null && v !== undefined && v !== '')) {
          obj[h] = escapeForJson(v);
        }
      });
      return obj;
    });

    const payload: Record<string, any> = {
      [resourceName]: rows,
    };

    if (withPagination) {
      payload.total = rows.length;
      payload.page = 1;
      payload.pageSize = pageSize;
      payload.totalPages = Math.ceil(rows.length / pageSize);
    }

    const jsonString = pretty
      ? JSON.stringify(payload, null, 2)
      : JSON.stringify(payload);

    return { success: true, data: { data: jsonString, rowCount: rows.length } };
  } catch (err) {
    return {
      success: false,
      error: `Failed to generate API mock: ${err instanceof Error ? err.message : 'Unknown error'}`,
    };
  }
}
