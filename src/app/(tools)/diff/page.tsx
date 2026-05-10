'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { FileUploader } from '@/components/shared/FileUploader';
import { CopyButton } from '@/components/shared/CopyButton';
import { useFileParser } from '@/hooks/useFileParser';
import {
  smartDiff,
  rowByRowDiff,
  detectKeyColumnCandidates,
} from '@/lib/diff/core';
import { downloadFile } from '@/lib/utils/download';
import type { ParsedSheet } from '@/types/sheet';
import type { DiffMode, DiffResult } from '@/types/diff';
import { Download, GitCompare, Plus, Minus, RefreshCcw, ArrowLeftRight } from 'lucide-react';

interface FileState {
  sheet: ParsedSheet | null;
  name: string;
}

export default function DiffPage() {
  const [oldFile, setOldFile] = useState<FileState>({ sheet: null, name: '' });
  const [newFile, setNewFile] = useState<FileState>({ sheet: null, name: '' });
  const [diffMode, setDiffMode] = useState<DiffMode>('smart');
  const [keyColumn, setKeyColumn] = useState<string>('');
  const [diffResult, setDiffResult] = useState<DiffResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { parseFile } = useFileParser();

  const handleFileSelect = async (file: File, position: 'old' | 'new') => {
    setLoading(true);
    const result = await parseFile(file);
    if (result) {
      if (position === 'old') {
        setOldFile({ sheet: result, name: file.name });
      } else {
        setNewFile({ sheet: result, name: file.name });
      }
      setError(null);
      setDiffResult(null);
      setKeyColumn('');
    }
    setLoading(false);
  };

  const handleRunDiff = () => {
    if (!oldFile.sheet || !newFile.sheet) {
      setError('Please upload both files');
      return;
    }
    if (diffMode === 'smart' && !keyColumn) {
      setError('Please select a key column for smart diff');
      return;
    }

    const result =
      diffMode === 'smart'
        ? smartDiff(
            oldFile.sheet.data,
            newFile.sheet.data,
            oldFile.sheet.metadata.headers,
            newFile.sheet.metadata.headers,
            keyColumn
          )
        : rowByRowDiff(
            oldFile.sheet.data,
            newFile.sheet.data,
            oldFile.sheet.metadata.headers,
            newFile.sheet.metadata.headers
          );

    if (result.success) {
      setDiffResult(result.data);
      setError(null);
    } else {
      setError(result.error);
      setDiffResult(null);
    }
  };

  const getKeyCandidates = (): string[] => {
    if (!oldFile.sheet || !newFile.sheet) return [];
    const oldC = detectKeyColumnCandidates(oldFile.sheet.data, oldFile.sheet.metadata.headers);
    const newC = detectKeyColumnCandidates(newFile.sheet.data, newFile.sheet.metadata.headers);
    return oldC.filter((c) => newC.includes(c));
  };

  const exportDiffAsJson = () => {
    if (!diffResult) return;
    downloadFile(JSON.stringify(diffResult, null, 2), 'diff-result.json', 'application/json');
  };

  const bothLoaded = !!oldFile.sheet && !!newFile.sheet;

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Page Header */}
      <div className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-sm">
              <GitCompare className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">Diff Checker</h1>
              <p className="text-xs text-slate-500">Compare two spreadsheets side-by-side</p>
            </div>
          </div>
          {bothLoaded && (
            <Button
              onClick={() => {
                setOldFile({ sheet: null, name: '' });
                setNewFile({ sheet: null, name: '' });
                setDiffResult(null);
              }}
              variant="outline"
              size="sm"
            >
              <RefreshCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-5">
        {error && (
          <Alert type="error" title="Error" message={error} onClose={() => setError(null)} />
        )}

        {/* ── File Upload Cards ── */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Original File */}
          <Card>
            <CardHeader className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100">
                <Minus className="h-3.5 w-3.5 text-slate-500" />
              </div>
              <h2 className="text-sm font-semibold text-slate-900">Original File</h2>
            </CardHeader>
            <CardBody>
              {oldFile.sheet ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-3">
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-semibold text-red-900">{oldFile.name}</p>
                      <p className="text-xs text-red-600">
                        {oldFile.sheet.metadata.rowCount} rows · {oldFile.sheet.metadata.columnCount} cols
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={() => setOldFile({ sheet: null, name: '' })}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    Change File
                  </Button>
                </div>
              ) : (
                <FileUploader
                  onFileSelect={(file) => handleFileSelect(file, 'old')}
                  loading={loading}
                />
              )}
            </CardBody>
          </Card>

          {/* Updated File */}
          <Card>
            <CardHeader className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100">
                <Plus className="h-3.5 w-3.5 text-slate-500" />
              </div>
              <h2 className="text-sm font-semibold text-slate-900">Updated File</h2>
            </CardHeader>
            <CardBody>
              {newFile.sheet ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-semibold text-emerald-900">{newFile.name}</p>
                      <p className="text-xs text-emerald-600">
                        {newFile.sheet.metadata.rowCount} rows · {newFile.sheet.metadata.columnCount} cols
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={() => setNewFile({ sheet: null, name: '' })}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    Change File
                  </Button>
                </div>
              ) : (
                <FileUploader
                  onFileSelect={(file) => handleFileSelect(file, 'new')}
                  loading={loading}
                />
              )}
            </CardBody>
          </Card>
        </div>

        {/* ── Diff Config ── */}
        {bothLoaded && (
          <Card>
            <CardHeader className="flex items-center gap-2">
              <ArrowLeftRight className="h-4 w-4 text-violet-600" />
              <h2 className="text-sm font-semibold text-slate-900">Diff Configuration</h2>
            </CardHeader>
            <CardBody>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                <div className="flex-1 space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Diff Mode
                  </label>
                  <select
                    value={diffMode}
                    onChange={(e) => {
                      setDiffMode(e.target.value as DiffMode);
                      setKeyColumn('');
                      setDiffResult(null);
                    }}
                    className="input w-full"
                  >
                    <option value="smart">Smart Diff (Key-Based)</option>
                    <option value="row-by-row">Row-by-Row Diff</option>
                  </select>
                </div>

                {diffMode === 'smart' && (
                  <div className="flex-1 space-y-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Key Column
                    </label>
                    <select
                      value={keyColumn}
                      onChange={(e) => setKeyColumn(e.target.value)}
                      className="input w-full"
                    >
                      <option value="">Select key column...</option>
                      {getKeyCandidates().map((col) => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>
                )}

                <Button
                  onClick={handleRunDiff}
                  variant="primary"
                  className="shrink-0 bg-violet-600 hover:bg-violet-700 focus:ring-violet-500"
                >
                  <GitCompare className="h-4 w-4" />
                  Run Diff
                </Button>
              </div>
            </CardBody>
          </Card>
        )}

        {/* ── Diff Results ── */}
        {diffResult && (
          <Card>
            <CardHeader className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">Diff Results</h2>
              <div className="flex items-center gap-2">
                <CopyButton text={JSON.stringify(diffResult, null, 2)} label="Copy" />
                <Button onClick={exportDiffAsJson} variant="outline" size="sm">
                  <Download className="h-3.5 w-3.5" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardBody className="space-y-5">
              {/* Summary Stats */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'Total', value: diffResult.summary.total, color: 'bg-indigo-50 text-indigo-700', numColor: 'text-indigo-900' },
                  { label: 'Added', value: diffResult.summary.added, color: 'bg-emerald-50 text-emerald-700', numColor: 'text-emerald-900' },
                  { label: 'Removed', value: diffResult.summary.removed, color: 'bg-red-50 text-red-700', numColor: 'text-red-900' },
                  { label: 'Modified', value: diffResult.summary.modified, color: 'bg-amber-50 text-amber-700', numColor: 'text-amber-900' },
                ].map((stat) => (
                  <div key={stat.label} className={`rounded-xl p-4 ${stat.color}`}>
                    <p className="text-xs font-medium opacity-75">{stat.label}</p>
                    <p className={`mt-0.5 text-2xl font-bold ${stat.numColor}`}>{stat.value}</p>
                  </div>
                ))}
              </div>

              {/* Detailed Table */}
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Detailed Changes{diffResult.diffs.length > 20 ? ` (showing 20 of ${diffResult.diffs.length})` : ''}
                </h3>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-600">Type</th>
                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-600">Details</th>
                        {diffMode === 'smart' && (
                          <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-600">Key</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {diffResult.diffs.slice(0, 20).map((diff, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-4 py-2.5">
                            <span
                              className={`badge font-semibold ${
                                diff.type === 'added'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : diff.type === 'removed'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-amber-100 text-amber-700'
                              }`}
                            >
                              {diff.type}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-xs text-slate-600">
                            {diff.changes && diff.changes.length > 0
                              ? `${diff.changes.length} field(s) changed`
                              : diff.row
                              ? Object.values(diff.row).slice(0, 3).join(' · ')
                              : '—'}
                          </td>
                          {diffMode === 'smart' && (
                            <td className="px-4 py-2.5 font-mono text-xs text-slate-500">
                              {diff.keyValue}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
}
