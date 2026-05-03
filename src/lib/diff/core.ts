import type { SheetData, Result } from '@/types/sheet';
import type { DiffResult, RowDiff, ChangeType, ColumnMismatch, CellChange } from '@/types/diff';

export function smartDiff(
  oldData: SheetData,
  newData: SheetData,
  oldHeaders: string[],
  newHeaders: string[],
  keyColumn: string
): Result<DiffResult> {
  try {
    if (!keyColumn) {
      return { success: false, error: 'Key column is required for smart diff' };
    }

    if (oldHeaders.indexOf(keyColumn) === -1 || newHeaders.indexOf(keyColumn) === -1) {
      return { success: false, error: `Key column "${keyColumn}" not found in data` };
    }

    const diffs: RowDiff[] = [];
    const oldMap = new Map<string, (typeof oldData)[0]>();
    const newMap = new Map<string, (typeof newData)[0]>();

    // Build maps
    oldData.forEach((row) => {
      const key = row[keyColumn];
      if (key !== null && key !== undefined) {
        oldMap.set(String(key), row);
      }
    });

    newData.forEach((row) => {
      const key = row[keyColumn];
      if (key !== null && key !== undefined) {
        newMap.set(String(key), row);
      }
    });

    // Find added and modified rows
    let rowIndex = 0;
    newMap.forEach((newRow, key) => {
      const oldRow = oldMap.get(key);

      if (!oldRow) {
        diffs.push({
          type: 'added',
          rowIndex,
          keyValue: key,
          row: newRow,
        });
      } else {
        // Check for modifications
        const changes: CellChange[] = [];
        newHeaders.forEach((header) => {
          const oldValue = oldRow[header];
          const newValue = newRow[header];
          if (oldValue !== newValue) {
            changes.push({
              columnName: header,
              oldValue,
              newValue,
            });
          }
        });

        if (changes.length > 0) {
          diffs.push({
            type: 'modified',
            rowIndex,
            keyValue: key,
            changes,
          });
        }
      }
      rowIndex++;
    });

    // Find removed rows
    oldMap.forEach((oldRow, key) => {
      if (!newMap.has(key)) {
        diffs.push({
          type: 'removed',
          rowIndex: -1, // Not in new data
          keyValue: key,
          row: oldRow,
        });
      }
    });

    const result: DiffResult = {
      mode: 'smart',
      keyColumn,
      diffs,
      summary: {
        added: diffs.filter((d) => d.type === 'added').length,
        removed: diffs.filter((d) => d.type === 'removed').length,
        modified: diffs.filter((d) => d.type === 'modified').length,
        total: diffs.length,
      },
    };

    return { success: true, data: result };
  } catch (error) {
    return {
      success: false,
      error: `Smart diff failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

export function rowByRowDiff(
  oldData: SheetData,
  newData: SheetData,
  oldHeaders: string[],
  newHeaders: string[]
): Result<DiffResult> {
  try {
    const diffs: RowDiff[] = [];

    const maxRows = Math.max(oldData.length, newData.length);

    for (let i = 0; i < maxRows; i++) {
      const oldRow = oldData[i];
      const newRow = newData[i];

      if (!oldRow && newRow) {
        // Added row
        diffs.push({
          type: 'added',
          rowIndex: i,
          row: newRow,
        });
      } else if (oldRow && !newRow) {
        // Removed row
        diffs.push({
          type: 'removed',
          rowIndex: i,
          row: oldRow,
        });
      } else if (oldRow && newRow) {
        // Check for modifications
        const changes: CellChange[] = [];
        const allHeaders = new Set([...oldHeaders, ...newHeaders]);

        allHeaders.forEach((header) => {
          const oldValue = oldRow[header];
          const newValue = newRow[header];
          if (oldValue !== newValue) {
            changes.push({
              columnName: header,
              oldValue,
              newValue,
            });
          }
        });

        if (changes.length > 0) {
          diffs.push({
            type: 'modified',
            rowIndex: i,
            changes,
          });
        }
      }
    }

    const result: DiffResult = {
      mode: 'row-by-row',
      diffs,
      summary: {
        added: diffs.filter((d) => d.type === 'added').length,
        removed: diffs.filter((d) => d.type === 'removed').length,
        modified: diffs.filter((d) => d.type === 'modified').length,
        total: diffs.length,
      },
    };

    return { success: true, data: result };
  } catch (error) {
    return {
      success: false,
      error: `Row-by-row diff failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

export function detectKeyColumnCandidates(
  data: SheetData,
  headers: string[]
): string[] {
  // Find columns that could be unique keys (no duplicates, mostly filled)
  const candidates: string[] = [];

  headers.forEach((header) => {
    const values = new Set<any>();
    let filled = 0;

    for (const row of data) {
      const value = row[header];
      if (value !== null && value !== undefined && value !== '') {
        values.add(value);
        filled++;
      }
    }

    // If all values are unique and column is mostly filled, it's a good candidate
    if (values.size === filled && filled === data.length) {
      candidates.push(header);
    }
  });

  return candidates;
}

export function checkColumnMismatch(
  oldHeaders: string[],
  newHeaders: string[]
): ColumnMismatch[] {
  const mismatches: ColumnMismatch[] = [];

  const oldSet = new Set(oldHeaders);
  const newSet = new Set(newHeaders);

  // Find missing in new
  const missingInNew = oldHeaders.filter((h) => !newSet.has(h));
  if (missingInNew.length > 0) {
    mismatches.push({
      type: 'missing_in_new',
      columns: missingInNew,
    });
  }

  // Find missing in old
  const missingInOld = newHeaders.filter((h) => !oldSet.has(h));
  if (missingInOld.length > 0) {
    mismatches.push({
      type: 'missing_in_old',
      columns: missingInOld,
    });
  }

  return mismatches;
}
