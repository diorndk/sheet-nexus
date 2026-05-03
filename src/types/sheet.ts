// Shared types for Result pattern
export type Result<T> = 
  | { success: true; data: T }
  | { success: false; error: string };

// Sheet data types
export type CellValue = string | number | boolean | null | undefined;
export type SheetRow = Record<string, CellValue>;
export type SheetData = SheetRow[];

export interface SheetMetadata {
  headers: string[];
  rowCount: number;
  columnCount: number;
}

export interface ParsedSheet {
  data: SheetData;
  metadata: SheetMetadata;
}

export interface ColumnInfo {
  name: string;
  originalName: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'mixed';
  nullCount: number;
}

export interface SheetAnalysis {
  columns: ColumnInfo[];
  totalRows: number;
  issues: ValidationIssue[];
}

export interface ValidationIssue {
  type: 'duplicate_header' | 'empty_header' | 'special_chars' | 'empty_column';
  column?: string;
  message: string;
  severity: 'warning' | 'error';
}
