import { query, getClient } from '../utils/db';
import { NotFoundError } from '../middleware/errorHandler';
import { toSatang } from '../utils/money';

export interface CreateTransactionData {
  userId: string;
  accountId: string;
  categoryId: string;
  amount: number;
  date: string;
  description: string;
  type: 'income' | 'expense';
}

export interface UpdateTransactionData {
  accountId?: string;
  categoryId?: string;
  amount?: number;
  date?: string;
  description?: string;
  type?: 'income' | 'expense';
}

export interface TransactionFilters {
  userId: string;
  page?: number;
  limit?: number;
  startDate?: string;
  endDate?: string;
  accountId?: string;
  categoryId?: string;
  type?: 'income' | 'expense';
}

export const createTransaction = async (data: CreateTransactionData) => {
  const { userId, accountId, categoryId, amount, date, description, type } = data;

  // Verify account belongs to user
  const accountCheck = await query(
    'SELECT id FROM accounts WHERE id = $1 AND user_id = $2',
    [accountId, userId]
  );

  if (accountCheck.rows.length === 0) {
    throw new NotFoundError('Account not found');
  }

  // Verify category belongs to user
  const categoryCheck = await query(
    'SELECT id FROM categories WHERE id = $1 AND user_id = $2',
    [categoryId, userId]
  );

  if (categoryCheck.rows.length === 0) {
    throw new NotFoundError('Category not found');
  }

  // Convert amount to satang/cents
  const amountInSatang = toSatang(amount);

  const result = await query(
    `INSERT INTO transactions (account_id, category_id, amount, date, description, type) 
     VALUES ($1, $2, $3, $4, $5, $6) 
     RETURNING id, account_id, category_id, amount, date, description, type, created_at, updated_at`,
    [accountId, categoryId, amountInSatang, date, description, type]
  );

  return result.rows[0];
};

export const getTransactions = async (filters: TransactionFilters) => {
  const {
    userId,
    page = 1,
    limit = 20,
    startDate,
    endDate,
    accountId,
    categoryId,
    type,
  } = filters;

  const conditions: string[] = ['a.user_id = $1'];
  const values: any[] = [userId];
  let paramCount = 2;

  if (startDate) {
    conditions.push(`t.date >= $${paramCount}`);
    values.push(startDate);
    paramCount++;
  }

  if (endDate) {
    conditions.push(`t.date <= $${paramCount}`);
    values.push(endDate);
    paramCount++;
  }

  if (accountId) {
    conditions.push(`t.account_id = $${paramCount}`);
    values.push(accountId);
    paramCount++;
  }

  if (categoryId) {
    conditions.push(`t.category_id = $${paramCount}`);
    values.push(categoryId);
    paramCount++;
  }

  if (type) {
    conditions.push(`t.type = $${paramCount}`);
    values.push(type);
    paramCount++;
  }

  const whereClause = conditions.join(' AND ');

  // Get total count
  const countResult = await query(
    `SELECT COUNT(*) as total
     FROM transactions t
     JOIN accounts a ON t.account_id = a.id
     WHERE ${whereClause}`,
    values
  );

  const total = parseInt(countResult.rows[0].total);
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;

  // Get transactions with details
  const result = await query(
    `SELECT 
       t.id, t.account_id, t.category_id, t.amount, t.date, t.description, t.type,
       t.created_at, t.updated_at,
       a.name as account_name, a.type as account_type,
       c.name as category_name, c.color as category_color, c.type as category_type
     FROM transactions t
     JOIN accounts a ON t.account_id = a.id
     JOIN categories c ON t.category_id = c.id
     WHERE ${whereClause}
     ORDER BY t.date DESC, t.created_at DESC
     LIMIT $${paramCount} OFFSET $${paramCount + 1}`,
    [...values, limit, offset]
  );

  return {
    data: result.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
};

export const getTransactionById = async (transactionId: string, userId: string) => {
  const result = await query(
    `SELECT 
       t.id, t.account_id, t.category_id, t.amount, t.date, t.description, t.type,
       t.created_at, t.updated_at,
       a.name as account_name, a.type as account_type,
       c.name as category_name, c.color as category_color
     FROM transactions t
     JOIN accounts a ON t.account_id = a.id
     JOIN categories c ON t.category_id = c.id
     WHERE t.id = $1 AND a.user_id = $2`,
    [transactionId, userId]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('Transaction not found');
  }

  return result.rows[0];
};

export const updateTransaction = async (
  transactionId: string,
  userId: string,
  data: UpdateTransactionData
) => {
  // First verify transaction exists and belongs to user
  const existingTx = await query(
    `SELECT t.id 
     FROM transactions t
     JOIN accounts a ON t.account_id = a.id
     WHERE t.id = $1 AND a.user_id = $2`,
    [transactionId, userId]
  );

  if (existingTx.rows.length === 0) {
    throw new NotFoundError('Transaction not found');
  }

  const updates: string[] = [];
  const values: any[] = [];
  let paramCount = 1;

  if (data.accountId !== undefined) {
    // Verify account belongs to user
    const accountCheck = await query(
      'SELECT id FROM accounts WHERE id = $1 AND user_id = $2',
      [data.accountId, userId]
    );
    if (accountCheck.rows.length === 0) {
      throw new NotFoundError('Account not found');
    }
    updates.push(`account_id = $${paramCount}`);
    values.push(data.accountId);
    paramCount++;
  }

  if (data.categoryId !== undefined) {
    // Verify category belongs to user
    const categoryCheck = await query(
      'SELECT id FROM categories WHERE id = $1 AND user_id = $2',
      [data.categoryId, userId]
    );
    if (categoryCheck.rows.length === 0) {
      throw new NotFoundError('Category not found');
    }
    updates.push(`category_id = $${paramCount}`);
    values.push(data.categoryId);
    paramCount++;
  }

  if (data.amount !== undefined) {
    updates.push(`amount = $${paramCount}`);
    values.push(toSatang(data.amount));
    paramCount++;
  }

  if (data.date !== undefined) {
    updates.push(`date = $${paramCount}`);
    values.push(data.date);
    paramCount++;
  }

  if (data.description !== undefined) {
    updates.push(`description = $${paramCount}`);
    values.push(data.description);
    paramCount++;
  }

  if (data.type !== undefined) {
    updates.push(`type = $${paramCount}`);
    values.push(data.type);
    paramCount++;
  }

  if (updates.length === 0) {
    throw new Error('No updates provided');
  }

  values.push(transactionId);

  const result = await query(
    `UPDATE transactions 
     SET ${updates.join(', ')} 
     WHERE id = $${paramCount}
     RETURNING id, account_id, category_id, amount, date, description, type, created_at, updated_at`,
    values
  );

  return result.rows[0];
};

export const deleteTransaction = async (transactionId: string, userId: string) => {
  const result = await query(
    `DELETE FROM transactions t
     USING accounts a
     WHERE t.id = $1 AND t.account_id = a.id AND a.user_id = $2
     RETURNING t.id`,
    [transactionId, userId]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('Transaction not found');
  }

  return { success: true };
};
