import React from 'react';
import { ArrowDownCircleIcon, ArrowUpCircleIcon } from '@heroicons/react/24/outline';

interface CategoryTypeSelectorProps {
  value: 'income' | 'expense';
  onChange: (value: 'income' | 'expense') => void;
  disabled?: boolean;
}

export const CategoryTypeSelector: React.FC<CategoryTypeSelectorProps> = ({ value, onChange, disabled }) => {
  return (
    <div className="flex bg-gray-100 p-1 rounded-lg">
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange('expense')}
        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${
          value === 'expense'
            ? 'bg-white text-red-600 shadow-sm'
            : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        <ArrowDownCircleIcon className="h-5 w-5" />
        รายจ่าย
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange('income')}
        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${
          value === 'income'
            ? 'bg-white text-green-600 shadow-sm'
            : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        <ArrowUpCircleIcon className="h-5 w-5" />
        รายรับ
      </button>
    </div>
  );
};
