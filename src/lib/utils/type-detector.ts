import type { CellValue } from '@/types/sheet';

export function detectType(value: CellValue): 'string' | 'number' | 'boolean' | 'date' | 'null' {
  if (value === null || value === undefined || value === '') {
    return 'null';
  }

  if (typeof value === 'boolean') {
    return 'boolean';
  }

  if (typeof value === 'number') {
    return 'number';
  }

  if (typeof value === 'string') {
    // Check for boolean
    if (value.toLowerCase() === 'true' || value.toLowerCase() === 'false') {
      return 'boolean';
    }

    // Check for number
    if (!isNaN(Number(value)) && value.trim() !== '') {
      return 'number';
    }

    // Check for date (ISO format, common formats)
    if (
      /^\d{4}-\d{2}-\d{2}/.test(value) ||
      /^\d{2}\/\d{2}\/\d{4}/.test(value) ||
      /^\d{1,2}-\w{3}-\d{4}/.test(value)
    ) {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        return 'date';
      }
    }

    return 'string';
  }

  return 'string';
}

export function normalizeValue(value: CellValue): CellValue {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') {
      return null;
    }
    return trimmed;
  }

  return value;
}

export function formatValueForDisplay(value: CellValue, type: string): string {
  if (value === null || value === undefined) {
    return 'NULL';
  }

  if (type === 'date' && typeof value === 'string') {
    return new Date(value).toLocaleDateString();
  }

  return String(value);
}

export function escapeForSql(value: CellValue, dialect: 'mysql' | 'postgresql' | 'oracle' | 'mssql' = 'mysql'): string {
  if (value === null || value === undefined) {
    return 'NULL';
  }

  if (typeof value === 'number') {
    return String(value);
  }

  if (typeof value === 'boolean') {
    return dialect === 'mysql' ? (value ? '1' : '0') : (value ? 'true' : 'false');
  }

  if (typeof value === 'string') {
    // Escape single quotes
    const escaped = value.replace(/'/g, "''");
    return `'${escaped}'`;
  }

  return 'NULL';
}

export function escapeForJson(value: CellValue): any {
  if (value === null || value === undefined) {
    return null;
  }

  return value;
}
