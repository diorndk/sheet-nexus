'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Input } from '@/components/ui/Input';
import { FileUploader } from '@/components/shared/FileUploader';
import { DataPreviewTable } from '@/components/shared/DataPreviewTable';
import { CopyButton } from '@/components/shared/CopyButton';
import { useFileParser } from '@/hooks/useFileParser';
import { toCreateTableQuery, toInsertQuery, toProcedureCall, toPackageSpecification, toFunction } from '@/lib/converters/to-sql';
import { validateHeaders } from '@/lib/validators/header';
import { downloadFile } from '@/lib/utils/download';
import type { ParsedSheet } from '@/types/sheet';
import type { SqlDialect, SqlQueryType } from '@/types/sql';
import { Download } from 'lucide-react';

export default function SqlPage() {
  const [sheet, setSheet] = useState<ParsedSheet | null>(null);
  const [tableName, setTableName] = useState('my_table');
  const [procedureName, setProcedureName] = useState('my_procedure');
  const [packageName, setPackageName] = useState('my_package');
  const [functionName, setFunctionName] = useState('my_function');
  const [dialect, setDialect] = useState<SqlDialect>('mysql');
  const [queryType, setQueryType] = useState<SqlQueryType>('create');
  const [sqlQuery, setSqlQuery] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { parseFile, loading } = useFileParser();

  const handleFileSelect = async (file: File) => {
    const result = await parseFile(file);
    if (result) {
      setSheet(result);
      setError(null);
      setSqlQuery(null);

      const issues = validateHeaders(result.metadata.headers);
      if (issues.some((i) => i.severity === 'error')) {
        setError(`Header validation failed: ${issues.map((i) => i.message).join(', ')}`);
      }
    }
  };

  const handleGenerateQuery = () => {
    if (!sheet) return;

    let result;

    switch (queryType) {
      case 'create':
        result = toCreateTableQuery(sheet.data, sheet.metadata.headers, {
          tableName: tableName || 'my_table',
          dialect,
          ifNotExists: true,
        });
        break;

      case 'insert':
        result = toInsertQuery(sheet.data, sheet.metadata.headers, {
          tableName: tableName || 'my_table',
          dialect,
          useParameterized: false,
        });
        break;

      case 'procedure':
        result = toProcedureCall(sheet.data, sheet.metadata.headers, {
          procedureName: procedureName || 'my_procedure',
          dialect,
          headers: sheet.metadata.headers,
        });
        break;

      case 'package':
        if (dialect !== 'oracle') {
          setError('Package is only supported for Oracle SQL');
          return;
        }
        result = toPackageSpecification(sheet.metadata.headers, {
          packageName: packageName || 'my_package',
          procedureName: procedureName || 'my_procedure',
          dialect,
          headers: sheet.metadata.headers,
        });
        break;

      case 'function':
        result = toFunction(sheet.metadata.headers, {
          functionName: functionName || 'my_function',
          dialect,
          returnType: 'INT',
          headers: sheet.metadata.headers,
        });
        break;

      default:
        setError('Unknown query type');
        return;
    }

    if (result.success) {
      setSqlQuery(result.data.query);
      setError(null);
    } else {
      setError(result.error);
      setSqlQuery(null);
    }
  };

  const handleDownload = () => {
    if (!sqlQuery) return;
    downloadFile(sqlQuery, `${tableName || 'query'}-${queryType}.sql`, 'text/sql');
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
          <Alert type="error" title="Error" message={error} onClose={() => setError(null)} className="mb-6" />
        )}

        {!sheet ? (
          <Card className="mx-auto max-w-2xl">
            <CardBody className="flex flex-col items-center gap-8 py-12">
              <FileUploader onFileSelect={handleFileSelect} loading={loading} />
            </CardBody>
          </Card>
        ) : (
          <div className="grid gap-8 lg:grid-cols-4">
            <div className="lg:col-span-3 space-y-6">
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

              {sqlQuery && (
                <Card>
                  <CardHeader>
                    <h2 className="text-lg font-semibold text-gray-900">Generated SQL</h2>
                  </CardHeader>
                  <CardBody className="space-y-4">
                    <div className="overflow-x-auto rounded bg-gray-900 p-4">
                      <pre className="text-sm text-gray-50 font-mono">
                        <code>{sqlQuery}</code>
                      </pre>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <CopyButton text={sqlQuery} label="Copy SQL" />
                      <Button onClick={handleDownload} variant="outline" size="sm">
                        <Download className="h-4 w-4" />
                        Download
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              )}
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <h3 className="font-semibold text-gray-900">SQL Dialect</h3>
                </CardHeader>
                <CardBody className="space-y-3">
                  {['mysql', 'postgresql', 'oracle', 'mssql'].map((db) => (
                    <label key={db} className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="dialect"
                        value={db}
                        checked={dialect === db}
                        onChange={(e) => {
                          setDialect(e.target.value as SqlDialect);
                          setSqlQuery(null);
                        }}
                        className="h-4 w-4"
                      />
                      <span className="capitalize text-sm font-medium text-gray-700">
                        {db === 'mssql' ? 'SQL Server' : db.charAt(0).toUpperCase() + db.slice(1)}
                      </span>
                    </label>
                  ))}
                </CardBody>
              </Card>

              <Card>
                <CardHeader>
                  <h3 className="font-semibold text-gray-900">Query Type</h3>
                </CardHeader>
                <CardBody className="space-y-3">
                  {(['create', 'insert', 'procedure', 'package', 'function'] as SqlQueryType[]).map((type) => {
                    if (type === 'package' && dialect !== 'oracle') {
                      return null;
                    }

                    const labels: Record<SqlQueryType, string> = {
                      create: 'CREATE TABLE',
                      insert: 'INSERT INTO',
                      procedure: 'Procedure',
                      package: 'Package',
                      function: 'Function',
                    };

                    return (
                      <label key={type} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="queryType"
                          value={type}
                          checked={queryType === type}
                          onChange={(e) => {
                            setQueryType(e.target.value as SqlQueryType);
                            setSqlQuery(null);
                          }}
                          className="h-4 w-4"
                        />
                        <span className="text-sm font-medium text-gray-700">{labels[type]}</span>
                      </label>
                    );
                  })}
                </CardBody>
              </Card>

              <Card>
                <CardHeader>
                  <h3 className="font-semibold text-gray-900">Configuration</h3>
                </CardHeader>
                <CardBody className="space-y-4">
                  {(queryType === 'create' || queryType === 'insert') && (
                    <Input
                      label="Table Name"
                      value={tableName}
                      onChange={(e) => setTableName(e.target.value)}
                      placeholder="my_table"
                    />
                  )}

                  {queryType === 'procedure' && (
                    <Input
                      label="Procedure Name"
                      value={procedureName}
                      onChange={(e) => setProcedureName(e.target.value)}
                      placeholder="my_procedure"
                    />
                  )}

                  {queryType === 'package' && (
                    <>
                      <Input
                        label="Package Name"
                        value={packageName}
                        onChange={(e) => setPackageName(e.target.value)}
                        placeholder="my_package"
                      />
                      <Input
                        label="Procedure Name"
                        value={procedureName}
                        onChange={(e) => setProcedureName(e.target.value)}
                        placeholder="my_procedure"
                      />
                    </>
                  )}

                  {queryType === 'function' && (
                    <Input
                      label="Function Name"
                      value={functionName}
                      onChange={(e) => setFunctionName(e.target.value)}
                      placeholder="my_function"
                    />
                  )}

                  <Button
                    onClick={handleGenerateQuery}
                    variant="primary"
                    className="w-full"
                  >
                    Generate SQL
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
