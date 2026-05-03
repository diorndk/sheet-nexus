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
import { Download } from 'lucide-react';

type JsonFormat = 'json' | 'jsonl';

export default function JsonPage() {
  const [sheet, setSheet] = useState<ParsedSheet | null>(null);
  const [format, setFormat] = useState<JsonFormat>('json');
  const [jsonOutput, setJsonOutput] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { parseFile, loading } = useFileParser();

  const handleFileSelect = async (file: File) => {
    const result = await parseFile(file);
    if (result) {
      setSheet(result);
      setError(null);
      setJsonOutput(null);

      // Validate headers
      const issues = validateHeaders(result.metadata.headers);
      if (issues.some((i) => i.severity === 'error')) {
        setError(`Header validation failed: ${issues.map((i) => i.message).join(', ')}`);
      }
    }
  };

  const handleGenerateJson = () => {
    if (!sheet) return;

    let result;
    if (format === 'json') {
      result = toJson(sheet.data, sheet.metadata.headers, { pretty: true });
    } else {
      result = toJsonLines(sheet.data, sheet.metadata.headers);
    }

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

    setSheet({
      ...sheet,
      data: newData,
      metadata: { ...sheet.metadata, headers: newHeaders },
    });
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
    <div className="min-h-screen bg-gray-50 pb-8">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {error && (
          <Alert type="error" title="Error" message={error} onClose={() => setError(null)} />
        )}

        {!sheet ? (
          <Card className="mx-auto max-w-2xl">
            <CardBody className="flex flex-col items-center gap-8 py-12">
              <FileUploader onFileSelect={handleFileSelect} loading={loading} />
            </CardBody>
          </Card>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Main Area */}
            <div className="lg:col-span-2 space-y-6">
              {/* Data Preview */}
              <Card>
                <CardHeader>
                  <h2 className="text-lg font-semibold text-gray-900">Data Preview</h2>
                </CardHeader>
                <CardBody>
                  <DataPreviewTable
                    data={sheet.data}
                    metadata={sheet.metadata}
                    onColumnRename={handleColumnRename}
                    onColumnRemove={handleColumnRemove}
                  />
                </CardBody>
              </Card>

              {/* JSON Output */}
              {jsonOutput && (
                <Card>
                  <CardHeader>
                    <h2 className="text-lg font-semibold text-gray-900">Generated JSON</h2>
                  </CardHeader>
                  <CardBody className="space-y-4">
                    <pre className="overflow-x-auto rounded bg-gray-900 p-4 text-sm text-gray-50">
                      <code>{jsonOutput}</code>
                    </pre>
                    <div className="flex gap-2">
                      <CopyButton text={jsonOutput} label="Copy JSON" />
                      <Button onClick={handleDownload} variant="outline" size="sm">
                        <Download className="h-4 w-4" />
                        Download
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <h3 className="font-semibold text-gray-900">Options</h3>
                </CardHeader>
                <CardBody className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Format</label>
                    <select
                      value={format}
                      onChange={(e) => setFormat(e.target.value as JsonFormat)}
                      className="input w-full rounded-lg border border-gray-300 bg-white px-3 py-2"
                    >
                      <option value="json">JSON Array</option>
                      <option value="jsonl">JSON Lines (JSONL)</option>
                    </select>
                  </div>

                  <Button onClick={handleGenerateJson} variant="primary" className="w-full">
                    Generate JSON
                  </Button>
                </CardBody>
              </Card>

              <Card>
                <CardHeader>
                  <h3 className="font-semibold text-gray-900">File Stats</h3>
                </CardHeader>
                <CardBody className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Rows:</span>
                    <span className="font-semibold">{sheet.metadata.rowCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Columns:</span>
                    <span className="font-semibold">{sheet.metadata.columnCount}</span>
                  </div>
                </CardBody>
              </Card>

              <Button
                onClick={() => setSheet(null)}
                variant="outline"
                className="w-full"
              >
                Upload New File
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
