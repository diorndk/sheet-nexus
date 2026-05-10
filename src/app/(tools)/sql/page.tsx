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
import {
  toCreateTableQuery,
  toInsertQuery,
  toProcedureCall,
  toPackageSpecification,
  toFunction,
} from '@/lib/converters/to-sql';
import { validateHeaders } from '@/lib/validators/header';
import { downloadFile } from '@/lib/utils/download';
import type { ParsedSheet } from '@/types/sheet';
import type { SqlDialect, SqlQueryType } from '@/types/sql';
import { Download, Database, RefreshCcw, Settings2 } from 'lucide-react';
import type { NamingConvention } from '@/lib/validators/header';

const DIALECTS: { value: SqlDialect; label: string }[] = [
  { value: 'mysql', label: 'MySQL' },
  { value: 'postgresql', label: 'PostgreSQL' },
  { value: 'oracle', label: 'Oracle' },
  { value: 'mssql', label: 'SQL Server' },
];

const QUERY_TYPES: { value: SqlQueryType; label: string }[] = [
  { value: 'create', label: 'CREATE TABLE' },
  { value: 'insert', label: 'INSERT INTO' },
  { value: 'procedure', label: 'Procedure Call' },
  { value: 'package', label: 'Package (Oracle)' },
  { value: 'function', label: 'Function' },
];

