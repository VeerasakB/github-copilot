import React from 'react';
import { Card } from '../atoms/Card';

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: 'primary' | 'success' | 'info' | 'warning' | 'danger';
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color }) => {
  const borderColors = {
    primary: 'border-l-blue-500',
    success: 'border-l-green-500',
    info: 'border-l-cyan-500',
    warning: 'border-l-yellow-500',
    danger: 'border-l-red-500',
  };

  const textColors = {
    primary: 'text-blue-500',
    success: 'text-green-500',
    info: 'text-cyan-500',
    warning: 'text-yellow-500',
    danger: 'text-red-500',
  };

  return (
    <Card className={`h-full py-4 border-l-4 ${borderColors[color]}`}>
      <div className="px-4">
        <div className="flex items-center justify-between">
          <div>
            <div className={`text-xs font-bold uppercase mb-1 ${textColors[color]}`}>
              {title}
            </div>
            <div className="text-xl font-bold text-gray-800">
              {value}
            </div>
          </div>
          <div className="col-auto">
            <div className={`text-2xl text-gray-300`}>
              {icon}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
