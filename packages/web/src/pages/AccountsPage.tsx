import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  PlusIcon, 
  WalletIcon, 
} from '@heroicons/react/24/outline';
import api from '../services/api';
import { AccountCard } from '../components/molecules/AccountCard';
import { AccountFormModal, AccountFormData } from '../components/organisms/AccountFormModal';

interface Account {
  id: string;
  name: string;
  type: 'checking' | 'savings' | 'credit_card' | 'cash';
  balance: number;
  currency: string;
  isActive: boolean;
}

export const AccountsPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['accounts'],
    queryFn: async () => {
      const response = await api.get('/accounts');
      return response.data;
    },
  });

  const accounts: Account[] = data?.accounts || [];

  const createMutation = useMutation({
    mutationFn: async (data: AccountFormData) => {
      await api.post('/accounts', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      handleCloseModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: AccountFormData }) => {
      await api.put(`/accounts/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      handleCloseModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/accounts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
    },
  });

  const handleSubmit = (formData: AccountFormData) => {
    if (editingAccount) {
      updateMutation.mutate({ id: editingAccount.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (account: Account) => {
    setEditingAccount(account);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('คุณต้องการลบบัญชีนี้หรือไม่? การลบจะทำให้ไม่เห็นรายการในบัญชีนี้ด้วย')) {
      deleteMutation.mutate(id);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingAccount(null);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">บัญชีของฉัน</h1>
          <p className="text-gray-500 mt-1">จัดการกระเป๋าเงินและบัญชีธนาคารของคุณ</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 font-medium"
        >
          <PlusIcon className="h-5 w-5" />
          เพิ่มบัญชี
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-500">กำลังโหลดข้อมูล...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {accounts.filter(acc => acc.isActive !== false).map((account) => (
            <AccountCard
              key={account.id}
              account={account}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
          
          {accounts.length === 0 && (
            <div className="col-span-full py-16 text-center bg-white rounded-xl border-2 border-dashed border-gray-200">
              <div className="bg-gray-50 h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <WalletIcon className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-1">ยังไม่มีบัญชี</h3>
              <p className="text-gray-500 mb-6">เริ่มต้นด้วยการเพิ่มบัญชีแรกของคุณ</p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="text-indigo-600 hover:text-indigo-800 font-medium hover:underline"
              >
                + เพิ่มบัญชี
              </button>
            </div>
          )}
        </div>
      )}

      {/* Modal Organism */}
      <AccountFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        initialData={editingAccount ? {
          name: editingAccount.name,
          type: editingAccount.type
        } : undefined}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
};
