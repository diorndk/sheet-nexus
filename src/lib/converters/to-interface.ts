import type { SheetData, Result } from '@/types/sheet';
import { detectType } from '@/lib/utils/type-detector';

export type InterfaceLanguage = 'typescript' | 'java' | 'csharp' | 'golang';

export interface InterfaceOptions {
  language: InterfaceLanguage;
  typeName?: string;
}

function detectColumnType(data: SheetData, header: string): string {
  const types = new Set<string>();
  data.forEach((row) => types.add(detectType(row[header])));

  if (types.size === 1 || (types.size === 2 && types.has('null'))) {
    const t = Array.from(types).find((x) => x !== 'null') ?? 'string';
    return t;
  }
  return 'string';
}

function toPascalCase(str: string): string {
  return str
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join('');
}

function toCamelCase(str: string): string {
  const pascal = toPascalCase(str);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

export function toInterface(
  data: SheetData,
  headers: string[],
  options: InterfaceOptions
): Result<{ data: string }> {
  try {
    if (headers.length === 0) return { success: false, error: 'No headers found' };

    const { language, typeName = 'MyType' } = options;
    const name = toPascalCase(typeName) || 'MyType';

    // Build column type map
    const cols = headers.map((h) => ({
      original: h,
      fieldName: toCamelCase(h),
      rawType: detectColumnType(data, h),
    }));

    let output = '';

    if (language === 'typescript') {
      const typeMap: Record<string, string> = {
        number: 'number',
        boolean: 'boolean',
        date: 'Date',
        string: 'string',
        null: 'null',
      };
      const fields = cols
        .map((c) => `  ${c.fieldName}: ${typeMap[c.rawType] ?? 'string'};`)
        .join('\n');
      output = `export interface ${name} {\n${fields}\n}`;
    }

    if (language === 'java') {
      const typeMap: Record<string, string> = {
        number: 'Long',
        boolean: 'Boolean',
        date: 'LocalDate',
        string: 'String',
        null: 'Object',
      };
      const imports = cols.some((c) => c.rawType === 'date')
        ? 'import java.time.LocalDate;\n\n'
        : '';
      const fields = cols
        .map(
          (c) =>
            `    private ${typeMap[c.rawType] ?? 'String'} ${c.fieldName};`
        )
        .join('\n');
      output = `${imports}public class ${name} {\n${fields}\n}`;
    }

    if (language === 'csharp') {
      const typeMap: Record<string, string> = {
        number: 'long',
        boolean: 'bool',
        date: 'DateTime',
        string: 'string',
        null: 'object',
      };
      const props = cols
        .map((c) => {
          const csName = toPascalCase(c.original);
          return `    public ${typeMap[c.rawType] ?? 'string'} ${csName} { get; set; }`;
        })
        .join('\n');
      output = `public class ${name}\n{\n${props}\n}`;
    }

    if (language === 'golang') {
      const typeMap: Record<string, string> = {
        number: 'int64',
        boolean: 'bool',
        date: 'time.Time',
        string: 'string',
        null: 'interface{}',
      };
      const hasTime = cols.some((c) => c.rawType === 'date');
      const importStr = hasTime ? 'import "time"\n\n' : '';
      const fields = cols
        .map((c) => {
          const goName = toPascalCase(c.original);
          const jsonTag = `json:"${c.fieldName}"`;
          return `\t${goName} ${typeMap[c.rawType] ?? 'string'} \`${jsonTag}\``;
        })
        .join('\n');
      output = `${importStr}type ${name} struct {\n${fields}\n}`;
    }

    return { success: true, data: { data: output } };
  } catch (err) {
    return {
      success: false,
      error: `Failed to generate interface: ${err instanceof Error ? err.message : 'Unknown error'}`,
    };
  }
}
