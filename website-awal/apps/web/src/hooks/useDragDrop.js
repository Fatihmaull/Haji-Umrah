import { useState } from 'react';

export function useDragDrop(onDropCallback) {
  const [isDragging, setIsDragging] = useState(false);
  const [draggedItemId, setDraggedItemId] = useState(null);

  const handleDragStart = (e, id) => {
    setIsDragging(true);
    setDraggedItemId(id);
    e.dataTransfer.setData('text/plain', id);
    e.dataTransfer.effectAllowed = 'move';
    
    // Add custom drag image if needed
    const el = e.target;
    setTimeout(() => {
      el.classList.add('opacity-50');
    }, 0);
  };

  const handleDragEnd = (e) => {
    setIsDragging(false);
    setDraggedItemId(null);
    e.target.classList.remove('opacity-50');
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add('bg-accent/10', 'ring-2', 'ring-primary/20');
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('bg-accent/10', 'ring-2', 'ring-primary/20');
  };

  const handleDrop = (e, columnId) => {
    e.preventDefault();
    e.currentTarget.classList.remove('bg-accent/10', 'ring-2', 'ring-primary/20');
    
    const itemId = e.dataTransfer.getData('text/plain');
    if (itemId && onDropCallback) {
      onDropCallback(itemId, columnId);
    }
    
    setIsDragging(false);
    setDraggedItemId(null);
  };

  return {
    isDragging,
    draggedItemId,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDragEnter,
    handleDragLeave,
    handleDrop
  };
}