export default function SqlPage() {
  const [sheet, setSheet] = useState<ParsedSheet | null>(null);
  const [tableName, setTableName] = useState('my_table');
  const [procedureName, setProcedureName] = useState('my_procedure');
  const [packageName, setPackageName] = useState('my_package');
  const [functionName, setFunctionName] = useState('my_function');
  const [dialect, setDialect] = useState<SqlDialect>('mysql');
  const [queryType, setQueryType] = useState<SqlQueryType>('create');
  const [alsoInsert, setAlsoInsert] = useState(false);
  const [namingConvention, setNamingConvention] = useState<NamingConvention>('snake_case');
  const [sqlQuery, setSqlQuery] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [configOpen, setConfigOpen] = useState(false);

  const { parseFile, loading } = useFileParser();

  const handleFileSelect = async (file: File) => {
    const result = await parseFile(file);
    if (result) {
      setSheet(result);
      setError(null);
      setSqlQuery(null);
      setConfigOpen(true); // auto-show config on mobile after upload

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
      case 'create': {
        result = toCreateTableQuery(sheet.data, sheet.metadata.headers, {
          tableName: tableName || 'my_table',
          dialect,
          ifNotExists: true,
          namingConvention,
        });
        if (result.success && alsoInsert && sheet.data.length > 0) {
          const insertResult = toInsertQuery(sheet.data, sheet.metadata.headers, {
            tableName: tableName || 'my_table',
            dialect,
            useParameterized: false,
            namingConvention,
          });
          if (insertResult.success) {
            result = {
              success: true,
              data: {
                ...result.data,
                query: `${result.data.query}\n\n-- INSERT data\n${insertResult.data.query}`,
              },
            };
          }
        }
        break;
      }
      case 'insert':
        result = toInsertQuery(sheet.data, sheet.metadata.headers, {
          tableName: tableName || 'my_table',
          dialect,
          useParameterized: false,
          namingConvention,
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
      setError(result.error ?? 'Unknown error');
      setSqlQuery(null);
    }
  };

  const handleDownload = () => {
    if (!sqlQuery) return;
    const suffix = queryType === 'create' && alsoInsert ? 'create-insert' : queryType;
    downloadFile(sqlQuery, `${tableName || 'query'}-${suffix}.sql`, 'text/sql');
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
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-sm">
              <Database className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">Excel → SQL</h1>
              <p className="text-xs text-slate-500">Generate SQL queries from your spreadsheet</p>
            </div>
          </div>
          {sheet && (
            <div className="flex items-center gap-2">
              {/* Mobile config toggle */}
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
          /* ── Upload state ── */
          <div className="mx-auto max-w-xl">
            <Card>
              <CardBody className="flex flex-col items-center gap-6 py-14">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg">
                  <Database className="h-8 w-8 text-white" />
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
          /* ── Sheet loaded state ── */
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
            {/* ── LEFT: Data + Output ── */}
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              {/* Data Preview */}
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

              {/* Generated SQL */}
              {sqlQuery && (
                <Card>
                  <CardHeader className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-slate-900">Generated SQL</h2>
                    <div className="flex items-center gap-2">
                      <CopyButton text={sqlQuery} label="Copy" />
                      <Button onClick={handleDownload} variant="outline" size="sm">
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </Button>
                    </div>
                  </CardHeader>
                  <CardBody className="p-0">
                    <div className="overflow-x-auto rounded-b-2xl bg-slate-900 p-5">
                      <pre className="text-xs font-mono leading-relaxed text-slate-100 sm:text-sm">
                        <code>{sqlQuery}</code>
                      </pre>
                    </div>
                  </CardBody>
                </Card>
              )}
            </div>

            {/* ── RIGHT: Config panel ── */}
            {/* On mobile: shown below (conditionally), on desktop: sticky sidebar */}
            <div
              className={`flex flex-col gap-4 lg:sticky lg:top-4 lg:w-72 lg:shrink-0 ${
                configOpen ? 'block' : 'hidden lg:flex'
              }`}
            >
              {/* Dialect */}
              <Card>
                <CardHeader>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    SQL Dialect
                  </h3>
                </CardHeader>
                <CardBody className="space-y-2">
                  {DIALECTS.map((db) => (
                    <label
                      key={db.value}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition-colors ${
                        dialect === db.value ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="dialect"
                        value={db.value}
                        checked={dialect === db.value}
                        onChange={(e) => {
                          setDialect(e.target.value as SqlDialect);
                          setSqlQuery(null);
                        }}
                        className="h-4 w-4 accent-indigo-600"
                      />
                      <span className="text-sm font-medium">{db.label}</span>
                    </label>
                  ))}
                </CardBody>
              </Card>

              {/* Query Type */}
              <Card>
                <CardHeader>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Query Type
                  </h3>
                </CardHeader>
                <CardBody className="space-y-2">
                  {QUERY_TYPES.filter(
                    (t) => !(t.value === 'package' && dialect !== 'oracle')
                  ).map((type) => (
                    <label
                      key={type.value}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition-colors ${
                        queryType === type.value ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="queryType"
                        value={type.value}
                        checked={queryType === type.value}
                        onChange={(e) => {
                          setQueryType(e.target.value as SqlQueryType);
                          setSqlQuery(null);
                        }}
                        className="h-4 w-4 accent-indigo-600"
                      />
                      <span className="text-sm font-medium">{type.label}</span>
                    </label>
                  ))}
                </CardBody>
              </Card>

              {/* Configuration */}
              <Card>
                <CardHeader>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Configuration
                  </h3>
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

                  {/* Also INSERT checkbox — shown when CREATE is selected and file has data */}
                  {queryType === 'create' && sheet && sheet.data.length > 0 && (
                    <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                      alsoInsert
                        ? 'border-indigo-200 bg-indigo-50'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}>
                      <input
                        type="checkbox"
                        checked={alsoInsert}
                        onChange={(e) => {
                          setAlsoInsert(e.target.checked);
                          setSqlQuery(null);
                        }}
                        className="mt-0.5 h-4 w-4 accent-indigo-600"
                      />
                      <div>
                        <p className={`text-sm font-medium ${
                          alsoInsert ? 'text-indigo-700' : 'text-slate-700'
                        }`}>
                          Also generate INSERT INTO
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          Appends INSERT statements for all {sheet.data.length} data rows
                        </p>
                      </div>
                    </label>
                  )}

                  {/* Column Naming Convention — for CREATE and INSERT */}
                  {(queryType === 'create' || queryType === 'insert') && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Column Naming
                      </p>
                      {([
                        { value: 'snake_case', label: 'snake_case', example: 'first_name' },
                        { value: 'camelCase', label: 'camelCase', example: 'firstName' },
                      ] as const).map((opt) => (
                        <label
                          key={opt.value}
                          className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition-colors ${
                            namingConvention === opt.value
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="namingConvention"
                            value={opt.value}
                            checked={namingConvention === opt.value}
                            onChange={() => {
                              setNamingConvention(opt.value);
                              setSqlQuery(null);
                            }}
                            className="h-4 w-4 accent-indigo-600"
                          />
                          <span className="text-sm font-medium">{opt.label}</span>
                          <code className="ml-auto rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                            {opt.example}
                          </code>
                        </label>
                      ))}
                    </div>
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

                  <Button onClick={handleGenerateQuery} variant="primary" className="w-full">
                    Generate SQL
                  </Button>

                  <Button
                    onClick={() => {
                      setSheet(null);
                      setSqlQuery(null);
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
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
