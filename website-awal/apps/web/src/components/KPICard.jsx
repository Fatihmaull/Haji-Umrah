import React from 'react';
import { motion } from 'framer-motion';

const KPICard = ({ colorScheme = 'blue', icon: Icon, title, value, subtitle, transactionCount }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`card-base card-hover card-colored-${colorScheme} flex flex-col justify-between`}
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="font-bold text-[16px] leading-tight">
          {title}
        </h3>
        {Icon && (
          <div className="w-10 h-10 rounded-lg bg-white/60 flex items-center justify-center text-xl shadow-sm">
            {typeof Icon === 'string' ? Icon : <Icon className="w-5 h-5" />}
          </div>
        )}
      </div>

      <div className="mt-auto">
        <p className="font-bold text-[32px] leading-tight mb-2">
          {value}
        </p>
        
        {subtitle && (
          <p className="text-[14px] font-medium text-[#475569]">
            {subtitle}
          </p>
        )}
        
        {transactionCount && (
          <p className="text-[14px] text-[#64748B] mt-0.5">
            {transactionCount}
          </p>
        )}
      </div>
    </motion.div>
  );
};

export default KPICard;