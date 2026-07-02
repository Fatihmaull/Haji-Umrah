import React from 'react';
import { Inbox } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const DataTable = ({ 
  columns, 
  data, 
  loading, 
  emptyMessage = "Data tidak ditemukan",
  onRowClick
}) => {
  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-[hsl(var(--border))] shadow-sm overflow-hidden p-6 space-y-4">
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-[hsl(var(--border))] shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]">
              {columns.map((col, index) => (
                <th key={index} className="p-5 font-semibold text-sm whitespace-nowrap">
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-16 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-16 h-16 bg-[hsl(var(--muted))] rounded-full flex items-center justify-center mb-4">
                      <Inbox className="w-8 h-8 text-[hsl(var(--muted-foreground))]" />
                    </div>
                    <p className="text-[hsl(var(--muted-foreground))] font-medium">{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row, rowIndex) => (
                <tr 
                  key={row.id || rowIndex} 
                  className={`border-b border-[hsl(var(--border))] transition-colors ${onRowClick ? 'cursor-pointer hover:bg-[hsl(var(--muted))]/50' : 'hover:bg-[hsl(var(--background))]'}`}
                  onClick={() => onRowClick && onRowClick(row)}
                >
                  {columns.map((col, colIndex) => (
                    <td key={colIndex} className="p-5 text-sm text-[hsl(var(--foreground))]">
                      {col.render ? col.render(row) : row[col.accessor]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;