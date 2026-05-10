'use client';

import { Button } from '@/components/ui/Button';
import { Upload } from 'lucide-react';
import { ChangeEvent, DragEvent, useRef, useState } from 'react';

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
  const [dragging, setDragging] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelect(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelect(file);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => setDragging(false);

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => !loading && inputRef.current?.click()}
      className={`group flex w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 transition-all duration-200 ${
        dragging
          ? 'border-indigo-400 bg-indigo-50/50 scale-[1.01]'
          : 'border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50/30'
      } ${loading ? 'pointer-events-none opacity-60' : ''}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
        disabled={loading}
      />
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-all duration-200 ${
          dragging ? 'bg-indigo-100' : 'bg-slate-100 group-hover:bg-indigo-100'
        }`}
      >
        <Upload
          className={`h-6 w-6 transition-colors duration-200 ${
            dragging ? 'text-indigo-600' : 'text-slate-400 group-hover:text-indigo-500'
          }`}
        />
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Parsing file...</p>
      ) : (
        <>
          <div className="text-center">
            <p className="text-sm font-medium text-slate-700">
              Drop your file here, or{' '}
              <span className="text-indigo-600 underline underline-offset-2">browse</span>
            </p>
            <p className="mt-1 text-xs text-slate-400">.xlsx, .xls, .csv supported</p>
          </div>
        </>
      )}
    </div>
  );
}
