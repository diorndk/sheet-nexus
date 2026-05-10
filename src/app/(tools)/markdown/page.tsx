'use client';

import { useState } from 'react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Input } from '@/components/ui/Input';
import { FileUploader } from '@/components/shared/FileUploader';
import { CopyButton } from '@/components/shared/CopyButton';
import { useFileParser } from '@/hooks/useFileParser';
import { toMarkdownTable } from '@/lib/converters/to-markdown';
import { downloadFile } from '@/lib/utils/download';
import type { ParsedSheet } from '@/types/sheet';
import { FileText, Download, RefreshCcw, Settings2, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';

type Alignment = 'left' | 'center' | 'right';

export default function MarkdownPage() {
  const [sheet, setSheet] = useState<ParsedSheet | null>(null);
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [configOpen, setConfigOpen] = useState(false);
  const [alignment, setAlignment] = useState<Alignment>('left');
  const [truncateAt, setTruncateAt] = useState(80);

  const { parseFile, loading } = useFileParser();

  const handleFileSelect = async (file: File) => {
    const result = await parseFile(file);
    if (result) {
      setSheet(result);
      setOutput(null);
      setError(null);
      setConfigOpen(true);
    }
  };

  const handleGenerate = () => {
    if (!sheet) return;
    const result = toMarkdownTable(sheet.data, sheet.metadata.headers, { alignment, truncateAt });
    if (result.success) {
      setOutput(result.data.data);
      setError(null);
    } else {
      setError(result.error);
    }
  };

  const ALIGNMENTS: { value: Alignment; icon: React.ReactNode; label: string }[] = [
    { value: 'left', icon: <AlignLeft className="h-4 w-4" />, label: 'Left' },
    { value: 'center', icon: <AlignCenter className="h-4 w-4" />, label: 'Center' },
    { value: 'right', icon: <AlignRight className="h-4 w-4" />, label: 'Right' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-cyan-600 shadow-sm">
              <FileText className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">Excel → Markdown</h1>
              <p className="text-xs text-slate-500">Convert spreadsheet to Markdown table</p>
            </div>
          </div>
          {sheet && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setConfigOpen((o) => !o)}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium shadow-sm transition-colors lg:hidden ${
                  configOpen ? 'border-teal-300 bg-teal-50 text-teal-700' : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                <Settings2 className="h-3.5 w-3.5" />
                Config
              </button>
              <Button onClick={() => { setSheet(null); setOutput(null); }} variant="outline" size="sm" className="hidden sm:inline-flex">
                <RefreshCcw className="h-3.5 w-3.5" />
                New File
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
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400 to-cyan-600 shadow-lg">
                  <FileText className="h-8 w-8 text-white" />
                </div>
                <div className="text-center">
                  <h2 className="text-lg font-bold text-slate-900">Upload your spreadsheet</h2>
                  <p className="mt-1 text-sm text-slate-500">Generate Markdown tables for GitHub, Notion & docs</p>
                </div>
                <FileUploader onFileSelect={handleFileSelect} loading={loading} />
              </CardBody>
            </Card>
          </div>
        ) : (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
            {/* Output */}
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              {/* Preview table */}
              <Card>
                <CardHeader className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-900">Data Preview</h2>
                  <span className="text-xs text-slate-400">{sheet.metadata.rowCount} rows · {sheet.metadata.columnCount} cols</span>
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
                      {sheet.data.slice(0, 5).map((row, i) => (
                        <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'}>
                          {sheet.metadata.headers.map((h) => (
                            <td key={h} className="max-w-[160px] truncate whitespace-nowrap px-4 py-2 text-slate-700" title={String(row[h] ?? '')}>
                              {String(row[h] ?? '')}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {sheet.data.length > 5 && (
                    <div className="border-t border-slate-100 bg-slate-50 px-4 py-2 text-center text-xs text-slate-400">
                      +{sheet.data.length - 5} more rows
                    </div>
                  )}
                </CardBody>
              </Card>

              {/* Generated output */}
              {output && (
                <Card>
                  <CardHeader className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-slate-900">Generated Markdown</h2>
                    <div className="flex items-center gap-2">
                      <CopyButton text={output} label="Copy" />
                      <Button onClick={() => downloadFile(output, 'table.md', 'text/markdown')} variant="outline" size="sm">
                        <Download className="h-3.5 w-3.5" />
                        Download .md
                      </Button>
                    </div>
                  </CardHeader>
                  <CardBody className="p-0">
                    <div className="overflow-x-auto rounded-b-2xl bg-slate-900 p-5">
                      <pre className="text-xs font-mono leading-relaxed text-slate-100 sm:text-sm">
                        <code>{output}</code>
                      </pre>
                    </div>
                  </CardBody>
                </Card>
              )}
            </div>

            {/* Config */}
            <div className={`flex flex-col gap-4 lg:sticky lg:top-4 lg:w-72 lg:shrink-0 ${configOpen ? 'flex' : 'hidden lg:flex'}`}>
              <Card>
                <CardHeader>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Alignment</h3>
                </CardHeader>
                <CardBody className="flex gap-2">
                  {ALIGNMENTS.map((a) => (
                    <button
                      key={a.value}
                      onClick={() => setAlignment(a.value)}
                      className={`flex flex-1 flex-col items-center gap-1.5 rounded-xl border py-3 text-xs font-medium transition-colors ${
                        alignment === a.value
                          ? 'border-teal-300 bg-teal-50 text-teal-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {a.icon}
                      {a.label}
                    </button>
                  ))}
                </CardBody>
              </Card>

              <Card>
                <CardHeader>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Cell Truncation</h3>
                </CardHeader>
                <CardBody>
                  <Input
                    label="Max characters per cell"
                    type="number"
                    value={truncateAt}
                    onChange={(e) => setTruncateAt(Number(e.target.value))}
                    min={10}
                    max={500}
                  />
                </CardBody>
              </Card>

              <Card>
                <CardBody className="space-y-3">
                  <Button onClick={handleGenerate} variant="primary" className="w-full">
                    Generate Markdown
                  </Button>
                  <Button onClick={() => { setSheet(null); setOutput(null); }} variant="ghost" size="sm" className="w-full">
                    <RefreshCcw className="h-3.5 w-3.5" />
                    Upload New File
                  </Button>
                </CardBody>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
