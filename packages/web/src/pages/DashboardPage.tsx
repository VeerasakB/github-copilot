import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  CalendarIcon, 
  CurrencyDollarIcon, 
  ClipboardDocumentListIcon, 
  ChatBubbleLeftEllipsisIcon 
} from '@heroicons/react/24/outline';
import api from '../services/api';
import { StatCard } from '../components/molecules/StatCard';
import { Card } from '../components/atoms/Card';

interface Transaction {
  id: string;
  account_id: string;
  category_id: string;
  amount: number;
  date: string;
  description: string;
  type: 'income' | 'expense';
  account_name?: string;
  category_name?: string;
  category_color?: string;
}

interface Account {
  id: string;
  name: string;
  type: string;
  balance: number;
}

interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  color: string;
  icon?: string;
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
  }).format(amount / 100);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const DashboardPage: React.FC = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [formData, setFormData] = useState({
    accountId: '',
    categoryId: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
    type: 'expense' as 'income' | 'expense',
  });

  const queryClient = useQueryClient();

  // Fetch transactions
  const { data: transactionsData, isLoading: loadingTransactions } = useQuery({
    queryKey: ['transactions'],
    queryFn: async () => {
      const response = await api.get('/transactions');
      return response.data;
    },
  });

  // Fetch accounts
  const { data: accountsData } = useQuery({
    queryKey: ['accounts'],
    queryFn: async () => {
      const response = await api.get('/accounts');
      return response.data;
    },
  });

  // Fetch categories
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await api.get('/categories');
      return response.data;
    },
  });

  const accounts: Account[] = accountsData?.accounts || [];
  const categories: Category[] = categoriesData?.categories || [];
  const transactions: Transaction[] = transactionsData?.data || [];

  // Calculate summary
  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
  const thisMonthTransactions = transactions.filter((t) => {
    const date = new Date(t.date);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  });
  const monthlyIncome = thisMonthTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const monthlyExpense = thisMonthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  // Filter categories by type
  const filteredCategories = categories.filter((cat) => cat.type === formData.type);

  // Create transaction mutation
  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await api.post('/transactions', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      resetForm();
      setIsFormOpen(false);
    },
  });

  // Update transaction mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await api.put(`/transactions/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      resetForm();
      setIsFormOpen(false);
      setEditingTransaction(null);
    },
  });

  // Delete transaction mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/transactions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
    },
  });

  const resetForm = () => {
    setFormData({
      accountId: '',
      categoryId: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      description: '',
      type: 'expense',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // ...existing code...
    const payload = {
      accountId: formData.accountId,
      categoryId: formData.categoryId,
      amount: parseFloat(formData.amount),
      date: formData.date,
      description: formData.description,
      type: formData.type,
    };

    if (editingTransaction) {
      updateMutation.mutate({ id: editingTransaction.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setFormData({
      accountId: transaction.account_id,
      categoryId: transaction.category_id,
      amount: (transaction.amount / 100).toString(),
      date: transaction.date,
      description: transaction.description,
      type: transaction.type,
    });
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('คุณต้องการลบรายการนี้หรือไม่?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleCancel = () => {
    setIsFormOpen(false);
    setEditingTransaction(null);
    resetForm();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>
      
      {/* Summary Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="ยอดเงินรวม (Total Balance)" 
          value={formatCurrency(totalBalance)}
          color="primary"
          icon={<CurrencyDollarIcon className="h-8 w-8" />}
        />
        <StatCard 
          title="รายรับเดือนนี้ (Monthly Income)" 
          value={formatCurrency(monthlyIncome)}
          color="success"
          icon={<CalendarIcon className="h-8 w-8" />}
        />
        <StatCard 
          title="รายจ่ายเดือนนี้ (Monthly Expense)" 
          value={formatCurrency(monthlyExpense)}
          color="danger" // Using danger for expense
          icon={<ClipboardDocumentListIcon className="h-8 w-8" />}
        />
        <StatCard 
          title="เงินออมสุทธิ (Net Savings)" 
          value={formatCurrency(monthlyIncome - monthlyExpense)}
          color="warning"
          icon={<ChatBubbleLeftEllipsisIcon className="h-8 w-8" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Transactions List Area - spans full width for now unless we add charts */}
        <div className="lg:col-span-12">
          <Card className="mb-4">
            <div className="py-3 px-6 border-b border-gray-200 flex justify-between items-center bg-gray-50 rounded-t-lg">
              <h6 className="m-0 font-bold text-indigo-700">รายการล่าสุด</h6>
              <button
                onClick={() => setIsFormOpen(true)}
                className="bg-indigo-600 text-white px-3 py-1.5 rounded-md text-sm hover:bg-indigo-700 shadow-sm transition-colors"
              >
                + เพิ่มรายการ
              </button>
            </div>
            
            <div className="p-0">
               {/* Transactions List */}
               {loadingTransactions ? (
                <div className="p-8 text-center text-gray-500">กำลังโหลด...</div>
              ) : transactions.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  ยังไม่มีรายการ คลิก "เพิ่มรายการ" เพื่อเริ่มต้น
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          วันที่
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          รายละเอียด
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          หมวดหมู่
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          บัญชี
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          จำนวนเงิน
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          จัดการ
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {transactions.map((transaction) => (
                        <tr key={transaction.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 border-l-4" style={{ borderLeftColor: transaction.type === 'income' ? '#10B981' : '#EF4444' }}>
                            {formatDate(transaction.date)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">{transaction.description}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span
                              className="px-2 py-1 rounded-full text-xs font-medium inline-flex items-center"
                              style={{
                                backgroundColor: transaction.category_color + '20',
                                color: transaction.category_color,
                              }}
                            >
                              <span className="w-2 h-2 rounded-full mr-1" style={{ backgroundColor: transaction.category_color }}></span>
                              {transaction.category_name}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {transaction.account_name}
                          </td>
                          <td
                            className={`px-6 py-4 whitespace-nowrap text-sm text-right font-bold ${
                              transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                            }`}
                          >
                            {transaction.type === 'income' ? '+' : '-'}
                            {formatCurrency(transaction.amount)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() => handleEdit(transaction)}
                              className="text-indigo-600 hover:text-indigo-900 mr-3"
                            >
                              แก้ไข
                            </button>
                            <button
                              onClick={() => handleDelete(transaction.id)}
                              className="text-red-600 hover:text-red-900"
                              disabled={deleteMutation.isPending}
                            >
                              ลบ
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

       {/* Transaction Form Modal - kept same logic but updated container classes if needed */}
       {isFormOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl transform transition-all">
              <h2 className="text-xl font-bold mb-4 text-gray-800 border-b pb-2">
                {editingTransaction ? 'แก้ไขรายการ' : 'เพิ่มรายการใหม่'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ประเภท</label>
                  <div className="flex gap-4 p-1 bg-gray-100 rounded-lg">
                    <label className="flex-1 text-center cursor-pointer">
                      <input
                        type="radio"
                        name="type"
                        value="income"
                        checked={formData.type === 'income'}
                        onChange={(e) => setFormData({ ...formData, type: 'income', categoryId: '' })}
                        className="sr-only"
                      />
                      <div className={`py-2 rounded-md text-sm font-medium transition-colors ${formData.type === 'income' ? 'bg-green-500 text-white shadow' : 'text-gray-500 hover:text-gray-900'}`}>
                        รายรับ
                      </div>
                    </label>
                    <label className="flex-1 text-center cursor-pointer">
                      <input
                        type="radio"
                        name="type"
                        value="expense"
                        checked={formData.type === 'expense'}
                        onChange={(e) => setFormData({ ...formData, type: 'expense', categoryId: '' })}
                        className="sr-only"
                      />
                      <div className={`py-2 rounded-md text-sm font-medium transition-colors ${formData.type === 'expense' ? 'bg-red-500 text-white shadow' : 'text-gray-500 hover:text-gray-900'}`}>
                        รายจ่าย
                      </div>
                    </label>
                  </div>
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">จำนวนเงิน (บาท)</label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">฿</span>
                    </div>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      className="w-full pl-7 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                {/* Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">วันที่</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* Account */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">บัญชี</label>
                  <select
                    required
                    value={formData.accountId}
                    onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">เลือกบัญชี</option>
                    {accounts.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.name} ({formatCurrency(account.balance)})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">หมวดหมู่</label>
                  <select
                    required
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">เลือกหมวดหมู่</option>
                    {filteredCategories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.icon} {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">รายละเอียด</label>
                  <textarea
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    rows={3}
                    placeholder="ระบุรายละเอียด..."
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-3 pt-4 border-t mt-4">
                  <button
                    type="submit"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    className="flex-1 bg-indigo-600 text-white py-2 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 shadow-sm"
                  >
                    {(createMutation.isPending || updateMutation.isPending)
                      ? 'กำลังบันทึก...'
                      : editingTransaction
                      ? 'บันทึกการแก้ไข'
                      : 'เพิ่มรายการ'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="flex-1 bg-white text-gray-700 py-2 rounded-md border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-400"
                  >
                    ยกเลิก
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
    </div>
  );
};
