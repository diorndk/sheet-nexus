'use client';

import { Button } from '@/components/ui/Button';
import { Upload } from 'lucide-react';
import { ChangeEvent, useRef } from 'react';

export interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  loading?: boolean;
}

export function FileUploader({
  onFileSelect,
  accept = '.xlsx,.xls,.csv',
  loading = false,
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
        disabled={loading}
      />
      <Button
        onClick={handleClick}
        disabled={loading}
        size="lg"
        className="gap-2"
        isLoading={loading}
      >
        <Upload className="h-5 w-5" />
        Upload File
      </Button>
      <p className="text-center text-sm text-gray-600">
        Drag and drop your Excel, CSV file here or click to browse
      </p>
    </div>
  );
}
