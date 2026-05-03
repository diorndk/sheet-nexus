import type { Result, SheetData, SheetRow } from './sheet';

export type DiffMode = 'smart' | 'row-by-row';

export type ChangeType = 'modified' | 'added' | 'removed';

export interface CellChange {
  columnName: string;
  oldValue: any;
  newValue: any;
}

export interface RowDiff {
  type: ChangeType;
  rowIndex: number;
  keyValue?: string | number; // for smart diff
  changes?: CellChange[]; // for modified rows
  row?: SheetRow; // original/new row data
}

export interface DiffResult {
  mode: DiffMode;
  keyColumn?: string; // used in smart diff
  diffs: RowDiff[];
  summary: {
    added: number;
    removed: number;
    modified: number;
    total: number;
  };
}

export interface DiffOptions {
  mode: DiffMode;
  keyColumn?: string;
  confirmKeyColumn?: boolean;
}

export type DiffAnalysisResult = Result<DiffResult>;

export interface ColumnMismatch {
  type: 'missing_in_new' | 'missing_in_old' | 'reordered';
  columns: string[];
}
