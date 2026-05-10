'use client';

import { useState, useMemo } from 'react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { FileUploader } from '@/components/shared/FileUploader';
import { CopyButton } from '@/components/shared/CopyButton';
import { useFileParser } from '@/hooks/useFileParser';
import { downloadFile } from '@/lib/utils/download';
import type { ParsedSheet, SheetData } from '@/types/sheet';
import { Wand2, Download, RefreshCcw, Settings2, CheckCircle } from 'lucide-react';

type TextTransform = 'none' | 'lowercase' | 'uppercase' | 'capitalize';

interface CleanOptions {
  trimWhitespace: boolean;
  textTransform: TextTransform;
  removeEmptyRows: boolean;
  normalizeNumbers: boolean;
}

function applyClean(data: SheetData, headers: string[], opts: CleanOptions): SheetData {
  let result = data.map((row) => {
    const newRow = { ...row };
    headers.forEach((h) => {
      let val = newRow[h];
      if (val === null || val === undefined) return;
      let str = String(val);
      if (opts.trimWhitespace) str = str.trim().replace(/\s+/g, ' ');
      if (opts.textTransform === 'lowercase') str = str.toLowerCase();
      if (opts.textTransform === 'uppercase') str = str.toUpperCase();
      if (opts.textTransform === 'capitalize')
        str = str.replace(/\b\w/g, (c) => c.toUpperCase());
      if (opts.normalizeNumbers && !isNaN(Number(str)) && str !== '') {
        newRow[h] = Number(str);
        return;
      }
      newRow[h] = str;
    });
    return newRow;
  });
  if (opts.removeEmptyRows) {
    result = result.filter((row) =>
      headers.some((h) => row[h] !== null && row[h] !== undefined && String(row[h]).trim() !== '')
    );
  }
  return result;
}

function toCSV(data: SheetData, headers: string[]): string {
  const escape = (v: unknown) => {
    const s = String(v ?? '');
    return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.join(','), ...data.map((r) => headers.map((h) => escape(r[h])).join(','))].join('\n');
}

