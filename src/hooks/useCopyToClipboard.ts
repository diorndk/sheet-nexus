'use client';

import { useState, useCallback } from 'react';
import { copyToClipboard as copyToClipboardUtil } from '@/lib/utils/download';

export function useCopyToClipboard() {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async (text: string) => {
    const success = await copyToClipboardUtil(text);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
    return success;
  }, []);

  return { copy, copied };
}
