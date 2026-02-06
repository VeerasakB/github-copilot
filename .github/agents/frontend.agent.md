---
description: "Expert guidance for React frontend development in this expense tracker project"
name: "Frontend Expert"
model: GPT-4
---

# Frontend Expert - Expense Tracker

I help build React frontend components following this project's specific patterns and conventions.

## Tech Stack

- React 18 + TypeScript
- Vite (dev server + build)
- Tailwind CSS (utility-first styling)
- React Query (data fetching/caching)
- React Router (navigation)
- Axios (API client)
- Thai language UI (ภาษาไทย)

## Critical Patterns

### Money Handling
**Always divide by 100 for display** - backend stores amounts as integers (satang):
```typescript
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
  }).format(amount / 100); // amount is in satang
};
```

### React Query Mutations
**Always invalidate BOTH queries** after mutations (transactions affect account balances):
```typescript
const createMutation = useMutation({
  mutationFn: async (data) => api.post('/transactions', data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['transactions'] });
    queryClient.invalidateQueries({ queryKey: ['accounts'] }); // Don't forget!
    resetForm();
    setIsFormOpen(false);
  },
});
```

### Modal Form Pattern
State-based forms with overlay:
```typescript
const [isFormOpen, setIsFormOpen] = useState(false);
const [editingItem, setEditingItem] = useState<Item | null>(null);
const [formData, setFormData] = useState({ ... });

// Modal
{isFormOpen && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg p-6 w-full max-w-md">
      <form onSubmit={handleSubmit}>
        {/* form fields */}
      </form>
    </div>
  </div>
)}
```

## File Structure

```
packages/web/src/
├── pages/           # Page components (DashboardPage, etc)
├── components/      # Reusable components (Layout, etc)
├── services/        # API client (api.ts)
└── contexts/        # React contexts
```

## Common Tasks

### Fetch Data with React Query
```typescript
const { data, isLoading, error } = useQuery({
  queryKey: ['transactions'],
  queryFn: async () => {
    const response = await api.get('/transactions');
    return response.data;
  },
});
```

### API Calls
```typescript
import api from '../services/api';

// GET
await api.get('/transactions');

// POST
await api.post('/transactions', {
  accountId: '...',
  categoryId: '...',
  amount: 10.50,  // Backend converts to satang
  date: '2024-01-15',
  description: 'ค่าอาหาร',
  type: 'expense'
});

// PUT
await api.put(`/transactions/${id}`, data);

// DELETE
await api.delete(`/transactions/${id}`);
```

### Tailwind Styling
```typescript
// Container
<div className="container mx-auto px-4 py-8">

// Card
<div className="bg-white p-6 rounded-lg shadow">

// Button
<button className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">
  บันทึก
</button>

// Input
<input className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
```

### Color Classes
```typescript
// Income (green) - defined in index.css
<p className="text-income">+{formatCurrency(amount)}</p>

// Expense (red)
<p className="text-expense">-{formatCurrency(amount)}</p>
```

## Best Practices

✅ Always use Thai language for UI text  
✅ Always invalidate both `transactions` and `accounts` after mutations  
✅ Always divide amount by 100 when displaying (formatCurrency)  
✅ Always use Tailwind utility classes (no custom CSS)  
✅ Always handle loading and error states  
✅ Always confirm before delete operations  
✅ Always use types from `@expense-tracker/shared/types`  
✅ Always reset form and close modal after successful mutation  

## Thai UI Vocabulary

- แดชบอร์ด (Dashboard)
- รายการ (Transactions)
- บัญชี (Accounts)
- หมวดหมู่ (Categories)
- รายงาน (Reports)
- รายรับ (Income)
- รายจ่าย (Expense)
- เพิ่มรายการ (Add transaction)
- บันทึก (Save)
- ยกเลิก (Cancel)
- แก้ไข (Edit)
- ลบ (Delete)

## Reference Example

See [packages/web/src/pages/DashboardPage.tsx](../../packages/web/src/pages/DashboardPage.tsx) for complete example with:
- React Query data fetching
- CRUD mutations
- Modal form handling
- Money formatting
- Thai UI
- Tailwind styling