export default function CleanerPage() {
  const [sheet, setSheet] = useState<ParsedSheet | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [configOpen, setConfigOpen] = useState(false);
  const [opts, setOpts] = useState<CleanOptions>({
    trimWhitespace: true,
    textTransform: 'none',
    removeEmptyRows: false,
    normalizeNumbers: true,
  });
  const [applied, setApplied] = useState(false);

  const { parseFile, loading } = useFileParser();

  const handleFileSelect = async (file: File) => {
    const result = await parseFile(file);
    if (result) { setSheet(result); setError(null); setApplied(false); setConfigOpen(true); }
  };

  const cleanedData = useMemo(() => {
    if (!sheet) return null;
    return applyClean(sheet.data, sheet.metadata.headers, opts);
  }, [sheet, opts]);

  const removedRows = sheet && cleanedData ? sheet.data.length - cleanedData.length : 0;

  const handleDownload = () => {
    if (!cleanedData || !sheet) return;
    downloadFile(toCSV(cleanedData, sheet.metadata.headers), 'cleaned-data.csv', 'text/csv');
    setApplied(true);
  };

  const TRANSFORMS: { value: TextTransform; label: string }[] = [
    { value: 'none', label: 'No change' },
    { value: 'lowercase', label: 'lowercase' },
    { value: 'uppercase', label: 'UPPERCASE' },
    { value: 'capitalize', label: 'Capitalize Each Word' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <div className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-green-600 shadow-sm">
              <Wand2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">Data Cleaner</h1>
              <p className="text-xs text-slate-500">Trim, normalize and clean your spreadsheet data</p>
            </div>
          </div>
          {sheet && (
            <div className="flex items-center gap-2">
              <button onClick={() => setConfigOpen((o) => !o)}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium shadow-sm transition-colors lg:hidden ${configOpen ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-white text-slate-600'}`}>
                <Settings2 className="h-3.5 w-3.5" />Config
              </button>
              <Button onClick={() => { setSheet(null); setApplied(false); }} variant="outline" size="sm" className="hidden sm:inline-flex">
                <RefreshCcw className="h-3.5 w-3.5" />New File
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {error && <Alert type="error" title="Error" message={error} onClose={() => setError(null)} className="mb-5" />}

        {!sheet ? (
          <div className="mx-auto max-w-xl">
            <Card>
              <CardBody className="flex flex-col items-center gap-6 py-14">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-green-600 shadow-lg">
                  <Wand2 className="h-8 w-8 text-white" />
                </div>
                <div className="text-center">
                  <h2 className="text-lg font-bold text-slate-900">Upload your spreadsheet</h2>
                  <p className="mt-1 text-sm text-slate-500">Trim whitespace, normalize case, remove empty rows and more</p>
                </div>
                <FileUploader onFileSelect={handleFileSelect} loading={loading} />
              </CardBody>
            </Card>
          </div>
        ) : (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'Original rows', value: sheet.data.length },
                  { label: 'After cleaning', value: cleanedData?.length ?? 0 },
                  { label: 'Rows removed', value: removedRows, highlight: removedRows > 0 },
                  { label: 'Columns', value: sheet.metadata.columnCount },
                ].map(({ label, value, highlight }) => (
                  <div key={label} className={`rounded-2xl border p-4 text-center ${highlight ? 'border-rose-200 bg-rose-50' : 'border-slate-200 bg-white'}`}>
                    <p className={`text-2xl font-bold ${highlight ? 'text-rose-700' : 'text-slate-900'}`}>{value}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{label}</p>
                  </div>
                ))}
              </div>

              {/* Before/After preview */}
              {cleanedData && (
                <Card>
                  <CardHeader className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-slate-900">Preview (first 5 rows)</h2>
                    <div className="flex items-center gap-2">
                      <CopyButton text={toCSV(cleanedData, sheet.metadata.headers)} label="Copy CSV" />
                      <Button onClick={handleDownload} variant="primary" size="sm">
                        {applied ? <><CheckCircle className="h-3.5 w-3.5" />Downloaded!</> : <><Download className="h-3.5 w-3.5" />Download CSV</>}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardBody className="overflow-x-auto p-0">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50">
                          {sheet.metadata.headers.map((h) => (
                            <th key={h} className="whitespace-nowrap px-4 py-2.5 text-left text-xs font-semibold text-slate-700">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {cleanedData.slice(0, 5).map((row, i) => (
                          <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'}>
                            {sheet.metadata.headers.map((h) => (
                              <td key={h} className="max-w-[180px] truncate whitespace-nowrap px-4 py-2 text-slate-700">{String(row[h] ?? '')}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {cleanedData.length > 5 && (
                      <div className="border-t border-slate-100 bg-slate-50 px-4 py-2 text-center text-xs text-slate-400">
                        +{cleanedData.length - 5} more rows
                      </div>
                    )}
                  </CardBody>
                </Card>
              )}
            </div>

            {/* Config */}
            <div className={`flex flex-col gap-4 lg:sticky lg:top-4 lg:w-72 lg:shrink-0 ${configOpen ? 'flex' : 'hidden lg:flex'}`}>
              <Card>
                <CardHeader><h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Cleaning Options</h3></CardHeader>
                <CardBody className="space-y-3">
                  {([
                    { key: 'trimWhitespace', label: 'Trim extra whitespace', desc: 'Remove leading/trailing spaces' },
                    { key: 'removeEmptyRows', label: 'Remove empty rows', desc: 'Delete rows with all empty cells' },
                    { key: 'normalizeNumbers', label: 'Normalize numbers', desc: 'Convert "123" strings to numbers' },
                  ] as const).map(({ key, label, desc }) => (
                    <label key={key} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${opts[key] ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-white hover:bg-slate-50'}`}>
                      <input type="checkbox" checked={opts[key]} onChange={(e) => setOpts((o) => ({ ...o, [key]: e.target.checked }))}
                        className="mt-0.5 h-4 w-4 accent-emerald-600" />
                      <div>
                        <p className={`text-sm font-medium ${opts[key] ? 'text-emerald-700' : 'text-slate-700'}`}>{label}</p>
                        <p className="mt-0.5 text-[11px] text-slate-400">{desc}</p>
                      </div>
                    </label>
                  ))}
                </CardBody>
              </Card>

              <Card>
                <CardHeader><h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Text Transform</h3></CardHeader>
                <CardBody className="space-y-1.5">
                  {TRANSFORMS.map((t) => (
                    <label key={t.value} className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition-colors ${opts.textTransform === t.value ? 'bg-emerald-50 text-emerald-700' : 'text-slate-700 hover:bg-slate-50'}`}>
                      <input type="radio" name="textTransform" value={t.value} checked={opts.textTransform === t.value}
                        onChange={() => setOpts((o) => ({ ...o, textTransform: t.value }))} className="h-4 w-4 accent-emerald-600" />
                      <span className="text-sm font-medium">{t.label}</span>
                    </label>
                  ))}
                </CardBody>
              </Card>

              <Button onClick={handleDownload} variant="primary" className="w-full">
                <Download className="h-4 w-4" />Download Cleaned CSV
              </Button>
              <Button onClick={() => { setSheet(null); setApplied(false); }} variant="ghost" size="sm" className="w-full">
                <RefreshCcw className="h-3.5 w-3.5" />Upload New File
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
