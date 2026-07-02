import React from 'react';
import { Search, Filter } from 'lucide-react';

const FilterBar = ({ 
  searchPlaceholder = "Cari data...", 
  searchValue, 
  onSearchChange,
  filters = [],
  actionButton
}) => {
  return (
    <div className="bg-white p-4 rounded-2xl border border-[hsl(var(--border))] shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center z-20 relative">
      <div className="relative w-full md:w-80">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
        <input 
          type="text"
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] focus:bg-white focus:ring-2 focus:ring-[hsl(var(--primary))] outline-none text-sm transition-all"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
        {filters.map((filter, index) => (
          <div key={index} className="relative flex-1 md:flex-none">
            <select
              value={filter.value}
              onChange={(e) => filter.onChange(e.target.value)}
              className="w-full md:w-auto appearance-none pl-10 pr-8 py-2.5 rounded-xl border border-[hsl(var(--border))] bg-white text-[hsl(var(--foreground))] text-sm font-medium focus:ring-2 focus:ring-[hsl(var(--primary))] outline-none cursor-pointer"
            >
              {filter.options.map((opt, i) => (
                <option key={i} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--primary))]" />
          </div>
        ))}

        {actionButton && (
          <div className="w-full md:w-auto mt-2 md:mt-0">
            {actionButton}
          </div>
        )}
      </div>
    </div>
  );
};

export default FilterBar;