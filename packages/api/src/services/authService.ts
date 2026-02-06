import bcrypt from 'bcrypt';
import { query } from '../utils/db';
import { generateToken } from '../utils/jwt';
import { ConflictError, UnauthorizedError, NotFoundError } from '../middleware/errorHandler';

const SALT_ROUNDS = 10;

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export const registerUser = async (data: RegisterData) => {
  const { email, password, name } = data;

  // Check if user already exists
  const existingUser = await query(
    'SELECT id FROM users WHERE email = $1',
    [email]
  );

  if (existingUser.rows.length > 0) {
    throw new ConflictError('Email already registered');
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // Create user
  const result = await query(
    `INSERT INTO users (email, password_hash, name) 
     VALUES ($1, $2, $3) 
     RETURNING id, email, name, created_at`,
    [email, passwordHash, name]
  );

  const user = result.rows[0];

  // Create default categories for new user
  await createDefaultCategories(user.id);

  // Create default account for new user
  await createDefaultAccount(user.id);

  // Generate token
  const token = generateToken({
    userId: user.id,
    email: user.email,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.created_at,
    },
    token,
  };
};

export const loginUser = async (data: LoginData) => {
  const { email, password } = data;

  // Find user
  const result = await query(
    'SELECT id, email, name, password_hash, created_at FROM users WHERE email = $1',
    [email]
  );

  if (result.rows.length === 0) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const user = result.rows[0];

  // Verify password
  const isValidPassword = await bcrypt.compare(password, user.password_hash);

  if (!isValidPassword) {
    throw new UnauthorizedError('Invalid email or password');
  }

  // Generate token
  const token = generateToken({
    userId: user.id,
    email: user.email,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.created_at,
    },
    token,
  };
};

export const getUserById = async (userId: string) => {
  const result = await query(
    'SELECT id, email, name, created_at FROM users WHERE id = $1',
    [userId]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('User not found');
  }

  return result.rows[0];
};

const createDefaultCategories = async (userId: string) => {
  const defaultCategories = [
    // Income categories
    { name: 'เงินเดือน', type: 'income', color: '#10B981', icon: '💼' },
    { name: 'รายได้เสริม', type: 'income', color: '#34D399', icon: '💰' },
    { name: 'โบนัส', type: 'income', color: '#059669', icon: '🎁' },
    { name: 'เงินลงทุน', type: 'income', color: '#047857', icon: '📈' },
    { name: 'อื่นๆ', type: 'income', color: '#065F46', icon: '💵' },
    
    // Expense categories
    { name: 'อาหาร', type: 'expense', color: '#EF4444', icon: '🍜' },
    { name: 'ค่าเดินทาง', type: 'expense', color: '#F59E0B', icon: '🚗' },
    { name: 'ค่าที่อยู่อาศัย', type: 'expense', color: '#8B5CF6', icon: '🏠' },
    { name: 'ค่าสาธารณูปโภค', type: 'expense', color: '#3B82F6', icon: '💡' },
    { name: 'ความบันเทิง', type: 'expense', color: '#EC4899', icon: '🎬' },
    { name: 'ช้อปปิ้ง', type: 'expense', color: '#F43F5E', icon: '🛍️' },
    { name: 'สุขภาพ', type: 'expense', color: '#06B6D4', icon: '💊' },
    { name: 'การศึกษา', type: 'expense', color: '#14B8A6', icon: '📚' },
    { name: 'อื่นๆ', type: 'expense', color: '#6B7280', icon: '📌' },
  ];

  const values = defaultCategories.map((cat) => 
    `('${userId}', '${cat.name}', '${cat.type}', '${cat.color}', '${cat.icon}')`
  ).join(',');

  await query(
    `INSERT INTO categories (user_id, name, type, color, icon) VALUES ${values}`
  );
};

const createDefaultAccount = async (userId: string) => {
  await query(
    `INSERT INTO accounts (user_id, name, type, currency) 
     VALUES ($1, 'กระเป๋าเงิน', 'cash', 'THB')`,
    [userId]
  );
};
