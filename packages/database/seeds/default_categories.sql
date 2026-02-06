-- Default categories seed data
-- Run this after setting up the schema

-- For user_id, replace with actual user UUID
-- This is a template that should be run per user

INSERT INTO categories (user_id, name, type, color, icon) VALUES
-- Income categories
('USER_ID_PLACEHOLDER', 'เงินเดือน', 'income', '#10B981', '💼'),
('USER_ID_PLACEHOLDER', 'รายได้เสริม', 'income', '#34D399', '💰'),
('USER_ID_PLACEHOLDER', 'โบนัส', 'income', '#059669', '🎁'),
('USER_ID_PLACEHOLDER', 'เงินลงทุน', 'income', '#047857', '📈'),
('USER_ID_PLACEHOLDER', 'อื่นๆ', 'income', '#065F46', '💵'),

-- Expense categories
('USER_ID_PLACEHOLDER', 'อาหาร', 'expense', '#EF4444', '🍜'),
('USER_ID_PLACEHOLDER', 'ค่าเดินทาง', 'expense', '#F59E0B', '🚗'),
('USER_ID_PLACEHOLDER', 'ค่าที่อยู่อาศัย', 'expense', '#8B5CF6', '🏠'),
('USER_ID_PLACEHOLDER', 'ค่าสาธารณูปโภค', 'expense', '#3B82F6', '💡'),
('USER_ID_PLACEHOLDER', 'ความบันเทิง', 'expense', '#EC4899', '🎬'),
('USER_ID_PLACEHOLDER', 'ช้อปปิ้ง', 'expense', '#F43F5E', '🛍️'),
('USER_ID_PLACEHOLDER', 'สุขภาพ', 'expense', '#06B6D4', '💊'),
('USER_ID_PLACEHOLDER', 'การศึกษา', 'expense', '#14B8A6', '📚'),
('USER_ID_PLACEHOLDER', 'อื่นๆ', 'expense', '#6B7280', '📌');
