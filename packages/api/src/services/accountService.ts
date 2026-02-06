import { query } from '../utils/db';
import { NotFoundError } from '../middleware/errorHandler';
import { fromSatang } from '../utils/money';

export interface CreateAccountData {
  userId: string;
  name: string;
  type: 'checking' | 'savings' | 'credit_card' | 'cash';
  currency?: string;
}

export interface UpdateAccountData {
  name?: string;
  type?: 'checking' | 'savings' | 'credit_card' | 'cash';
  isActive?: boolean;
}

export const createAccount = async (data: CreateAccountData) => {
  const { userId, name, type, currency = 'THB' } = data;

  const result = await query(
    `INSERT INTO accounts (user_id, name, type, currency) 
     VALUES ($1, $2, $3, $4) 
     RETURNING id, user_id, name, type, currency, is_active, created_at, updated_at`,
    [userId, name, type, currency]
  );

  const account = result.rows[0];
  const balance = await calculateAccountBalance(account.id);

  return {
    ...account,
    balance,
  };
};

export const getAccountsByUserId = async (userId: string) => {
  const result = await query(
    `SELECT id, user_id, name, type, currency, is_active, created_at, updated_at 
     FROM accounts 
     WHERE user_id = $1 AND is_active = true
     ORDER BY created_at DESC`,
    [userId]
  );

  // Calculate balance for each account
  const accountsWithBalance = await Promise.all(
    result.rows.map(async (account) => ({
      ...account,
      balance: await calculateAccountBalance(account.id),
    }))
  );

  return accountsWithBalance;
};

export const getAccountById = async (accountId: string, userId: string) => {
  const result = await query(
    `SELECT id, user_id, name, type, currency, is_active, created_at, updated_at 
     FROM accounts 
     WHERE id = $1 AND user_id = $2`,
    [accountId, userId]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('Account not found');
  }

  const account = result.rows[0];
  const balance = await calculateAccountBalance(account.id);

  return {
    ...account,
    balance,
  };
};

export const updateAccount = async (
  accountId: string,
  userId: string,
  data: UpdateAccountData
) => {
  const updates: string[] = [];
  const values: any[] = [];
  let paramCount = 1;

  if (data.name !== undefined) {
    updates.push(`name = $${paramCount}`);
    values.push(data.name);
    paramCount++;
  }

  if (data.type !== undefined) {
    updates.push(`type = $${paramCount}`);
    values.push(data.type);
    paramCount++;
  }

  if (data.isActive !== undefined) {
    updates.push(`is_active = $${paramCount}`);
    values.push(data.isActive);
    paramCount++;
  }

  if (updates.length === 0) {
    throw new Error('No updates provided');
  }

  values.push(accountId, userId);

  const result = await query(
    `UPDATE accounts 
     SET ${updates.join(', ')} 
     WHERE id = $${paramCount} AND user_id = $${paramCount + 1}
     RETURNING id, user_id, name, type, currency, is_active, created_at, updated_at`,
    values
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('Account not found');
  }

  const account = result.rows[0];
  const balance = await calculateAccountBalance(account.id);

  return {
    ...account,
    balance,
  };
};

export const deleteAccount = async (accountId: string, userId: string) => {
  // Soft delete
  const result = await query(
    `UPDATE accounts 
     SET is_active = false 
     WHERE id = $1 AND user_id = $2
     RETURNING id`,
    [accountId, userId]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('Account not found');
  }

  return { success: true };
};

export const calculateAccountBalance = async (accountId: string): Promise<number> => {
  const result = await query(
    `SELECT 
       SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
       SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expense
     FROM transactions 
     WHERE account_id = $1`,
    [accountId]
  );

  const { total_income = 0, total_expense = 0 } = result.rows[0];
  return Number(total_income) - Number(total_expense);
};
