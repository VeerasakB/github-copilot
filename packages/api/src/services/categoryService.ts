import { query } from '../utils/db';
import { NotFoundError } from '../middleware/errorHandler';

export interface CreateCategoryData {
  userId: string;
  name: string;
  type: 'income' | 'expense';
  color: string;
  icon?: string;
}

export interface UpdateCategoryData {
  name?: string;
  color?: string;
  icon?: string;
  isActive?: boolean;
}

export const createCategory = async (data: CreateCategoryData) => {
  const { userId, name, type, color, icon } = data;

  const result = await query(
    `INSERT INTO categories (user_id, name, type, color, icon) 
     VALUES ($1, $2, $3, $4, $5) 
     RETURNING id, user_id, name, type, color, icon, is_active, created_at`,
    [userId, name, type, color, icon || null]
  );

  return result.rows[0];
};

export const getCategoriesByUserId = async (userId: string, includeInactive = false) => {
  let sql = `SELECT id, user_id, name, type, color, icon, is_active, created_at 
             FROM categories 
             WHERE user_id = $1`;
  
  if (!includeInactive) {
    sql += ' AND is_active = true';
  }
  
  sql += ' ORDER BY type, name';

  const result = await query(sql, [userId]);
  return result.rows;
};

export const getCategoryById = async (categoryId: string, userId: string) => {
  const result = await query(
    `SELECT id, user_id, name, type, color, icon, is_active, created_at 
     FROM categories 
     WHERE id = $1 AND user_id = $2`,
    [categoryId, userId]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('Category not found');
  }

  return result.rows[0];
};

export const updateCategory = async (
  categoryId: string,
  userId: string,
  data: UpdateCategoryData
) => {
  const updates: string[] = [];
  const values: any[] = [];
  let paramCount = 1;

  if (data.name !== undefined) {
    updates.push(`name = $${paramCount}`);
    values.push(data.name);
    paramCount++;
  }

  if (data.color !== undefined) {
    updates.push(`color = $${paramCount}`);
    values.push(data.color);
    paramCount++;
  }

  if (data.icon !== undefined) {
    updates.push(`icon = $${paramCount}`);
    values.push(data.icon);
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

  values.push(categoryId, userId);

  const result = await query(
    `UPDATE categories 
     SET ${updates.join(', ')} 
     WHERE id = $${paramCount} AND user_id = $${paramCount + 1}
     RETURNING id, user_id, name, type, color, icon, is_active, created_at`,
    values
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('Category not found');
  }

  return result.rows[0];
};

export const deleteCategory = async (categoryId: string, userId: string) => {
  // Soft delete - just mark as inactive
  const result = await query(
    `UPDATE categories 
     SET is_active = false 
     WHERE id = $1 AND user_id = $2
     RETURNING id`,
    [categoryId, userId]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('Category not found');
  }

  return { success: true };
};
