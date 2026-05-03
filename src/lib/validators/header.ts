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

export function sanitizeHeaders(headers: string[]): string[] {
  return headers.map((header) => {
    // Trim whitespace
    let sanitized = header.trim();

    // Replace spaces with underscores for SQL compatibility
    sanitized = sanitized.replace(/\s+/g, '_');

    // Remove special characters (keep only alphanumeric and underscore)
    sanitized = sanitized.replace(/[^a-zA-Z0-9_]/g, '');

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
