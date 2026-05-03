'use client';

import { useState, useCallback } from 'react';
import { parseExcelFile } from '@/lib/parsers/sheet';
import type { ParsedSheet, Result } from '@/types/sheet';

export function useFileParser() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parseFile = useCallback(
    async (file: File): Promise<ParsedSheet | null> => {
      setLoading(true);
      setError(null);

      const result = await parseExcelFile(file);

      if (!result.success) {
        setError(result.error);
        setLoading(false);
        return null;
      }

      setLoading(false);
      return result.data;
    },
    []
  );

  return { parseFile, loading, error };
}
