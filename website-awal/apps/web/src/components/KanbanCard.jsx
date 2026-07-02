import React from 'react';
import { motion } from 'framer-motion';
import { GripVertical, Edit2, Trash2, ArrowRight } from 'lucide-react';

const KanbanCard = ({ item, onDragStart, onEdit, onDelete, onMove }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      draggable
      onDragStart={(e) => onDragStart(e, item.id)}
      className="bg-white p-4 rounded-xl border border-[hsl(var(--border))] shadow-sm hover:shadow-md transition-all cursor-grab active:cursor-grabbing group relative"
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <GripVertical className="w-4 h-4 text-[hsl(var(--muted-foreground))] opacity-50 group-hover:opacity-100" />
          <h4 className="font-bold text-sm text-[hsl(var(--secondary))]">{item.nama}</h4>
        </div>
      </div>
      
      <div className="pl-6 space-y-2">
        <div className="inline-block px-2 py-1 bg-[hsl(var(--muted))] rounded-md text-xs font-medium text-[hsl(var(--muted-foreground))]">
          {item.paket}
        </div>
        
        {item.catatan && (
          <p className="text-xs text-[hsl(var(--muted-foreground))] line-clamp-2">
            {item.catatan}
          </p>
        )}
        
        <div className="flex items-center justify-between pt-3 mt-2 border-t border-[hsl(var(--border))]">
          <span className="text-[10px] text-[hsl(var(--muted-foreground))]">
            {new Date(item.created).toLocaleDateString('id-ID')}
          </span>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={() => onEdit(item)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md">
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => onDelete(item.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-md">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => onMove(item)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-md">
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default KanbanCard;