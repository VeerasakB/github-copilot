import { query } from '../utils/db';

export interface ReportFilters {
  userId: string;
  startDate: string;
  endDate: string;
  groupBy?: 'day' | 'week' | 'month';
}

export const getSummaryReport = async (filters: ReportFilters) => {
  const { userId, startDate, endDate } = filters;

  const result = await query(
    `SELECT 
       SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE 0 END) as total_income,
       SUM(CASE WHEN t.type = 'expense' THEN t.amount ELSE 0 END) as total_expense,
       COUNT(CASE WHEN t.type = 'income' THEN 1 END) as income_count,
       COUNT(CASE WHEN t.type = 'expense' THEN 1 END) as expense_count
     FROM transactions t
     JOIN accounts a ON t.account_id = a.id
     WHERE a.user_id = $1 AND t.date >= $2 AND t.date <= $3`,
    [userId, startDate, endDate]
  );

  const row = result.rows[0];
  const totalIncome = Number(row.total_income) || 0;
  const totalExpense = Number(row.total_expense) || 0;
  const net = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? (net / totalIncome) * 100 : 0;

  return {
    totalIncome,
    totalExpense,
    net,
    savingsRate,
    incomeCount: parseInt(row.income_count) || 0,
    expenseCount: parseInt(row.expense_count) || 0,
  };
};

export const getByCategoryReport = async (filters: ReportFilters) => {
  const { userId, startDate, endDate } = filters;

  const result = await query(
    `SELECT 
       c.id as category_id,
       c.name as category_name,
       c.color,
       c.type as category_type,
       SUM(t.amount) as total,
       COUNT(t.id) as transaction_count
     FROM transactions t
     JOIN accounts a ON t.account_id = a.id
     JOIN categories c ON t.category_id = c.id
     WHERE a.user_id = $1 AND t.date >= $2 AND t.date <= $3
     GROUP BY c.id, c.name, c.color, c.type
     ORDER BY total DESC`,
    [userId, startDate, endDate]
  );

  // Calculate total for percentage
  const total = result.rows.reduce((sum, row) => sum + Number(row.total), 0);

  return result.rows.map((row) => ({
    categoryId: row.category_id,
    categoryName: row.category_name,
    color: row.color,
    categoryType: row.category_type,
    total: Number(row.total),
    percentage: total > 0 ? (Number(row.total) / total) * 100 : 0,
    transactionCount: parseInt(row.transaction_count),
  }));
};

export const getTrendsReport = async (filters: ReportFilters) => {
  const { userId, startDate, endDate, groupBy = 'month' } = filters;

  let dateFormat: string;
  switch (groupBy) {
    case 'day':
      dateFormat = 'YYYY-MM-DD';
      break;
    case 'week':
      dateFormat = 'IYYY-IW'; // ISO year and week
      break;
    case 'month':
    default:
      dateFormat = 'YYYY-MM';
      break;
  }

  const result = await query(
    `SELECT 
       TO_CHAR(t.date, $1) as period,
       SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE 0 END) as income,
       SUM(CASE WHEN t.type = 'expense' THEN t.amount ELSE 0 END) as expense
     FROM transactions t
     JOIN accounts a ON t.account_id = a.id
     WHERE a.user_id = $2 AND t.date >= $3 AND t.date <= $4
     GROUP BY period
     ORDER BY period ASC`,
    [dateFormat, userId, startDate, endDate]
  );

  return result.rows.map((row) => {
    const income = Number(row.income);
    const expense = Number(row.expense);
    return {
      period: row.period,
      income,
      expense,
      net: income - expense,
    };
  });
};
