'use client';

import { useState } from 'react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Input } from '@/components/ui/Input';
import { FileUploader } from '@/components/shared/FileUploader';
import { CopyButton } from '@/components/shared/CopyButton';
import { useFileParser } from '@/hooks/useFileParser';
import { toInterface } from '@/lib/converters/to-interface';
import { downloadFile } from '@/lib/utils/download';
import type { ParsedSheet } from '@/types/sheet';
import type { InterfaceLanguage } from '@/lib/converters/to-interface';
import { Code2, Download, RefreshCcw, Settings2 } from 'lucide-react';

const LANGUAGES: { value: InterfaceLanguage; label: string; ext: string; activeClass: string }[] = [
  { value: 'typescript', label: 'TypeScript', ext: '.ts', activeClass: 'border-blue-200 bg-blue-50 text-blue-700' },
  { value: 'java', label: 'Java', ext: '.java', activeClass: 'border-orange-200 bg-orange-50 text-orange-700' },
  { value: 'csharp', label: 'C# (.NET)', ext: '.cs', activeClass: 'border-violet-200 bg-violet-50 text-violet-700' },
  { value: 'golang', label: 'Golang', ext: '.go', activeClass: 'border-cyan-200 bg-cyan-50 text-cyan-700' },
];

export default function InterfacePage() {
  const [sheet, setSheet] = useState<ParsedSheet | null>(null);
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [configOpen, setConfigOpen] = useState(false);
  const [language, setLanguage] = useState<InterfaceLanguage>('typescript');
  const [typeName, setTypeName] = useState('MyType');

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
    const result = toInterface(sheet.data, sheet.metadata.headers, { language, typeName });
    if (result.success) { setOutput(result.data.data); setError(null); }
    else setError(result.error);
  };

  const activeLang = LANGUAGES.find((l) => l.value === language)!;

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <div className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-sm">
              <Code2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">Interface Generator</h1>
              <p className="text-xs text-slate-500">TypeScript · Java · C# · Golang</p>
            </div>
          </div>
          {sheet && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setConfigOpen((o) => !o)}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium shadow-sm transition-colors lg:hidden ${configOpen ? 'border-violet-300 bg-violet-50 text-violet-700' : 'border-slate-200 bg-white text-slate-600'}`}
              >
                <Settings2 className="h-3.5 w-3.5" />Config
              </button>
              <Button onClick={() => { setSheet(null); setOutput(null); }} variant="outline" size="sm" className="hidden sm:inline-flex">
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
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg">
                  <Code2 className="h-8 w-8 text-white" />
                </div>
                <div className="text-center">
                  <h2 className="text-lg font-bold text-slate-900">Upload your spreadsheet</h2>
                  <p className="mt-1 text-sm text-slate-500">Auto-detect column types and generate model interfaces</p>
                </div>
                <FileUploader onFileSelect={handleFileSelect} loading={loading} />
              </CardBody>
            </Card>
          </div>
        ) : (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              <Card>
                <CardHeader className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-900">Detected Columns</h2>
                  <span className="text-xs text-slate-400">{sheet.metadata.columnCount} columns</span>
                </CardHeader>
                <CardBody className="overflow-x-auto p-0">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50">
                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-600">Column (Excel)</th>
                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-600">Sample Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sheet.metadata.headers.map((h, i) => (
                        <tr key={h} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'}>
                          <td className="px-4 py-2 font-mono text-xs font-semibold text-slate-800">{h}</td>
                          <td className="max-w-[200px] truncate px-4 py-2 text-xs text-slate-500">{String(sheet.data[0]?.[h] ?? '—')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardBody>
              </Card>

              {output && (
                <Card>
                  <CardHeader className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-semibold text-slate-900">Generated Interface</h2>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${activeLang.activeClass}`}>{activeLang.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CopyButton text={output} label="Copy" />
                      <Button onClick={() => downloadFile(output, `${typeName}${activeLang.ext}`, 'text/plain')} variant="outline" size="sm">
                        <Download className="h-3.5 w-3.5" />Download
                      </Button>
                    </div>
                  </CardHeader>
                  <CardBody className="p-0">
                    <div className="overflow-x-auto rounded-b-2xl bg-slate-900 p-5">
                      <pre className="text-xs font-mono leading-relaxed text-slate-100 sm:text-sm"><code>{output}</code></pre>
                    </div>
                  </CardBody>
                </Card>
              )}
            </div>

            <div className={`flex flex-col gap-4 lg:sticky lg:top-4 lg:w-72 lg:shrink-0 ${configOpen ? 'flex' : 'hidden lg:flex'}`}>
              <Card>
                <CardHeader><h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Language</h3></CardHeader>
                <CardBody className="space-y-2">
                  {LANGUAGES.map((lang) => (
                    <label key={lang.value} className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors ${language === lang.value ? lang.activeClass : 'border-transparent text-slate-700 hover:bg-slate-50'}`}>
                      <input type="radio" name="language" value={lang.value} checked={language === lang.value}
                        onChange={() => { setLanguage(lang.value); setOutput(null); }} className="h-4 w-4 accent-violet-600" />
                      <span className="text-sm font-semibold">{lang.label}</span>
                      <code className="ml-auto text-[10px] opacity-60">{lang.ext}</code>
                    </label>
                  ))}
                </CardBody>
              </Card>
              <Card>
                <CardHeader><h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Type / Class Name</h3></CardHeader>
                <CardBody>
                  <Input value={typeName} onChange={(e) => setTypeName(e.target.value)} placeholder="MyType" />
                </CardBody>
              </Card>
              <Card>
                <CardBody className="space-y-3">
                  <Button onClick={handleGenerate} variant="primary" className="w-full">Generate Interface</Button>
                  <Button onClick={() => { setSheet(null); setOutput(null); }} variant="ghost" size="sm" className="w-full">
                    <RefreshCcw className="h-3.5 w-3.5" />Upload New File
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
