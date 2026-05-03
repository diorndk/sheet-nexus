'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Input } from '@/components/ui/Input';
import { FileUploader } from '@/components/shared/FileUploader';
import { CopyButton } from '@/components/shared/CopyButton';
import { useFileParser } from '@/hooks/useFileParser';
import { smartDiff, rowByRowDiff, detectKeyColumnCandidates, checkColumnMismatch } from '@/lib/diff/core';
import { downloadFile } from '@/lib/utils/download';
import type { ParsedSheet, SheetData } from '@/types/sheet';
import type { DiffMode, DiffResult } from '@/types/diff';
import { Download } from 'lucide-react';

interface FileState {
  sheet: ParsedSheet | null;
  name: string;
}

export default function DiffPage() {
  const [oldFile, setOldFile] = useState<FileState>({ sheet: null, name: 'File 1' });
  const [newFile, setNewFile] = useState<FileState>({ sheet: null, name: 'File 2' });
  const [diffMode, setDiffMode] = useState<DiffMode>('smart');
  const [keyColumn, setKeyColumn] = useState<string>('');
  const [diffResult, setDiffResult] = useState<DiffResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { parseFile, loading: parseLoading } = useFileParser();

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

    let result;
    if (diffMode === 'smart') {
      result = smartDiff(
        oldFile.sheet.data,
        newFile.sheet.data,
        oldFile.sheet.metadata.headers,
        newFile.sheet.metadata.headers,
        keyColumn
      );
    } else {
      result = rowByRowDiff(
        oldFile.sheet.data,
        newFile.sheet.data,
        oldFile.sheet.metadata.headers,
        newFile.sheet.metadata.headers
      );
    }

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
    const oldCandidates = detectKeyColumnCandidates(oldFile.sheet.data, oldFile.sheet.metadata.headers);
    const newCandidates = detectKeyColumnCandidates(newFile.sheet.data, newFile.sheet.metadata.headers);
    return oldCandidates.filter((c) => newCandidates.includes(c));
  };

  const exportDiffAsJson = () => {
    if (!diffResult) return;
    const json = JSON.stringify(diffResult, null, 2);
    downloadFile(json, 'diff-result.json', 'application/json');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {error && (
          <Alert type="error" title="Error" message={error} onClose={() => setError(null)} />
        )}

        {/* File Upload Section */}
        {(!oldFile.sheet || !newFile.sheet) && (
          <div className="grid gap-8 md:grid-cols-2">
            {/* Old File */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-gray-900">Original File</h2>
              </CardHeader>
              <CardBody className="flex flex-col gap-4">
                {oldFile.sheet ? (
                  <>
                    <div className="rounded bg-green-50 p-4">
                      <p className="text-sm font-semibold text-green-900">{oldFile.name}</p>
                      <p className="text-xs text-green-700">
                        {oldFile.sheet.metadata.rowCount} rows, {oldFile.sheet.metadata.columnCount} columns
                      </p>
                    </div>
                    <Button
                      onClick={() => setOldFile({ sheet: null, name: '' })}
                      variant="outline"
                      size="sm"
                    >
                      Change File
                    </Button>
                  </>
                ) : (
                  <FileUploader
                    onFileSelect={(file) => handleFileSelect(file, 'old')}
                    loading={loading}
                  />
                )}
              </CardBody>
            </Card>

            {/* New File */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-gray-900">Updated File</h2>
              </CardHeader>
              <CardBody className="flex flex-col gap-4">
                {newFile.sheet ? (
                  <>
                    <div className="rounded bg-blue-50 p-4">
                      <p className="text-sm font-semibold text-blue-900">{newFile.name}</p>
                      <p className="text-xs text-blue-700">
                        {newFile.sheet.metadata.rowCount} rows, {newFile.sheet.metadata.columnCount} columns
                      </p>
                    </div>
                    <Button
                      onClick={() => setNewFile({ sheet: null, name: '' })}
                      variant="outline"
                      size="sm"
                    >
                      Change File
                    </Button>
                  </>
                ) : (
                  <FileUploader
                    onFileSelect={(file) => handleFileSelect(file, 'new')}
                    loading={loading}
                  />
                )}
              </CardBody>
            </Card>
          </div>
        )}

        {/* Diff Configuration */}
        {oldFile.sheet && newFile.sheet && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-gray-900">Diff Configuration</h2>
              </CardHeader>
              <CardBody className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Diff Mode</label>
                  <select
                    value={diffMode}
                    onChange={(e) => {
                      setDiffMode(e.target.value as DiffMode);
                      setKeyColumn('');
                      setDiffResult(null);
                    }}
                    className="input w-full rounded-lg border border-gray-300 bg-white px-3 py-2"
                  >
                    <option value="smart">Smart Diff (Key-Based)</option>
                    <option value="row-by-row">Row-by-Row Diff</option>
                  </select>
                </div>

                {diffMode === 'smart' && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Key Column</label>
                    <select
                      value={keyColumn}
                      onChange={(e) => setKeyColumn(e.target.value)}
                      className="input w-full rounded-lg border border-gray-300 bg-white px-3 py-2"
                    >
                      <option value="">Select key column...</option>
                      {getKeyCandidates().map((col) => (
                        <option key={col} value={col}>
                          {col}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <Button onClick={handleRunDiff} variant="primary" className="md:col-span-2">
                  Run Diff
                </Button>
              </CardBody>
            </Card>

            {/* Diff Results */}
            {diffResult && (
              <Card>
                <CardHeader>
                  <h2 className="text-lg font-semibold text-gray-900">Diff Results</h2>
                </CardHeader>
                <CardBody className="space-y-6">
                  {/* Summary */}
                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="rounded bg-blue-50 p-4">
                      <p className="text-sm text-blue-600">Total Changes</p>
                      <p className="text-2xl font-bold text-blue-900">{diffResult.summary.total}</p>
                    </div>
                    <div className="rounded bg-green-50 p-4">
                      <p className="text-sm text-green-600">Added</p>
                      <p className="text-2xl font-bold text-green-900">{diffResult.summary.added}</p>
                    </div>
                    <div className="rounded bg-red-50 p-4">
                      <p className="text-sm text-red-600">Removed</p>
                      <p className="text-2xl font-bold text-red-900">{diffResult.summary.removed}</p>
                    </div>
                    <div className="rounded bg-yellow-50 p-4">
                      <p className="text-sm text-yellow-600">Modified</p>
                      <p className="text-2xl font-bold text-yellow-900">{diffResult.summary.modified}</p>
                    </div>
                  </div>

                  {/* Detailed Changes */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-900">Detailed Changes</h3>
                    <div className="overflow-x-auto rounded border border-gray-200">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-200 bg-gray-50">
                            <th className="px-4 py-2 text-left">Type</th>
                            <th className="px-4 py-2 text-left">Details</th>
                            {diffMode === 'smart' && <th className="px-4 py-2 text-left">Key Value</th>}
                          </tr>
                        </thead>
                        <tbody>
                          {diffResult.diffs.slice(0, 20).map((diff, idx) => (
                            <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                              <td className="px-4 py-2">
                                <span
                                  className={`inline-block rounded px-2 py-1 text-xs font-semibold ${
                                    diff.type === 'added'
                                      ? 'bg-green-100 text-green-900'
                                      : diff.type === 'removed'
                                        ? 'bg-red-100 text-red-900'
                                        : 'bg-yellow-100 text-yellow-900'
                                  }`}
                                >
                                  {diff.type.toUpperCase()}
                                </span>
                              </td>
                              <td className="px-4 py-2 text-xs">
                                {diff.changes && diff.changes.length > 0
                                  ? `${diff.changes.length} field(s) changed`
                                  : diff.row
                                    ? Object.values(diff.row).slice(0, 2).join(' | ')
                                    : '-'}
                              </td>
                              {diffMode === 'smart' && (
                                <td className="px-4 py-2 text-xs font-mono">{diff.keyValue}</td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {diffResult.diffs.length > 20 && (
                      <p className="text-sm text-gray-600">
                        Showing 20 of {diffResult.diffs.length} changes
                      </p>
                    )}
                  </div>

                  {/* Export */}
                  <div className="flex gap-2">
                    <CopyButton
                      text={JSON.stringify(diffResult, null, 2)}
                      label="Copy Result"
                    />
                    <Button
                      onClick={exportDiffAsJson}
                      variant="outline"
                      size="sm"
                    >
                      <Download className="h-4 w-4" />
                      Export JSON
                    </Button>
                  </div>
                </CardBody>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
