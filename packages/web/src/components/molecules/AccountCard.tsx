import React from 'react';
import { Card } from '../atoms/Card';
import { 
  PencilSquareIcon, 
  TrashIcon,
  WalletIcon, 
  CreditCardIcon, 
  BuildingLibraryIcon, 
  BanknotesIcon
} from '@heroicons/react/24/outline';
import { formatCurrency, getTypeLabel } from '../../utils/format';

interface Account {
  id: string;
  name: string;
  type: 'checking' | 'savings' | 'credit_card' | 'cash';
  balance: number;
  currency: string;
  isActive: boolean;
}

interface AccountCardProps {
  account: Account;
  onEdit: (account: Account) => void;
  onDelete: (id: string) => void;
}

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'cash': return <BanknotesIcon className="h-6 w-6" />;
    case 'savings': return <BuildingLibraryIcon className="h-6 w-6" />;
    case 'checking': return <WalletIcon className="h-6 w-6" />;
    case 'credit_card': return <CreditCardIcon className="h-6 w-6" />;
    default: return <WalletIcon className="h-6 w-6" />;
  }
};

const getTypeStyles = (type: string) => {
  switch (type) {
    case 'credit_card': return { bg: 'bg-red-50', text: 'text-red-600', bar: 'bg-red-500', hoverBtn: 'hover:bg-red-50 hover:text-red-600' };
    case 'savings': return { bg: 'bg-blue-50', text: 'text-blue-600', bar: 'bg-blue-500', hoverBtn: 'hover:bg-blue-50 hover:text-blue-600' };
    case 'checking': return { bg: 'bg-purple-50', text: 'text-purple-600', bar: 'bg-purple-500', hoverBtn: 'hover:bg-purple-50 hover:text-purple-600' };
    default: return { bg: 'bg-green-50', text: 'text-green-600', bar: 'bg-green-500', hoverBtn: 'hover:bg-green-50 hover:text-green-600' };
  }
};

export const AccountCard: React.FC<AccountCardProps> = ({ account, onEdit, onDelete }) => {
  const styles = getTypeStyles(account.type);

  return (
    <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-200">
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className={`p-3 rounded-xl ${styles.bg} ${styles.text}`}>
            {getTypeIcon(account.type)}
          </div>
          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button 
              onClick={() => onEdit(account)}
              className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
              title="แก้ไข"
            >
              <PencilSquareIcon className="h-5 w-5" />
            </button>
            <button 
              onClick={() => onDelete(account.id)}
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
              title="ลบ"
            >
              <TrashIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
        
        <h3 className="text-gray-900 font-bold text-lg mb-1">{account.name}</h3>
        <p className="text-sm text-gray-500 mb-4">{getTypeLabel(account.type)}</p>
        
        <div className="text-2xl font-bold text-gray-900">
          {formatCurrency(account.balance)}
        </div>
      </div>
      <div className={`h-1.5 w-full absolute bottom-0 ${styles.bar}`} />
    </Card>
  );
};
