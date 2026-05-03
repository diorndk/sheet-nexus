'use client';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { SheetData, SheetMetadata } from '@/types/sheet';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';

export interface DataPreviewTableProps {
  data: SheetData;
  metadata: SheetMetadata;
  onColumnRename?: (oldName: string, newName: string) => void;
  onColumnRemove?: (columnName: string) => void;
  editable?: boolean;
}

export function DataPreviewTable({
  data,
  metadata,
  onColumnRename,
  onColumnRemove,
  editable = true,
}: DataPreviewTableProps) {
  const [editingColumn, setEditingColumn] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const handleRenameClick = (column: string) => {
    setEditingColumn(column);
    setEditValue(column);
  };

  const handleRenameSave = (oldName: string) => {
    if (editValue && editValue !== oldName && onColumnRename) {
      onColumnRename(oldName, editValue);
    }
    setEditingColumn(null);
  };

  // Show first 10 rows for preview
  const displayData = data.slice(0, 10);
  const hasMore = data.length > 10;

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            {metadata.headers.map((header) => (
              <th
                key={header}
                className="whitespace-nowrap px-4 py-3 text-left font-semibold text-gray-900"
              >
                {editingColumn === header ? (
                  <div className="flex items-center gap-2">
                    <Input
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="h-8 w-32"
                      autoFocus
                    />
                    <Button
                      size="sm"
                      onClick={() => handleRenameSave(header)}
                      variant="primary"
                    >
                      Save
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <span>{header}</span>
                    {editable && (
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleRenameClick(header)}
                          className="text-gray-400 hover:text-gray-600"
                          title="Rename column"
                        >
                          ✎
                        </button>
                        <button
                          onClick={() => onColumnRemove?.(header)}
                          className="text-gray-400 hover:text-red-600"
                          title="Remove column"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {displayData.map((row, idx) => (
            <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              {metadata.headers.map((header) => (
                <td key={`${idx}-${header}`} className="whitespace-nowrap px-4 py-2 text-gray-900">
                  {row[header] === null ? (
                    <span className="text-gray-400">NULL</span>
                  ) : (
                    String(row[header]).slice(0, 50)
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {hasMore && (
        <div className="border-t border-gray-200 bg-gray-50 px-4 py-3 text-center text-sm text-gray-600">
          Showing {displayData.length} of {data.length} rows
        </div>
      )}
    </div>
  );
}
