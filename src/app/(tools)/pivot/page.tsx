'use client';

import { useState, useMemo } from 'react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { FileUploader } from '@/components/shared/FileUploader';
import { useFileParser } from '@/hooks/useFileParser';
import type { ParsedSheet, CellValue } from '@/types/sheet';
import { LayoutGrid, RefreshCcw, Settings2 } from 'lucide-react';

type AggFunc = 'count' | 'sum' | 'avg' | 'min' | 'max';

const AGG_LABELS: Record<AggFunc, string> = {
  count: 'COUNT',
  sum: 'SUM',
  avg: 'AVG',
  min: 'MIN',
  max: 'MAX',
};

function aggregate(values: CellValue[], func: AggFunc): string {
  const nums = values.map(Number).filter((n) => !isNaN(n));
  if (func === 'count') return String(values.filter((v) => v !== null && v !== undefined && v !== '').length);
  if (nums.length === 0) return '—';
  if (func === 'sum') return String(nums.reduce((a, b) => a + b, 0));
  if (func === 'avg') return (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2);
  if (func === 'min') return String(Math.min(...nums));
  if (func === 'max') return String(Math.max(...nums));
  return '—';
}

export default function PivotPage() {
  const [sheet, setSheet] = useState<ParsedSheet | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [configOpen, setConfigOpen] = useState(false);
  const [rowCol, setRowCol] = useState<string>('');
  const [valueCol, setValueCol] = useState<string>('');
  const [aggFunc, setAggFunc] = useState<AggFunc>('count');

  const { parseFile, loading } = useFileParser();

  const handleFileSelect = async (file: File) => {
    const result = await parseFile(file);
    if (result) {
      setSheet(result);
      setError(null);
      setConfigOpen(true);
      setRowCol(result.metadata.headers[0] ?? '');
      setValueCol(result.metadata.headers[1] ?? result.metadata.headers[0] ?? '');
    }
  };

  // Build pivot table
  const pivotResult = useMemo(() => {
    if (!sheet || !rowCol || !valueCol) return null;
    const groups = new Map<string, CellValue[]>();
    sheet.data.forEach((row) => {
      const key = String(row[rowCol] ?? '(empty)');
      const val = row[valueCol];
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(val ?? null);
    });
    return Array.from(groups.entries())
      .map(([key, vals]) => ({ key, result: aggregate(vals, aggFunc), count: vals.length }))
      .sort((a, b) => {
        const na = Number(a.result), nb = Number(b.result);
        if (!isNaN(na) && !isNaN(nb)) return nb - na;
        return a.key.localeCompare(b.key);
      });
  }, [sheet, rowCol, valueCol, aggFunc]);

  const total = pivotResult
    ? aggFunc === 'count'
      ? String(pivotResult.reduce((s, r) => s + Number(r.result), 0))
      : '—'
    : null;

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <div className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-sm">
              <LayoutGrid className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">Pivot Table</h1>
              <p className="text-xs text-slate-500">Summarize data by group — count, sum, avg, min, max</p>
            </div>
          </div>
          {sheet && (
            <div className="flex items-center gap-2">
              <button onClick={() => setConfigOpen((o) => !o)}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium shadow-sm transition-colors lg:hidden ${configOpen ? 'border-amber-300 bg-amber-50 text-amber-700' : 'border-slate-200 bg-white text-slate-600'}`}>
                <Settings2 className="h-3.5 w-3.5" />Config
              </button>
              <Button onClick={() => setSheet(null)} variant="outline" size="sm" className="hidden sm:inline-flex">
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
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg">
                  <LayoutGrid className="h-8 w-8 text-white" />
                </div>
                <div className="text-center">
                  <h2 className="text-lg font-bold text-slate-900">Upload your spreadsheet</h2>
                  <p className="mt-1 text-sm text-slate-500">Group and aggregate your data without Excel formulas</p>
                </div>
                <FileUploader onFileSelect={handleFileSelect} loading={loading} />
              </CardBody>
            </Card>
          </div>
        ) : (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
            {/* Pivot result */}
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              {pivotResult && pivotResult.length > 0 ? (
                <Card>
                  <CardHeader className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        {AGG_LABELS[aggFunc]} of <span className="text-amber-700">{valueCol}</span> by <span className="text-amber-700">{rowCol}</span>
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-400">{pivotResult.length} groups · {sheet.data.length} total rows</p>
                    </div>
                  </CardHeader>
                  <CardBody className="overflow-x-auto p-0">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50">
                          <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-600">{rowCol}</th>
                          <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-600">Row Count</th>
                          <th className="px-4 py-2.5 text-right text-xs font-semibold text-amber-700">{AGG_LABELS[aggFunc]}({valueCol})</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {pivotResult.map((r, i) => (
                          <tr key={r.key} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'}>
                            <td className="px-4 py-2.5 font-medium text-slate-800">{r.key}</td>
                            <td className="px-4 py-2.5 text-right text-slate-500 tabular-nums">{r.count}</td>
                            <td className="px-4 py-2.5 text-right font-semibold text-amber-700 tabular-nums">{r.result}</td>
                          </tr>
                        ))}
                      </tbody>
                      {total && (
                        <tfoot>
                          <tr className="border-t-2 border-slate-200 bg-slate-100">
                            <td className="px-4 py-2.5 font-bold text-slate-700">Total</td>
                            <td className="px-4 py-2.5 text-right font-bold text-slate-700 tabular-nums">{sheet.data.length}</td>
                            <td className="px-4 py-2.5 text-right font-bold text-amber-800 tabular-nums">{total}</td>
                          </tr>
                        </tfoot>
                      )}
                    </table>
                  </CardBody>
                </Card>
              ) : (
                <Card>
                  <CardBody className="py-16 text-center text-slate-400">
                    <LayoutGrid className="mx-auto mb-3 h-10 w-10 opacity-30" />
                    <p className="text-sm">Configure the pivot settings on the right to get started</p>
                  </CardBody>
                </Card>
              )}
            </div>

            {/* Config */}
            <div className={`flex flex-col gap-4 lg:sticky lg:top-4 lg:w-72 lg:shrink-0 ${configOpen ? 'flex' : 'hidden lg:flex'}`}>
              <Card>
                <CardHeader><h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Group By (Row)</h3></CardHeader>
                <CardBody className="max-h-48 space-y-1 overflow-y-auto scrollbar-thin">
                  {sheet.metadata.headers.map((h) => (
                    <label key={h} className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition-colors ${rowCol === h ? 'bg-amber-50 text-amber-700' : 'text-slate-700 hover:bg-slate-50'}`}>
                      <input type="radio" name="rowCol" value={h} checked={rowCol === h}
                        onChange={() => setRowCol(h)} className="h-4 w-4 accent-amber-500" />
                      <span className="truncate text-sm font-medium">{h}</span>
                    </label>
                  ))}
                </CardBody>
              </Card>

              <Card>
                <CardHeader><h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Value Column</h3></CardHeader>
                <CardBody className="max-h-48 space-y-1 overflow-y-auto scrollbar-thin">
                  {sheet.metadata.headers.map((h) => (
                    <label key={h} className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition-colors ${valueCol === h ? 'bg-amber-50 text-amber-700' : 'text-slate-700 hover:bg-slate-50'}`}>
                      <input type="radio" name="valueCol" value={h} checked={valueCol === h}
                        onChange={() => setValueCol(h)} className="h-4 w-4 accent-amber-500" />
                      <span className="truncate text-sm font-medium">{h}</span>
                    </label>
                  ))}
                </CardBody>
              </Card>

              <Card>
                <CardHeader><h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Aggregation</h3></CardHeader>
                <CardBody className="space-y-1">
                  {(Object.keys(AGG_LABELS) as AggFunc[]).map((fn) => (
                    <label key={fn} className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition-colors ${aggFunc === fn ? 'bg-amber-50 text-amber-700' : 'text-slate-700 hover:bg-slate-50'}`}>
                      <input type="radio" name="aggFunc" value={fn} checked={aggFunc === fn}
                        onChange={() => setAggFunc(fn)} className="h-4 w-4 accent-amber-500" />
                      <span className="text-sm font-semibold">{AGG_LABELS[fn]}</span>
                    </label>
                  ))}
                </CardBody>
              </Card>

              <Button onClick={() => setSheet(null)} variant="ghost" size="sm" className="w-full">
                <RefreshCcw className="h-3.5 w-3.5" />Upload New File
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
