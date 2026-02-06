import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PlusIcon, TagIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import api from '../services/api';
import { CategoryCard } from '../components/molecules/CategoryCard';
import { CategoryFormModal, CategoryFormData } from '../components/organisms/CategoryFormModal';

interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  color: string;
  icon?: string;
  isActive: boolean;
}

const DEFAULT_CATEGORIES: CategoryFormData[] = [
  // รายจ่าย
  { name: 'อาหาร', type: 'expense', color: '#EF4444', icon: 'cake' },
  { name: 'เดินทาง', type: 'expense', color: '#F97316', icon: 'truck' },
  { name: 'ที่อยู่อาศัย', type: 'expense', color: '#F59E0B', icon: 'home' },
  { name: 'สาธารณูปโภค', type: 'expense', color: '#84CC16', icon: 'lightbulb' },
  { name: 'สื่อบันเทิง', type: 'expense', color: '#06B6D4', icon: 'film' },
  { name: 'ช้อปปิ้ง', type: 'expense', color: '#EC4899', icon: 'shopping_bag' },
  { name: 'สุขภาพ', type: 'expense', color: '#10B981', icon: 'heart' },
  { name: 'การศึกษา', type: 'expense', color: '#6366F1', icon: 'academic' },
  // รายรับ
  { name: 'เงินเดือน', type: 'income', color: '#10B981', icon: 'briefcase' },
  { name: 'โบนัส', type: 'income', color: '#3B82F6', icon: 'gift' },
  { name: 'การลงทุน', type: 'income', color: '#8B5CF6', icon: 'chart' },
];

export const CategoriesPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await api.get('/categories');
      return response.data;
    },
  });

  const categories: Category[] = data?.categories || [];

  const createMutation = useMutation({
    mutationFn: async (data: CategoryFormData) => {
      await api.post('/categories', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      handleCloseModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: CategoryFormData }) => {
      await api.put(`/categories/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      handleCloseModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });

  // Bulk create generic mutation
  const bulkCreateMutation = useMutation({
    mutationFn: async (items: CategoryFormData[]) => {
      // Execute in sequence to avoid hitting rate limits or complexities
      for (const item of items) {
        await api.post('/categories', item);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });

  const handleSubmit = (formData: CategoryFormData) => {
    if (editingCategory) {
      updateMutation.mutate({ id: editingCategory.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('คุณต้องการลบหมวดหมู่นี้หรือไม่?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
  };

  const handleAddDefaultCategories = () => {
    if (window.confirm('เพิ่มหมวดหมู่เริ่มต้น? (หากมีชื่อซ้ำอาจจะสร้างซ้ำ)')) {
      bulkCreateMutation.mutate(DEFAULT_CATEGORIES);
    }
  };

  const filteredCategories = categories.filter(cat => {
    if (cat.isActive === false) return false;
    if (filterType === 'all') return true;
    return cat.type === filterType;
  });

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">หมวดหมู่</h1>
          <p className="text-gray-500 mt-1">จัดการประเภทรายรับ-รายจ่ายของคุณ</p>
        </div>
        <div className="flex gap-2">
          {categories.length === 0 && (
            <button
              onClick={handleAddDefaultCategories}
              disabled={bulkCreateMutation.isPending}
              className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2.5 rounded-lg hover:bg-gray-200 transition-all font-medium"
            >
              {bulkCreateMutation.isPending ? (
                 <div className="animate-spin h-5 w-5 border-2 border-current border-t-transparent rounded-full" />
              ) : (
                <ArrowPathIcon className="h-5 w-5" />
              )}
              เพิ่มค่าเริ่มต้น
            </button>
          )}
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 font-medium"
          >
            <PlusIcon className="h-5 w-5" />
            เพิ่มหมวดหมู่
          </button>
        </div>
      </div>

      <div className="flex gap-4 mb-6 border-b border-gray-200 pb-1">
        <button
          onClick={() => setFilterType('all')}
          className={`pb-3 px-2 font-medium text-sm transition-colors relative ${
            filterType === 'all' ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          ทั้งหมด
          {filterType === 'all' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600" />}
        </button>
        <button
          onClick={() => setFilterType('expense')}
          className={`pb-3 px-2 font-medium text-sm transition-colors relative ${
            filterType === 'expense' ? 'text-red-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          รายจ่าย
          {filterType === 'expense' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-red-600" />}
        </button>
        <button
          onClick={() => setFilterType('income')}
          className={`pb-3 px-2 font-medium text-sm transition-colors relative ${
            filterType === 'income' ? 'text-green-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          รายรับ
          {filterType === 'income' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-green-600" />}
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-500">กำลังโหลดข้อมูล...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredCategories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
          
          {filteredCategories.length === 0 && (
            <div className="col-span-full py-16 text-center bg-white rounded-xl border-2 border-dashed border-gray-200">
              <div className="bg-gray-50 h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <TagIcon className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-1">
                {filterType === 'all' ? 'ยังไม่มีหมวดหมู่' : `ยังไม่มีหมวดหมู่${filterType === 'income' ? 'รายรับ' : 'รายจ่าย'}`}
              </h3>
              <p className="text-gray-500 mb-6">เริ่มต้นด้วยการเพิ่มหมวดหมู่หรือโหลดค่าเริ่มต้น</p>
              <div className="flex justify-center gap-3">
                 {categories.length === 0 && (
                   <button
                    onClick={handleAddDefaultCategories}
                    className="text-gray-600 hover:text-gray-800 font-medium px-4 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    โหลดค่าเริ่มต้น
                  </button>
                )}
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="text-indigo-600 hover:text-indigo-800 font-medium px-4 py-2 border border-indigo-100 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
                >
                  + เพิ่มเอง
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <CategoryFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        initialData={editingCategory ? {
          name: editingCategory.name,
          type: editingCategory.type,
          color: editingCategory.color,
          icon: editingCategory.icon
        } : undefined}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
};
