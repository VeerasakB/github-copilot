import React, { useState, useEffect } from 'react';
import { CategoryTypeSelector } from '../molecules/CategoryTypeSelector';
import { availableIcons, getIcon } from '../../utils/icons';

interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CategoryFormData) => void;
  initialData?: CategoryFormData;
  isSubmitting?: boolean;
}

export interface CategoryFormData {
  name: string;
  type: 'income' | 'expense';
  color: string;
  icon?: string;
}

const COLORS = [
  '#EF4444', '#F97316', '#F59E0B', '#84CC16', '#10B981', 
  '#06B6D4', '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899', 
  '#64748B', '#000000'
];

export const CategoryFormModal: React.FC<CategoryFormModalProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  initialData, 
  isSubmitting 
}) => {
  const [formData, setFormData] = useState<CategoryFormData>({
    name: '',
    type: 'expense',
    color: '#EF4444',
    icon: 'shopping_bag'
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({ 
        name: '', 
        type: 'expense', 
        color: '#EF4444',
        icon: 'shopping_bag' 
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const SelectedIcon = getIcon(formData.icon);

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm transition-opacity">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all h-[80vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 flex-shrink-0">
          <h2 className="text-xl font-bold text-gray-800">
            {initialData ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่ใหม่'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body - Scrollable */}
        <div className="p-6 overflow-y-auto flex-1">
          <form id="categoryForm" onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">ประเภท</label>
              <CategoryTypeSelector 
                value={formData.type} 
                onChange={(value) => setFormData({ ...formData, type: value })} 
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">ชื่อหมวดหมู่</label>
              <div className="flex gap-3">
                <div 
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-white shadow-sm flex-shrink-0"
                  style={{ backgroundColor: formData.color }}
                >
                  <SelectedIcon className="h-6 w-6" />
                </div>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                  placeholder="เช่น อาหาร, เงินเดือน, ค่าเดินทาง"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">สี</label>
              <div className="flex flex-wrap gap-2">
                {COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setFormData({ ...formData, color })}
                    className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${
                      formData.color === color ? 'border-gray-400 scale-110 shadow-sm' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">ไอคอน</label>
              <div className="grid grid-cols-6 gap-2 h-40 overflow-y-auto p-2 border border-gray-100 rounded-lg bg-gray-50">
                {availableIcons.map((iconName) => {
                  const Icon = getIcon(iconName);
                  return (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() => setFormData({ ...formData, icon: iconName })}
                      className={`p-2 rounded-lg flex items-center justify-center transition-all ${
                        formData.icon === iconName 
                          ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-indigo-500' 
                          : 'text-gray-500 hover:bg-white hover:shadow-sm'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </button>
                  );
                })}
              </div>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex-shrink-0 flex gap-3">
          <button
            type="submit"
            form="categoryForm"
            disabled={isSubmitting}
            className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-indigo-200 transition-all"
          >
            {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 bg-white text-gray-700 py-2.5 rounded-lg font-medium border border-gray-200 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200 transition-all"
          >
            ยกเลิก
          </button>
        </div>
      </div>
    </div>
  );
};
