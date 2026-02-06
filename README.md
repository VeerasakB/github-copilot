# Expense Tracker - ระบบบันทึกรายรับ-รายจ่าย

Web application สำหรับบันทึกและติดตามรายรับ-รายจ่ายส่วนบุคคล พัฒนาด้วย NodeJS (Express.js + React)

## 🏗️ โครงสร้างโปรเจกต์

```
expense-tracker/
├── packages/
│   ├── api/              # Backend - Express.js API
│   │   ├── src/
│   │   │   ├── routes/   # API endpoints
│   │   │   ├── services/ # Business logic
│   │   │   ├── models/   # Data models
│   │   │   ├── middleware/
│   │   │   └── utils/
│   │   └── package.json
│   ├── web/              # Frontend - React + Vite
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   ├── contexts/
│   │   │   ├── services/
│   │   │   └── hooks/
│   │   └── package.json
│   ├── shared/           # Shared types & validations
│   │   ├── types/
│   │   └── validations/
│   └── database/         # Database migrations & seeds
│       ├── migrations/
│       └── seeds/
├── docker-compose.yml    # PostgreSQL container
└── package.json          # Root package.json
```

## ✨ ฟีเจอร์

- ✅ ระบบ Authentication (Register/Login)
- ✅ บันทึกรายการรายรับ-รายจ่าย
- ✅ จัดการบัญชีหลายบัญชี (กระเป๋าเงิน, บัญชีธนาคาร, บัตรเครดิต)
- ✅ จัดการหมวดหมู่รายรับ-รายจ่าย
- ✅ รายงานและกราฟแสดงรายรับ-รายจ่าย
- ✅ กรองรายการตามวันที่, บัญชี, หมวดหมู่
- ✅ Responsive design (ใช้งานได้ทั้ง desktop และ mobile)

## 🛠️ เทคโนโลยีที่ใช้

### Backend
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **TypeScript** - Type safety
- **bcrypt** - Password hashing
- **jsonwebtoken** - Authentication
- **zod** - Schema validation
- **helmet** - Security headers
- **cors** - Cross-origin resource sharing

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **React Router** - Routing
- **Tailwind CSS** - Styling
- **React Query** - Data fetching
- **React Hook Form** - Form management
- **Recharts** - Charts & graphs
- **Axios** - HTTP client

## 🚀 การติดตั้งและรัน

### 1. Clone repository

```bash
git clone <repository-url>
cd github-copilot
```

### 2. ติดตั้ง dependencies

```bash
npm install
```

### 3. ตั้งค่า environment variables

```bash
cp .env.example .env
```

แก้ไขไฟล์ `.env` ตามความเหมาะสม:

```env
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/expense_tracker
DB_HOST=localhost
DB_PORT=5432
DB_NAME=expense_tracker
DB_USER=postgres
DB_PASSWORD=postgres

# API Server
API_PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:5173

# Frontend
VITE_API_URL=http://localhost:3000/api
```

### 4. เริ่มต้น PostgreSQL ด้วย Docker

```bash
docker-compose up -d
```

### 5. สร้าง database schema

```bash
# เชื่อมต่อกับ PostgreSQL
docker exec -it expense_tracker_db psql -U postgres -d expense_tracker

# รัน schema.sql
\i /path/to/packages/database/schema.sql

# หรือใช้คำสั่ง
psql -h localhost -U postgres -d expense_tracker -f packages/database/schema.sql
```

### 6. รันโปรเจกต์

```bash
# รัน backend และ frontend พร้อมกัน
npm run dev

# หรือรันแยก
npm run dev:api    # Backend: http://localhost:3000
npm run dev:web    # Frontend: http://localhost:5173
```

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - สมัครสมาชิก
- `POST /api/auth/login` - เข้าสู่ระบบ
- `GET /api/auth/me` - ดูข้อมูลผู้ใช้

### Accounts
- `GET /api/accounts` - ดูบัญชีทั้งหมด
- `POST /api/accounts` - สร้างบัญชีใหม่
- `GET /api/accounts/:id` - ดูบัญชีเดียว
- `PUT /api/accounts/:id` - แก้ไขบัญชี
- `DELETE /api/accounts/:id` - ลบบัญชี

### Categories
- `GET /api/categories` - ดูหมวดหมู่ทั้งหมด
- `POST /api/categories` - สร้างหมวดหมู่ใหม่
- `GET /api/categories/:id` - ดูหมวดหมู่เดียว
- `PUT /api/categories/:id` - แก้ไขหมวดหมู่
- `DELETE /api/categories/:id` - ลบหมวดหมู่

### Transactions
- `GET /api/transactions` - ดูรายการทั้งหมด (รองรับ pagination และ filters)
- `POST /api/transactions` - สร้างรายการใหม่
- `GET /api/transactions/:id` - ดูรายการเดียว
- `PUT /api/transactions/:id` - แก้ไขรายการ
- `DELETE /api/transactions/:id` - ลบรายการ

### Reports
- `GET /api/reports/summary` - สรุปรายรับ-รายจ่าย
- `GET /api/reports/by-category` - รายงานตามหมวดหมู่
- `GET /api/reports/trends` - แนวโน้มรายรับ-รายจ่าย

## 🧪 การทดสอบ

```bash
# รัน tests ทั้งหมด
npm test

# รัน tests แบบ watch mode
npm run test:watch

# รัน tests พร้อม coverage
npm run test:coverage
```

## 📦 การ Build สำหรับ Production

```bash
# Build ทั้ง backend และ frontend
npm run build

# Build เฉพาะ backend
npm run build --workspace=packages/api

# Build เฉพาะ frontend
npm run build --workspace=packages/web
```

## 🐳 การ Deploy ด้วย Docker

```bash
# Build Docker images
docker build -t expense-tracker-api ./packages/api
docker build -t expense-tracker-web ./packages/web

# Run containers
docker-compose -f docker-compose.prod.yml up -d
```

## 🔒 Security Features

- Password hashing with bcrypt (10 rounds)
- JWT authentication with expiration
- Rate limiting บน authentication endpoints
- CORS configuration
- Helmet.js security headers
- Input validation with Zod
- SQL injection prevention (parameterized queries)
- XSS protection

## 💡 ข้อควรระวัง

- ใช้ `toSatang()` และ `fromSatang()` เสมอเมื่อจัดการกับจำนวนเงิน
- Amount เก็บเป็น integer (satang/cents) ในฐานข้อมูล
- ใช้ soft delete สำหรับ accounts และ categories
- Transactions จะถูก cascade delete เมื่อลบ account

## 📄 License

MIT

## 👨‍💻 Developer

Created with ❤️ for personal expense tracking