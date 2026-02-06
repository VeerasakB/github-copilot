export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

export interface Account {
  id: string;
  userId: string;
  name: string;
  type: 'checking' | 'savings' | 'credit_card' | 'cash';
  balance: number;
  currency: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  userId: string;
  name: string;
  type: 'income' | 'expense';
  color: string;
  icon?: string;
  isActive: boolean;
  createdAt: Date;
}

export interface Transaction {
  id: string;
  accountId: string;
  categoryId: string;
  amount: number; // Stored in cents/satang
  date: string; // ISO date string
  description: string;
  type: 'income' | 'expense';
  createdAt: Date;
  updatedAt: Date;
}

export interface TransactionWithDetails extends Transaction {
  account: Pick<Account, 'id' | 'name' | 'type'>;
  category: Pick<Category, 'id' | 'name' | 'color' | 'type'>;
}

export interface Report {
  summary: {
    totalIncome: number;
    totalExpense: number;
    net: number;
    savingsRate: number;
  };
  byCategory: CategoryReport[];
  trends: TrendData[];
}

export interface CategoryReport {
  categoryId: string;
  categoryName: string;
  color: string;
  total: number;
  percentage: number;
  transactionCount: number;
}

export interface TrendData {
  period: string; // YYYY-MM or YYYY-WW
  income: number;
  expense: number;
  net: number;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
