import React from 'react';

const DashboardCardComponent = ({ 
  title, 
  value, 
  icon: Icon, 
  variant = 'blue', 
  description, 
  onClick, 
  children 
}) => {
  return (
    <div 
      className={`dashboard-card dashboard-card-${variant}`} 
      onClick={onClick}
      role={onClick ? 'button' : 'region'}
      tabIndex={onClick ? 0 : undefined}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1 pr-4">
          <h3 className="dashboard-card-title">{title}</h3>
          {value && (
            <p className="text-2xl md:text-3xl font-bold text-gray-900 mt-2 mb-1">
              {value}
            </p>
          )}
          {description && (
            <p className="dashboard-card-value mt-1">{description}</p>
          )}
        </div>
        {Icon && (
          <div className={`dashboard-card-icon dashboard-card-icon-${variant}`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
      {children && (
        <div className="mt-4 pt-4 border-t border-black/5">
          {children}
        </div>
      )}
    </div>
  );
};

export default DashboardCardComponent;