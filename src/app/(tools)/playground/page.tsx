'use client';

import { useState, useMemo } from 'react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { FileUploader } from '@/components/shared/FileUploader';
import { useFileParser } from '@/hooks/useFileParser';
import type { ParsedSheet } from '@/types/sheet';
import {
  FlaskConical,
  RefreshCcw,
  Filter,
  Copy,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

const PAGE_SIZE = 25;

export default function PlaygroundPage() {
  const [sheet, setSheet] = useState<ParsedSheet | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Filter state: per-column text filter
  const [filters, setFilters] = useState<Record<string, string>>({});

  // Duplicate detection: which columns to check
  const [dupColumns, setDupColumns] = useState<string[]>([]);
  const [showDupOnly, setShowDupOnly] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);

  // Panel toggle on mobile
  const [filterOpen, setFilterOpen] = useState(false);
  const [dupOpen, setDupOpen] = useState(false);

  // Copy feedback
  const [copied, setCopied] = useState(false);

  const { parseFile, loading } = useFileParser();

  const handleFileSelect = async (file: File) => {
    const result = await parseFile(file);
    if (result) {
      setSheet(result);
      setError(null);
      setFilters({});
      setDupColumns([]);
      setShowDupOnly(false);
      setPage(1);
      setFilterOpen(true);
    }
  };

  // ── Derived: duplicate row indices ──────────────────────────────────────
  const duplicateKeys = useMemo(() => {
    if (!sheet || dupColumns.length === 0) return new Set<number>();
    const keyCount = new Map<string, number[]>();
    sheet.data.forEach((row, idx) => {
      const key = dupColumns.map((col) => String(row[col] ?? '')).join('||');
      const existing = keyCount.get(key) ?? [];
      existing.push(idx);
      keyCount.set(key, existing);
    });
    const dupeIndices = new Set<number>();
    keyCount.forEach((indices) => {
      if (indices.length > 1) indices.forEach((i) => dupeIndices.add(i));
    });
    return dupeIndices;
  }, [sheet, dupColumns]);

  const duplicateGroupCount = useMemo(() => {
    if (!sheet || dupColumns.length === 0) return 0;
    const keyCount = new Map<string, number>();
    sheet.data.forEach((row) => {
      const key = dupColumns.map((col) => String(row[col] ?? '')).join('||');
      keyCount.set(key, (keyCount.get(key) ?? 0) + 1);
    });
    let groups = 0;
    keyCount.forEach((count) => { if (count > 1) groups++; });
    return groups;
  }, [sheet, dupColumns]);

  // ── Derived: filtered + paginated data ──────────────────────────────────
  const filteredData = useMemo(() => {
    if (!sheet) return [];
    return sheet.data
      .map((row, originalIdx) => ({ row, originalIdx }))
      .filter(({ row, originalIdx }) => {
        // Column text filters
        const passesFilter = Object.entries(filters).every(([col, val]) => {
          if (!val) return true;
          return String(row[col] ?? '').toLowerCase().includes(val.toLowerCase());
        });
        // Dup-only mode
        const passesDup = showDupOnly ? duplicateKeys.has(originalIdx) : true;
        return passesFilter && passesDup;
      });
  }, [sheet, filters, duplicateKeys, showDupOnly]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
  const paginatedData = filteredData.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const activeFilters = Object.values(filters).filter(Boolean).length;

  const handleCopyCSV = () => {
    if (!sheet) return;
    const header = sheet.metadata.headers.join(',');
    const rows = filteredData
      .map(({ row }) =>
        sheet.metadata.headers.map((h) => `"${String(row[h] ?? '')}"`).join(',')
      )
      .join('\n');
    navigator.clipboard.writeText(`${header}\n${rows}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleDupColumn = (col: string) => {
    setDupColumns((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]
    );
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({});
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* ── Page Header ── */}
      <div className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-rose-500 shadow-sm">
              <FlaskConical className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">
                Spreadsheet Playground
              </h1>
              <p className="text-xs text-slate-500">Filter & find duplicates in your data</p>
            </div>
          </div>
          {sheet && (
            <div className="flex items-center gap-2">
              {/* Mobile panel toggles */}
              <button
                onClick={() => { setFilterOpen((o) => !o); setDupOpen(false); }}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium shadow-sm transition-colors lg:hidden ${
                  filterOpen
                    ? 'border-orange-300 bg-orange-50 text-orange-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Filter className="h-3.5 w-3.5" />
                Filter{activeFilters > 0 && ` (${activeFilters})`}
              </button>
              <button
                onClick={() => { setDupOpen((o) => !o); setFilterOpen(false); }}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium shadow-sm transition-colors lg:hidden ${
                  dupOpen
                    ? 'border-rose-300 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                Dupes
              </button>
              <Button
                onClick={() => { setSheet(null); setFilters({}); setDupColumns([]); }}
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

      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
        {error && (
          <Alert type="error" title="Error" message={error} onClose={() => setError(null)} className="mb-5" />
        )}

        {!sheet ? (
          /* ── Upload state ── */
          <div className="mx-auto max-w-xl">
            <Card>
              <CardBody className="flex flex-col items-center gap-6 py-14">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-rose-500 shadow-lg">
                  <FlaskConical className="h-8 w-8 text-white" />
                </div>
                <div className="text-center">
                  <h2 className="text-lg font-bold text-slate-900">Upload your spreadsheet</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Filter by any column and find duplicate rows
                  </p>
                </div>
                <FileUploader onFileSelect={handleFileSelect} loading={loading} />
              </CardBody>
            </Card>
          </div>
        ) : (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
            {/* ── LEFT: Main Table ── */}
            <div className="flex min-w-0 flex-1 flex-col gap-4">
              {/* Stats bar */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="rounded-full bg-white border border-slate-200 px-3 py-1 font-medium text-slate-700">
                  {filteredData.length.toLocaleString()} / {sheet.data.length.toLocaleString()} rows
                </span>
                {duplicateKeys.size > 0 && (
                  <button
                    onClick={() => { setShowDupOnly((v) => !v); setPage(1); }}
                    className={`flex items-center gap-1.5 rounded-full border px-3 py-1 font-medium transition-colors ${
                      showDupOnly
                        ? 'border-rose-300 bg-rose-100 text-rose-700'
                        : 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
                    }`}
                  >
                    <AlertTriangle className="h-3 w-3" />
                    {duplicateKeys.size} duplicate rows ({duplicateGroupCount} groups)
                    {showDupOnly && ' — showing only'}
                  </button>
                )}
                {activeFilters > 0 && (
                  <button
                    onClick={clearFilters}
                    className="flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 font-medium text-orange-600 hover:bg-orange-100"
                  >
                    <X className="h-3 w-3" />
                    Clear {activeFilters} filter{activeFilters > 1 ? 's' : ''}
                  </button>
                )}
                <button
                  onClick={handleCopyCSV}
                  className="ml-auto flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-600 hover:bg-slate-50"
                >
                  {copied ? (
                    <><CheckCheck className="h-3 w-3 text-emerald-600" />Copied!</>
                  ) : (
                    <><Copy className="h-3 w-3" />Copy as CSV</>
                  )}
                </button>
              </div>

              {/* Table */}
              <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="w-10 border-r border-slate-100 px-3 py-2.5 text-center text-xs font-semibold text-slate-400">
                          #
                        </th>
                        {sheet.metadata.headers.map((header) => (
                          <th
                            key={header}
                            className="whitespace-nowrap px-4 py-2.5 text-left text-xs font-semibold text-slate-700"
                          >
                            <div className="flex flex-col gap-1.5">
                              <span>{header}</span>
                              {/* Inline filter input */}
                              <input
                                type="text"
                                value={filters[header] ?? ''}
                                onChange={(e) => {
                                  setFilters((f) => ({ ...f, [header]: e.target.value }));
                                  setPage(1);
                                }}
                                placeholder="Filter…"
                                className="w-full min-w-[80px] rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-normal text-slate-700 placeholder-slate-300 focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-400/30"
                              />
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paginatedData.length === 0 ? (
                        <tr>
                          <td
                            colSpan={sheet.metadata.headers.length + 1}
                            className="py-12 text-center text-sm text-slate-400"
                          >
                            No rows match the current filters
                          </td>
                        </tr>
                      ) : (
                        paginatedData.map(({ row, originalIdx }, tableIdx) => {
                          const isDupe = duplicateKeys.has(originalIdx);
                          return (
                            <tr
                              key={originalIdx}
                              className={`transition-colors ${
                                isDupe
                                  ? 'bg-rose-50/70 hover:bg-rose-100/70'
                                  : tableIdx % 2 === 0
                                  ? 'bg-white hover:bg-slate-50/70'
                                  : 'bg-slate-50/40 hover:bg-slate-100/60'
                              }`}
                            >
                              <td className="border-r border-slate-100 px-3 py-2 text-center text-xs text-slate-300 tabular-nums">
                                {originalIdx + 1}
                              </td>
                              {sheet.metadata.headers.map((header) => {
                                const isFilteredCol = !!filters[header];
                                const cellValue = String(row[header] ?? '');
                                const filterVal = filters[header] ?? '';
                                // Highlight matching text
                                let displayContent: React.ReactNode = cellValue || (
                                  <span className="text-slate-300">—</span>
                                );
                                if (isFilteredCol && filterVal && cellValue) {
                                  const idx = cellValue.toLowerCase().indexOf(filterVal.toLowerCase());
                                  if (idx !== -1) {
                                    displayContent = (
                                      <>
                                        {cellValue.slice(0, idx)}
                                        <mark className="rounded bg-orange-200 px-0.5 text-orange-900">
                                          {cellValue.slice(idx, idx + filterVal.length)}
                                        </mark>
                                        {cellValue.slice(idx + filterVal.length)}
                                      </>
                                    );
                                  }
                                }
                                return (
                                  <td
                                    key={header}
                                    className={`max-w-[200px] truncate whitespace-nowrap px-4 py-2 text-slate-800 ${
                                      isDupe && dupColumns.includes(header)
                                        ? 'font-medium text-rose-700'
                                        : ''
                                    }`}
                                    title={cellValue}
                                  >
                                    {displayContent}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-3">
                    <span className="text-xs text-slate-500">
                      Page {page} of {totalPages} ({filteredData.length} rows)
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let p: number;
                        if (totalPages <= 5) p = i + 1;
                        else if (page <= 3) p = i + 1;
                        else if (page >= totalPages - 2) p = totalPages - 4 + i;
                        else p = page - 2 + i;
                        return (
                          <button
                            key={p}
                            onClick={() => setPage(p)}
                            className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                              p === page
                                ? 'bg-orange-500 text-white'
                                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {p}
                          </button>
                        );
                      })}
                      <button
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </Card>
            </div>

            {/* ── RIGHT: Filter + Duplicate panels ── */}
            <div
              className={`flex flex-col gap-4 lg:sticky lg:top-4 lg:w-72 lg:shrink-0 ${
                filterOpen || dupOpen ? 'flex' : 'hidden lg:flex'
              }`}
            >
              {/* Column Filters */}
              <Card>
                <CardHeader className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-orange-500" />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Column Filters
                    </h3>
                  </div>
                  {activeFilters > 0 && (
                    <button
                      onClick={clearFilters}
                      className="text-xs font-medium text-orange-600 hover:text-orange-700"
                    >
                      Clear all
                    </button>
                  )}
                </CardHeader>
                <CardBody className="space-y-3 max-h-80 overflow-y-auto scrollbar-thin">
                  {sheet.metadata.headers.map((header) => (
                    <div key={header} className="space-y-1">
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {header}
                      </label>
                      <input
                        type="text"
                        value={filters[header] ?? ''}
                        onChange={(e) => {
                          setFilters((f) => ({ ...f, [header]: e.target.value }));
                          setPage(1);
                        }}
                        placeholder={`Filter by ${header}…`}
                        className="input text-xs"
                      />
                    </div>
                  ))}
                </CardBody>
              </Card>

              {/* Duplicate Finder */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-rose-500" />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Find Duplicates
                    </h3>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Select columns to check for duplicate values
                  </p>
                </CardHeader>
                <CardBody className="space-y-2">
                  <div className="max-h-48 space-y-1.5 overflow-y-auto scrollbar-thin">
                    {sheet.metadata.headers.map((header) => (
                      <label
                        key={header}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 transition-colors ${
                          dupColumns.includes(header)
                            ? 'bg-rose-50 text-rose-700'
                            : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={dupColumns.includes(header)}
                          onChange={() => toggleDupColumn(header)}
                          className="h-4 w-4 accent-rose-600"
                        />
                        <span className="truncate text-sm font-medium">{header}</span>
                      </label>
                    ))}
                  </div>

                  {dupColumns.length > 0 && (
                    <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                      {duplicateKeys.size > 0 ? (
                        <>
                          <div className="rounded-xl bg-rose-50 p-3 text-center">
                            <p className="text-lg font-bold text-rose-700">{duplicateKeys.size}</p>
                            <p className="text-xs text-rose-500">duplicate rows</p>
                            <p className="text-[11px] text-rose-400">in {duplicateGroupCount} groups</p>
                          </div>
                          <button
                            onClick={() => { setShowDupOnly((v) => !v); setPage(1); }}
                            className={`w-full rounded-xl border py-2 text-xs font-semibold transition-colors ${
                              showDupOnly
                                ? 'border-rose-300 bg-rose-100 text-rose-700'
                                : 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
                            }`}
                          >
                            {showDupOnly ? 'Show all rows' : 'Show duplicates only'}
                          </button>
                        </>
                      ) : (
                        <div className="rounded-xl bg-emerald-50 p-3 text-center">
                          <p className="text-sm font-semibold text-emerald-700">✓ No duplicates found</p>
                          <p className="text-xs text-emerald-500">in selected columns</p>
                        </div>
                      )}
                    </div>
                  )}

                  {dupColumns.length === 0 && (
                    <p className="py-2 text-center text-xs text-slate-400">
                      Select at least one column above to start checking
                    </p>
                  )}
                </CardBody>
              </Card>

              {/* File Info */}
              <Card>
                <CardHeader>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    File Info
                  </h3>
                </CardHeader>
                <CardBody className="space-y-2 text-sm">
                  {[
                    { label: 'Total rows', value: sheet.data.length.toLocaleString() },
                    { label: 'Columns', value: sheet.metadata.columnCount },
                    { label: 'Filtered', value: filteredData.length.toLocaleString() },
                    { label: 'Duplicates', value: duplicateKeys.size > 0 ? duplicateKeys.size : '—' },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between">
                      <span className="text-slate-500">{label}</span>
                      <span className="font-semibold text-slate-900">{value}</span>
                    </div>
                  ))}
                </CardBody>
              </Card>

              <Button
                onClick={() => { setSheet(null); setFilters({}); setDupColumns([]); setShowDupOnly(false); }}
                variant="ghost"
                size="sm"
                className="w-full"
              >
                <RefreshCcw className="h-3.5 w-3.5" />
                Upload New File
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
