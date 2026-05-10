import type { ValidationIssue } from '@/types/sheet';

export function validateHeaders(headers: string[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const seen = new Set<string>();

  headers.forEach((header, index) => {
    // Check for empty headers
    if (!header || header.trim() === '') {
      issues.push({
        type: 'empty_header',
        column: `Column ${index + 1}`,
        message: `Column ${index + 1} has an empty header`,
        severity: 'error',
      });
      return;
    }

    // Check for duplicates
    if (seen.has(header)) {
      issues.push({
        type: 'duplicate_header',
        column: header,
        message: `Duplicate header: "${header}" found at column ${index + 1}`,
        severity: 'error',
      });
    }
    seen.add(header);

    // Check for special characters (only allow alphanumeric, underscore, and spaces)
    if (!/^[a-zA-Z0-9_\s]+$/.test(header)) {
      issues.push({
        type: 'special_chars',
        column: header,
        message: `Header "${header}" contains special characters. Only alphanumeric, underscore, and spaces are recommended.`,
        severity: 'warning',
      });
    }
  });

  return issues;
}

export type NamingConvention = 'snake_case' | 'camelCase';

export function sanitizeHeaders(
  headers: string[],
  convention: NamingConvention = 'snake_case'
): string[] {
  return headers.map((header) => {
    // Trim whitespace
    const trimmed = header.trim();

    // Split on spaces, hyphens, dots, and other non-alphanumeric separators
    const words = trimmed
      .replace(/[^a-zA-Z0-9\s_-]/g, '') // strip special chars except separators
      .split(/[\s_-]+/)
      .filter(Boolean);

    if (words.length === 0) return '_column';

    let sanitized: string;

    if (convention === 'camelCase') {
      sanitized = words
        .map((word, i) =>
          i === 0
            ? word.toLowerCase()
            : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        )
        .join('');
    } else {
      // snake_case (default)
      sanitized = words.map((w) => w.toLowerCase()).join('_');
    }

    // Ensure it doesn't start with a number
    if (/^\d/.test(sanitized)) {
      sanitized = `_${sanitized}`;
    }

    return sanitized;
  });
}

export function normalizeHeaders(headers: string[]): string[] {
  return headers.map((h) => h.trim());
}
