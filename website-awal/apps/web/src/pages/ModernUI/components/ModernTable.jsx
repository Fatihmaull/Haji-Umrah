import React from 'react';
import { cn } from '@/lib/utils';

const ModernTable = ({ columns, data, className }) => {
  return (
    <div className={cn("w-full overflow-hidden rounded-2xl border border-[hsl(var(--border-light))] bg-[hsl(var(--card-bg))]", className)}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-[hsl(var(--text-secondary))] uppercase bg-[hsl(var(--bg-light))] border-b border-[hsl(var(--border-light))]">
            <tr>
              {columns.map((col, i) => (
                <th key={i} className="px-6 py-4 font-semibold tracking-wider">
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[hsl(var(--border-light))]">
            {data.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-[hsl(var(--bg-light))]/50 transition-colors duration-150">
                {columns.map((col, colIndex) => (
                  <td key={colIndex} className="px-6 py-4 whitespace-nowrap text-[hsl(var(--text-primary))]">
                    {col.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ModernTable;