import type { SheetData, Result } from '@/types/sheet';

export interface MarkdownTableOptions {
  includeAlignment?: boolean;
  alignment?: 'left' | 'center' | 'right';
  truncateAt?: number;
}

export function toMarkdownTable(
  data: SheetData,
  headers: string[],
  options: MarkdownTableOptions = {}
): Result<{ data: string; rowCount: number }> {
  try {
    if (headers.length === 0) return { success: false, error: 'No headers found' };

    const { alignment = 'left', truncateAt = 80 } = options;

    const escape = (val: unknown) =>
      String(val ?? '').replace(/\|/g, '\\|').slice(0, truncateAt);

    const alignChar = alignment === 'center' ? ':---:' : alignment === 'right' ? '---:' : ':---';

    const headerRow = `| ${headers.map(escape).join(' | ')} |`;
    const sepRow = `| ${headers.map(() => alignChar).join(' | ')} |`;
    const dataRows = data
      .map((row) => `| ${headers.map((h) => escape(row[h])).join(' | ')} |`)
      .join('\n');

    const table = `${headerRow}\n${sepRow}\n${dataRows}`;

    return { success: true, data: { data: table, rowCount: data.length } };
  } catch (err) {
    return {
      success: false,
      error: `Failed to generate Markdown table: ${err instanceof Error ? err.message : 'Unknown error'}`,
    };
  }
}
