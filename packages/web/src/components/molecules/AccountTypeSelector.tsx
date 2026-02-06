import React from 'react';
import { 
  WalletIcon, 
  CreditCardIcon, 
  BuildingLibraryIcon, 
  BanknotesIcon 
} from '@heroicons/react/24/outline';

interface AccountTypeSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

const accountTypes = [
  { value: 'cash', label: 'เงินสด', icon: <BanknotesIcon className="h-6 w-6" /> },
  { value: 'savings', label: 'บัญชีออมทรัพย์', icon: <BuildingLibraryIcon className="h-6 w-6" /> },
  { value: 'checking', label: 'บัญชีฝากประจำ/กระแสรายวัน', icon: <WalletIcon className="h-6 w-6" /> },
  { value: 'credit_card', label: 'บัตรเครดิต', icon: <CreditCardIcon className="h-6 w-6" /> },
];

export const AccountTypeSelector: React.FC<AccountTypeSelectorProps> = ({ value, onChange }) => {
  return (
    <div className="grid grid-cols-2 gap-3">
      {accountTypes.map((type) => (
        <label 
          key={type.value}
          className={`flex flex-col items-center p-4 border rounded-lg cursor-pointer transition-all ${
            value === type.value 
              ? 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-500 shadow-sm' 
              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
          }`}
        >
          <input
            type="radio"
            name="type"
            value={type.value}
            checked={value === type.value}
            onChange={(e) => onChange(e.target.value)}
            className="sr-only"
          />
          <div className={`mb-2 ${value === type.value ? 'text-indigo-600' : 'text-gray-400'}`}>
            {type.icon}
          </div>
          <span className="text-sm font-medium text-center">{type.label}</span>
        </label>
      ))}
    </div>
  );
};
