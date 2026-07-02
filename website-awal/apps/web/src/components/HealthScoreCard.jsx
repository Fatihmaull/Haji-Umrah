import React from 'react';
import { motion } from 'framer-motion';

const HealthScoreCard = ({ title, score, breakdown }) => {
  const getColor = (val) => {
    if (val >= 75) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (val >= 50) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const colorClass = getColor(score);

  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className={`p-6 rounded-3xl border ${colorClass} transition-all`}
    >
      <h3 className="text-sm font-bold uppercase tracking-wider opacity-80 mb-2">{title}</h3>
      <div className="text-5xl font-serif font-bold mb-4">{score}<span className="text-2xl opacity-50">/100</span></div>
      
      {breakdown && (
        <div className="space-y-2 mt-4 pt-4 border-t border-current/10">
          {breakdown.map((item, idx) => (
            <div key={idx} className="flex justify-between text-sm font-medium">
              <span className="opacity-80">{item.label}</span>
              <span>{item.value}/25</span>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default HealthScoreCard;