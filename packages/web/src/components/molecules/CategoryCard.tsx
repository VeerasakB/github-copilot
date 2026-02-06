import React from 'react';
import { Card } from '../atoms/Card';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';
import { getIcon } from '../../utils/icons';

interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  color: string;
  icon?: string;
  isActive: boolean;
}

interface CategoryCardProps {
  category: Category;
  onEdit: (category: Category) => void;
  onDelete: (id: string) => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({ category, onEdit, onDelete }) => {
  const IconComponent = getIcon(category.icon);
  const isExpense = category.type === 'expense';
  const bgColor = isExpense ? 'bg-red-50' : 'bg-green-50';
  const textColor = isExpense ? 'text-red-600' : 'text-green-600';
  const borderColor = isExpense ? 'border-red-100' : 'border-green-100';

  return (
    <Card className={`group relative overflow-hidden transition-all hover:shadow-md border ${borderColor}`}>
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div 
            className={`p-3 rounded-full ${bgColor} ${textColor}`}
            style={category.color && category.color !== '#000000' ? { 
              backgroundColor: `${category.color}20`, 
              color: category.color 
            } : {}}
          >
            <IconComponent className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{category.name}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full ${isExpense ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              {isExpense ? 'รายจ่าย' : 'รายรับ'}
            </span>
          </div>
        </div>

        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => onEdit(category)}
            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
          >
            <PencilSquareIcon className="h-4 w-4" />
          </button>
          <button 
            onClick={() => onDelete(category.id)}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      <div 
        className="absolute bottom-0 left-0 h-1 w-full" 
        style={{ backgroundColor: category.color || (isExpense ? '#ef4444' : '#22c55e') }} 
      />
    </Card>
  );
};
