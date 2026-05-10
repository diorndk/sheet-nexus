'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { FileUploader } from '@/components/shared/FileUploader';
import { DataPreviewTable } from '@/components/shared/DataPreviewTable';
import { CopyButton } from '@/components/shared/CopyButton';
import { useFileParser } from '@/hooks/useFileParser';
import { toJson, toJsonLines } from '@/lib/converters/to-json';
import { validateHeaders } from '@/lib/validators/header';
import { downloadFile } from '@/lib/utils/download';
import type { ParsedSheet } from '@/types/sheet';
import { Download, FileJson, RefreshCcw, Settings2 } from 'lucide-react';

type JsonFormat = 'json' | 'jsonl';

export default function JsonPage() {
  const [sheet, setSheet] = useState<ParsedSheet | null>(null);
  const [format, setFormat] = useState<JsonFormat>('json');
  const [jsonOutput, setJsonOutput] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [configOpen, setConfigOpen] = useState(false);

  const { parseFile, loading } = useFileParser();

  const handleFileSelect = async (file: File) => {
    const result = await parseFile(file);
    if (result) {
      setSheet(result);
      setError(null);
      setJsonOutput(null);
      setConfigOpen(true); // auto-show config on mobile after upload

      const issues = validateHeaders(result.metadata.headers);
      if (issues.some((i) => i.severity === 'error')) {
        setError(`Header validation failed: ${issues.map((i) => i.message).join(', ')}`);
      }
    }
  };

  const handleGenerateJson = () => {
    if (!sheet) return;
    const result =
      format === 'json'
        ? toJson(sheet.data, sheet.metadata.headers, { pretty: true })
        : toJsonLines(sheet.data, sheet.metadata.headers);

    if (result.success) {
      setJsonOutput(result.data.data);
      setError(null);
    } else {
      setError(result.error);
      setJsonOutput(null);
    }
  };

  const handleDownload = () => {
    if (!jsonOutput) return;
    const ext = format === 'json' ? 'json' : 'jsonl';
    downloadFile(jsonOutput, `data.${ext}`, 'application/json');
  };

  const handleColumnRename = (oldName: string, newName: string) => {
    if (!sheet) return;
    const newData = sheet.data.map((row) => {
      const newRow = { ...row };
      if (oldName in newRow) {
        newRow[newName] = newRow[oldName];
        delete newRow[oldName];
      }
      return newRow;
    });
    const newHeaders = sheet.metadata.headers.map((h) => (h === oldName ? newName : h));
    setSheet({ ...sheet, data: newData, metadata: { ...sheet.metadata, headers: newHeaders } });
  };

  const handleColumnRemove = (columnName: string) => {
    if (!sheet) return;
    const newData = sheet.data.map((row) => {
      const newRow = { ...row };
      delete newRow[columnName];
      return newRow;
    });
    const newHeaders = sheet.metadata.headers.filter((h) => h !== columnName);
    setSheet({
      ...sheet,
      data: newData,
      metadata: { ...sheet.metadata, headers: newHeaders, columnCount: newHeaders.length },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Page Header */}
      <div className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-sm">
              <FileJson className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">Excel → JSON</h1>
              <p className="text-xs text-slate-500">Convert your spreadsheet to JSON format</p>
            </div>
          </div>
          {sheet && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setConfigOpen(!configOpen)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition-colors hover:bg-slate-50 lg:hidden"
              >
                <Settings2 className="h-3.5 w-3.5" />
                Config
              </button>
              <Button
                onClick={() => setSheet(null)}
                variant="outline"
                size="sm"
                className="hidden sm:inline-flex"
              >
                <RefreshCcw className="h-3.5 w-3.5" />
                New File
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {error && (
          <Alert type="error" title="Error" message={error} onClose={() => setError(null)} className="mb-5" />
        )}

        {!sheet ? (
          <div className="mx-auto max-w-xl">
            <Card>
              <CardBody className="flex flex-col items-center gap-6 py-14">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg">
                  <FileJson className="h-8 w-8 text-white" />
                </div>
                <div className="text-center">
                  <h2 className="text-lg font-bold text-slate-900">Upload your spreadsheet</h2>
                  <p className="mt-1 text-sm text-slate-500">Supports .xlsx, .xls, and .csv files</p>
                </div>
                <FileUploader onFileSelect={handleFileSelect} loading={loading} />
              </CardBody>
            </Card>
          </div>
        ) : (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
            {/* Left: Data + Output */}
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              <Card>
                <CardHeader className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-slate-900">Data Preview</h2>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span>{sheet.metadata.rowCount} rows</span>
                    <span>·</span>
                    <span>{sheet.metadata.columnCount} cols</span>
                  </div>
                </CardHeader>
                <CardBody className="overflow-x-auto p-0">
                  <div className="p-4">
                    <DataPreviewTable
                      data={sheet.data}
                      metadata={sheet.metadata}
                      onColumnRename={handleColumnRename}
                      onColumnRemove={handleColumnRemove}
                    />
                  </div>
                </CardBody>
              </Card>

              {jsonOutput && (
                <Card>
                  <CardHeader className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-slate-900">Generated JSON</h2>
                    <div className="flex items-center gap-2">
                      <CopyButton text={jsonOutput} label="Copy" />
                      <Button onClick={handleDownload} variant="outline" size="sm">
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </Button>
                    </div>
                  </CardHeader>
                  <CardBody className="p-0">
                    <div className="overflow-x-auto rounded-b-2xl bg-slate-900 p-5">
                      <pre className="text-xs font-mono leading-relaxed text-slate-100 sm:text-sm">
                        <code>{jsonOutput}</code>
                      </pre>
                    </div>
                  </CardBody>
                </Card>
              )}
            </div>

            {/* Right: Config */}
            <div
              className={`flex flex-col gap-4 lg:sticky lg:top-4 lg:w-72 lg:shrink-0 ${
                configOpen ? 'block' : 'hidden lg:flex'
              }`}
            >
              <Card>
                <CardHeader>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Options
                  </h3>
                </CardHeader>
                <CardBody className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Output Format</label>
                    <div className="space-y-2">
                      {[
                        { value: 'json', label: 'JSON Array', desc: 'Standard JSON array' },
                        { value: 'jsonl', label: 'JSON Lines', desc: 'One JSON object per line' },
                      ].map((opt) => (
                        <label
                          key={opt.value}
                          className={`flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2 transition-colors ${
                            format === opt.value ? 'bg-emerald-50 text-emerald-700' : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="format"
                            value={opt.value}
                            checked={format === opt.value}
                            onChange={(e) => setFormat(e.target.value as JsonFormat)}
                            className="mt-0.5 h-4 w-4 accent-emerald-600"
                          />
                          <div>
                            <p className="text-sm font-medium">{opt.label}</p>
                            <p className="text-xs text-slate-400">{opt.desc}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  <Button onClick={handleGenerateJson} variant="primary" className="w-full bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500">
                    Generate JSON
                  </Button>

                  <Button
                    onClick={() => {
                      setSheet(null);
                      setJsonOutput(null);
                    }}
                    variant="ghost"
                    size="sm"
                    className="w-full"
                  >
                    <RefreshCcw className="h-3.5 w-3.5" />
                    Upload New File
                  </Button>
                </CardBody>
              </Card>

              <Card>
                <CardHeader>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    File Info
                  </h3>
                </CardHeader>
                <CardBody className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Rows</span>
                    <span className="font-semibold text-slate-900">{sheet.metadata.rowCount}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Columns</span>
                    <span className="font-semibold text-slate-900">{sheet.metadata.columnCount}</span>
                  </div>
                </CardBody>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
