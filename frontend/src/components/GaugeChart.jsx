import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const GaugeChart = ({ value, target, suffix = '%' }) => {
  const percentage = target > 0 ? Math.min(100, Math.max(0, (value / target) * 100)) : 0;
  
  let color = 'hsl(var(--destructive))'; // Red
  if (percentage >= 80) color = 'hsl(var(--success))'; // Green
  else if (percentage >= 50) color = 'hsl(var(--warning))'; // Yellow

  const data = [
    { name: 'Achieved', value: percentage },
    { name: 'Remaining', value: 100 - percentage },
  ];

  return (
    <div className="relative w-full h-40">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="100%"
            startAngle={180}
            endAngle={0}
            innerRadius="70%"
            outerRadius="100%"
            dataKey="value"
            stroke="none"
            cornerRadius={5}
            paddingAngle={2}
          >
            <Cell fill={color} />
            <Cell fill="hsl(var(--muted))" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
        <span className="text-3xl font-poppins font-bold text-[hsl(var(--secondary))]">
          {percentage.toFixed(1)}{suffix}
        </span>
      </div>
    </div>
  );
};

export default GaugeChart;