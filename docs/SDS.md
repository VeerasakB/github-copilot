# Software Design Specification (SDS)
## Expense Tracker - ระบบบันทึกรายรับ-รายจ่าย

**Version:** 1.0  
**Date:** February 6, 2026  
**Author:** Development Team

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [System Overview](#2-system-overview)
3. [System Architecture](#3-system-architecture)
4. [Database Design](#4-database-design)
5. [API Design](#5-api-design)
6. [Component Design](#6-component-design)
7. [Data Flow](#7-data-flow)
8. [Security Design](#8-security-design)
9. [Deployment Architecture](#9-deployment-architecture)
10. [Technology Stack](#10-technology-stack)

---

## 1. Introduction

### 1.1 Purpose
เอกสารนี้อธิบายการออกแบบระบบ Expense Tracker ซึ่งเป็น web application สำหรับบันทึกและติดตามรายรับ-รายจ่ายส่วนบุคคล

### 1.2 Scope
- ระบบรองรับผู้ใช้งานเดี่ยว (Single User)
- บันทึกรายการรายรับ-รายจ่าย
- จัดการบัญชีและหมวดหมู่
- สร้างรายงานและกราฟแสดงข้อมูล

### 1.3 Definitions
- **Transaction**: รายการรายรับหรือรายจ่าย
- **Account**: บัญชีที่ใช้เก็บเงิน (เช่น กระเป๋าเงิน, บัญชีธนาคาร)
- **Category**: หมวดหมู่ของรายการ (เช่น อาหาร, ค่าเดินทาง)
- **Satang**: หน่วยเงินที่เล็กที่สุด (1/100 ของบาท) ใช้เก็บในฐานข้อมูล

---

## 2. System Overview

### 2.1 High-Level Architecture

```mermaid
graph TB
    User[👤 User] -->|HTTPS| Browser[🌐 Web Browser]
    Browser -->|API Calls| API[🔧 Express.js API]
    API -->|SQL Queries| DB[(🗄️ PostgreSQL)]
    
    subgraph "Frontend"
        Browser -->|React Router| Router[Router]
        Router --> Pages[Pages]
        Pages -->|React Query| APIClient[API Client]
    end
    
    subgraph "Backend"
        API --> Routes[Routes]
        Routes --> Services[Business Logic]
        Services --> Models[Data Models]
    end
    
    style Browser fill:#61DAFB
    style API fill:#68A063
    style DB fill:#336791
```

### 2.2 System Features

```mermaid
mindmap
  root((Expense Tracker))
    Authentication
      Register
      Login
      JWT Token
    Accounts
      Create Account
      List Accounts
      Update Account
      Delete Account
      Balance Calculation
    Categories
      Income Categories
      Expense Categories
      CRUD Operations
      Default Categories
    Transactions
      Record Income
      Record Expense
      Edit Transaction
      Delete Transaction
      Filter & Search
      Pagination
    Reports
      Summary Report
      Category Report
      Trends Analysis
      Date Range Filter
```

---

## 3. System Architecture

### 3.1 Application Architecture

```mermaid
graph LR
    subgraph "Client Layer"
        UI[React UI Components]
        State[React Query State]
        Router[React Router]
    end
    
    subgraph "API Layer"
        Routes[Express Routes]
        Middleware[Middleware]
        Auth[Authentication]
    end
    
    subgraph "Business Layer"
        AuthService[Auth Service]
        AccountService[Account Service]
        CategoryService[Category Service]
        TransactionService[Transaction Service]
        ReportService[Report Service]
    end
    
    subgraph "Data Layer"
        Pool[Connection Pool]
        DB[(PostgreSQL)]
    end
    
    UI --> State
    State --> Router
    Router -->|HTTP/REST| Routes
    Routes --> Middleware
    Middleware --> Auth
    Routes --> AuthService
    Routes --> AccountService
    Routes --> CategoryService
    Routes --> TransactionService
    Routes --> ReportService
    
    AuthService --> Pool
    AccountService --> Pool
    CategoryService --> Pool
    TransactionService --> Pool
    ReportService --> Pool
    Pool --> DB
```

### 3.2 Monorepo Structure

```mermaid
graph TB
    Root[📦 expense-tracker]
    
    Root --> API[📁 packages/api]
    Root --> Web[📁 packages/web]
    Root --> Shared[📁 packages/shared]
    Root --> Database[📁 packages/database]
    
    API --> APIRoutes[routes/]
    API --> APIServices[services/]
    API --> APIMiddleware[middleware/]
    API --> APIUtils[utils/]
    
    Web --> WebPages[pages/]
    Web --> WebComponents[components/]
    Web --> WebServices[services/]
    Web --> WebContexts[contexts/]
    
    Shared --> Types[types/]
    Shared --> Validations[validations/]
    
    Database --> Migrations[migrations/]
    Database --> Seeds[seeds/]
    
    style Root fill:#FFD700
    style API fill:#68A063
    style Web fill:#61DAFB
    style Shared fill:#FFA500
    style Database fill:#336791
```

---

## 4. Database Design

### 4.1 Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ ACCOUNTS : owns
    USERS ||--o{ CATEGORIES : owns
    ACCOUNTS ||--o{ TRANSACTIONS : contains
    CATEGORIES ||--o{ TRANSACTIONS : categorizes
    USERS ||--o{ SESSIONS : has
    
    USERS {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar name
        timestamp created_at
        timestamp updated_at
    }
    
    ACCOUNTS {
        uuid id PK
        uuid user_id FK
        varchar name
        varchar type
        varchar currency
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }
    
    CATEGORIES {
        uuid id PK
        uuid user_id FK
        varchar name
        varchar type
        varchar color
        varchar icon
        boolean is_active
        timestamp created_at
    }
    
    TRANSACTIONS {
        uuid id PK
        uuid account_id FK
        uuid category_id FK
        bigint amount
        date date
        text description
        varchar type
        timestamp created_at
        timestamp updated_at
    }
    
    SESSIONS {
        uuid id PK
        uuid user_id FK
        varchar token UK
        timestamp expires_at
        timestamp created_at
    }
```

### 4.2 Table Details

#### Users Table
- **Primary Key**: id (UUID)
- **Unique Constraint**: email
- **Indexes**: email
- **Relationships**: One-to-Many with accounts, categories, sessions

#### Accounts Table
- **Primary Key**: id (UUID)
- **Foreign Keys**: user_id → users(id)
- **Indexes**: user_id, is_active
- **Business Rules**: 
  - Soft delete (is_active flag)
  - Balance calculated from transactions

#### Categories Table
- **Primary Key**: id (UUID)
- **Foreign Keys**: user_id → users(id)
- **Indexes**: user_id, type, is_active
- **Business Rules**:
  - Type: 'income' or 'expense'
  - Soft delete (is_active flag)

#### Transactions Table
- **Primary Key**: id (UUID)
- **Foreign Keys**: 
  - account_id → accounts(id) ON DELETE CASCADE
  - category_id → categories(id) ON DELETE RESTRICT
- **Indexes**: account_id, category_id, date, type
- **Business Rules**:
  - Amount stored in satang/cents (integer)
  - Type must match category type

---

## 5. API Design

### 5.1 API Architecture

```mermaid
sequenceDiagram
    participant C as Client
    participant M as Middleware
    participant R as Route Handler
    participant S as Service Layer
    participant DB as Database
    
    C->>M: HTTP Request
    M->>M: CORS Check
    M->>M: Parse Body
    M->>M: Authenticate (JWT)
    M->>R: Forward Request
    R->>R: Validate Input (Zod)
    R->>S: Call Service Function
    S->>DB: Execute Query
    DB-->>S: Return Data
    S-->>R: Return Result
    R-->>C: HTTP Response
```

### 5.2 API Endpoints

```mermaid
graph TB
    API[🔧 API Server<br/>:3000/api]
    
    API --> Auth[/auth]
    API --> Accounts[/accounts]
    API --> Categories[/categories]
    API --> Transactions[/transactions]
    API --> Reports[/reports]
    
    Auth --> AuthPost1[POST /register]
    Auth --> AuthPost2[POST /login]
    Auth --> AuthGet1[GET /me]
    
    Accounts --> AccGet[GET /]
    Accounts --> AccPost[POST /]
    Accounts --> AccGetId[GET /:id]
    Accounts --> AccPut[PUT /:id]
    Accounts --> AccDel[DELETE /:id]
    
    Categories --> CatGet[GET /]
    Categories --> CatPost[POST /]
    Categories --> CatGetId[GET /:id]
    Categories --> CatPut[PUT /:id]
    Categories --> CatDel[DELETE /:id]
    
    Transactions --> TxGet[GET /<br/>?page&limit&filters]
    Transactions --> TxPost[POST /]
    Transactions --> TxGetId[GET /:id]
    Transactions --> TxPut[PUT /:id]
    Transactions --> TxDel[DELETE /:id]
    
    Reports --> RepSum[GET /summary<br/>?startDate&endDate]
    Reports --> RepCat[GET /by-category<br/>?startDate&endDate]
    Reports --> RepTrend[GET /trends<br/>?startDate&endDate&groupBy]
    
    style API fill:#68A063
    style Auth fill:#FFB6C1
    style Accounts fill:#87CEEB
    style Categories fill:#98FB98
    style Transactions fill:#FFD700
    style Reports fill:#DDA0DD
```

### 5.3 Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API
    participant DB as Database
    
    rect rgb(200, 220, 250)
        note right of U: Registration Flow
        U->>F: Enter credentials
        F->>A: POST /api/auth/register
        A->>A: Validate input
        A->>A: Hash password (bcrypt)
        A->>DB: Insert user
        A->>DB: Create default categories
        A->>A: Generate JWT token
        A-->>F: Return user + token
        F->>F: Store token
    end
    
    rect rgb(200, 250, 220)
        note right of U: Login Flow
        U->>F: Enter credentials
        F->>A: POST /api/auth/login
        A->>DB: Find user by email
        A->>A: Verify password
        A->>A: Generate JWT token
        A-->>F: Return user + token
        F->>F: Store token
    end
    
    rect rgb(250, 220, 200)
        note right of U: Authenticated Request
        F->>A: API Request + Bearer Token
        A->>A: Verify JWT
        A->>A: Extract user from token
        A->>DB: Execute query
        DB-->>A: Return data
        A-->>F: Return response
    end
```

---

## 6. Component Design

### 6.1 Frontend Component Hierarchy

```mermaid
graph TB
    App[App.tsx]
    
    App --> Router[React Router]
    Router --> Layout[Layout]
    
    Layout --> Nav[Navigation Bar]
    Layout --> Outlet[Page Outlet]
    
    Outlet --> Dashboard[Dashboard Page]
    Outlet --> Transactions[Transactions Page]
    Outlet --> Accounts[Accounts Page]
    Outlet --> Categories[Categories Page]
    Outlet --> Reports[Reports Page]
    
    Dashboard --> SummaryCards[Summary Cards]
    Dashboard --> RecentList[Recent Transactions]
    
    Transactions --> TxList[Transaction List]
    Transactions --> TxFilters[Filters]
    Transactions --> TxForm[Transaction Form]
    Transactions --> Pagination[Pagination]
    
    Accounts --> AccList[Account List]
    Accounts --> AccForm[Account Form]
    Accounts --> BalanceCard[Balance Card]
    
    Categories --> CatList[Category List]
    Categories --> CatForm[Category Form]
    Categories --> CatBadge[Category Badge]
    
    Reports --> DateRange[Date Range Picker]
    Reports --> SummaryReport[Summary Report]
    Reports --> CategoryChart[Category Pie Chart]
    Reports --> TrendChart[Trend Line Chart]
    
    App --> QueryProvider[React Query Provider]
    
    style App fill:#FFD700
    style Layout fill:#87CEEB
    style Dashboard fill:#98FB98
    style Transactions fill:#FFB6C1
    style Accounts fill:#DDA0DD
    style Categories fill:#FFA500
    style Reports fill:#20B2AA
```

### 6.2 State Management

```mermaid
graph LR
    subgraph "Client State"
        Router[React Router DOM<br/>URL State]
        Forms[React Hook Form<br/>Form State]
        Local[useState/useReducer<br/>UI State]
    end
    
    subgraph "Server State"
        Query[React Query<br/>Data Fetching]
        Cache[Query Cache]
        Mutations[Mutations]
    end
    
    subgraph "API Client"
        Axios[Axios Instance]
        Interceptors[Request/Response<br/>Interceptors]
    end
    
    Router --> Pages[Pages]
    Forms --> Pages
    Local --> Pages
    
    Pages --> Query
    Query --> Cache
    Query --> Mutations
    Mutations --> Axios
    Query --> Axios
    
    Axios --> Interceptors
    Interceptors --> API[Backend API]
    
    style Query fill:#FF6B6B
    style Cache fill:#4ECDC4
    style Axios fill:#45B7D1
```

---

## 7. Data Flow

### 7.1 Create Transaction Flow

```mermaid
sequenceDiagram
    participant U as User
    participant UI as React Form
    participant RQ as React Query
    participant API as Express API
    participant Service as Transaction Service
    participant DB as PostgreSQL
    
    U->>UI: Enter transaction details
    UI->>UI: Validate form (Zod)
    U->>UI: Submit form
    UI->>RQ: useMutation.mutate()
    RQ->>API: POST /api/transactions
    API->>API: Verify JWT token
    API->>API: Validate payload (Zod)
    API->>Service: createTransaction()
    Service->>DB: Verify account exists
    Service->>DB: Verify category exists
    Service->>Service: Convert to satang
    Service->>DB: INSERT transaction
    DB-->>Service: Return transaction
    Service-->>API: Return result
    API-->>RQ: 201 Created + data
    RQ->>RQ: Invalidate queries
    RQ->>RQ: Optimistic update
    RQ-->>UI: Success response
    UI->>U: Show success message
    UI->>UI: Reset form
```

### 7.2 Generate Report Flow

```mermaid
sequenceDiagram
    participant U as User
    participant UI as Reports Page
    participant RQ as React Query
    participant API as Express API
    participant Service as Report Service
    participant DB as PostgreSQL
    
    U->>UI: Select date range
    UI->>RQ: useQuery(['reports', dates])
    
    par Fetch Summary
        RQ->>API: GET /reports/summary
        API->>Service: getSummaryReport()
        Service->>DB: Aggregate query
        DB-->>Service: Sum income/expense
        Service-->>API: Return summary
        API-->>RQ: Return data
    and Fetch Category Report
        RQ->>API: GET /reports/by-category
        API->>Service: getByCategoryReport()
        Service->>DB: GROUP BY category
        DB-->>Service: Category totals
        Service-->>API: Return data
        API-->>RQ: Return data
    and Fetch Trends
        RQ->>API: GET /reports/trends
        API->>Service: getTrendsReport()
        Service->>DB: GROUP BY period
        DB-->>Service: Period totals
        Service-->>API: Return data
        API-->>RQ: Return data
    end
    
    RQ->>RQ: Cache results
    RQ-->>UI: All data ready
    UI->>UI: Render charts (Recharts)
    UI-->>U: Display reports
```

### 7.3 Money Precision Flow

```mermaid
flowchart LR
    Input[User Input<br/>฿100.50]
    
    Input --> Validate{Validate<br/>Number?}
    Validate -->|Invalid| Error1[Show Error]
    Validate -->|Valid| Convert[toSatang<br/>× 100]
    
    Convert --> Store[Store in DB<br/>10050]
    
    Store --> Query[SQL Query]
    Query --> Retrieve[Retrieve from DB<br/>10050]
    
    Retrieve --> Calc{Need<br/>Calculation?}
    Calc -->|Yes| Sum[SUM in DB<br/>Keep as Integer]
    Calc -->|No| Display1[fromSatang<br/>÷ 100]
    
    Sum --> Display2[fromSatang<br/>÷ 100]
    
    Display1 --> Format[Format Currency<br/>฿100.50]
    Display2 --> Format
    
    Format --> UI[Display to User<br/>฿100.50]
    
    style Input fill:#90EE90
    style Store fill:#87CEEB
    style Format fill:#FFD700
    style UI fill:#FF69B4
```

---

## 8. Security Design

### 8.1 Security Layers

```mermaid
graph TB
    subgraph "Network Layer"
        HTTPS[HTTPS/TLS 1.3]
        CORS[CORS Policy]
    end
    
    subgraph "Application Layer"
        Helmet[Helmet.js<br/>Security Headers]
        RateLimit[Rate Limiting]
        JWT[JWT Authentication]
        Validation[Input Validation]
    end
    
    subgraph "Database Layer"
        Parameterized[Parameterized Queries]
        LeastPrivilege[Least Privilege]
        Encryption[Password Hashing]
    end
    
    Client[Client] -->|Request| HTTPS
    HTTPS --> CORS
    CORS --> Helmet
    Helmet --> RateLimit
    RateLimit --> JWT
    JWT --> Validation
    Validation --> Parameterized
    Parameterized --> LeastPrivilege
    LeastPrivilege --> Encryption
    Encryption --> Database[(Database)]
    
    style HTTPS fill:#90EE90
    style JWT fill:#FFD700
    style Encryption fill:#FF6B6B
```

### 8.2 Authentication Flow

```mermaid
stateDiagram-v2
    [*] --> Unauthenticated
    
    Unauthenticated --> Registering: POST /register
    Registering --> HashPassword: Validate input
    HashPassword --> CreateUser: bcrypt.hash()
    CreateUser --> GenerateToken: User created
    GenerateToken --> Authenticated: JWT signed
    
    Unauthenticated --> Authenticating: POST /login
    Authenticating --> FindUser: Validate input
    FindUser --> VerifyPassword: User found
    VerifyPassword --> GenerateToken: Password valid
    VerifyPassword --> Unauthenticated: Invalid password
    
    Authenticated --> MakeRequest: API call
    MakeRequest --> VerifyToken: Extract token
    VerifyToken --> ExecuteRequest: Valid token
    VerifyToken --> Unauthenticated: Invalid/expired
    ExecuteRequest --> Authenticated: Response
    
    Authenticated --> [*]: Logout/Token expired
```

### 8.3 Security Measures

```mermaid
mindmap
  root((Security<br/>Measures))
    Authentication
      JWT tokens
      7-day expiration
      Bearer token scheme
      Secure token storage
    Password Security
      bcrypt hashing
      10 salt rounds
      Min 8 characters
      Never logged
    API Security
      CORS whitelist
      Rate limiting
        5 requests/15min login
      Helmet headers
      Input validation Zod
    Database Security
      Parameterized queries
      No SQL injection
      Connection pooling
      Least privilege user
    Data Protection
      Soft deletes
      Audit trail
      Integer for money
      No float precision loss
```

---

## 9. Deployment Architecture

### 9.1 Development Environment

```mermaid
graph TB
    subgraph "Local Development"
        Dev[Developer Machine]
        
        Dev --> VSCode[VS Code]
        Dev --> Docker[Docker Desktop]
        
        VSCode --> API[API Dev Server<br/>:3000<br/>tsx watch]
        VSCode --> Web[Web Dev Server<br/>:5173<br/>vite]
        
        Docker --> Postgres[PostgreSQL<br/>:5432<br/>postgres:16]
        
        API --> Postgres
        Web --> API
    end
    
    style Dev fill:#FFD700
    style API fill:#68A063
    style Web fill:#61DAFB
    style Postgres fill:#336791
```

### 9.2 Production Deployment (Proposed)

```mermaid
graph TB
    User[👤 Users] -->|HTTPS| CDN[CDN<br/>Vercel/Netlify]
    
    CDN --> Static[Static Assets<br/>React Build]
    CDN --> Gateway[API Gateway]
    
    Gateway --> LB[Load Balancer]
    
    LB --> API1[API Server 1<br/>Express.js]
    LB --> API2[API Server 2<br/>Express.js]
    LB --> API3[API Server N<br/>Express.js]
    
    API1 --> Pool[Connection Pool]
    API2 --> Pool
    API3 --> Pool
    
    Pool --> Primary[(Primary DB<br/>PostgreSQL)]
    Primary -.->|Replication| Replica1[(Replica 1)]
    Primary -.->|Replication| Replica2[(Replica 2)]
    
    Pool -.->|Read| Replica1
    Pool -.->|Read| Replica2
    
    subgraph "Monitoring"
        Logs[Centralized Logs]
        Metrics[Metrics Dashboard]
        Alerts[Alert System]
    end
    
    API1 -.-> Logs
    API2 -.-> Logs
    API3 -.-> Logs
    
    style CDN fill:#90EE90
    style LB fill:#FFB6C1
    style Primary fill:#336791
    style Replica1 fill:#87CEEB
    style Replica2 fill:#87CEEB
```

### 9.3 CI/CD Pipeline

```mermaid
graph LR
    Code[💻 Code Push] --> GitHub[GitHub]
    GitHub --> CI{CI Pipeline}
    
    CI --> Lint[ESLint<br/>TypeScript Check]
    CI --> Test[Run Tests<br/>Jest/Vitest]
    CI --> Build[Build<br/>tsc + vite build]
    
    Lint --> Pass1{Pass?}
    Test --> Pass2{Pass?}
    Build --> Pass3{Pass?}
    
    Pass1 -->|No| Fail[❌ Fail Build]
    Pass2 -->|No| Fail
    Pass3 -->|No| Fail
    
    Pass1 -->|Yes| Deploy
    Pass2 -->|Yes| Deploy
    Pass3 -->|Yes| Deploy
    
    Deploy[🚀 Deploy] --> DeployAPI[Deploy API<br/>Railway/Render]
    Deploy --> DeployWeb[Deploy Web<br/>Vercel]
    
    DeployAPI --> Success[✅ Success]
    DeployWeb --> Success
    
    style Code fill:#FFD700
    style CI fill:#87CEEB
    style Success fill:#90EE90
    style Fail fill:#FF6B6B
```

---

## 10. Technology Stack

### 10.1 Technology Overview

```mermaid
graph TB
    subgraph "Frontend Stack"
        React[React 18<br/>UI Library]
        Vite[Vite<br/>Build Tool]
        TailwindCSS[Tailwind CSS<br/>Styling]
        ReactRouter[React Router<br/>Routing]
        ReactQuery[React Query<br/>Data Fetching]
        Recharts[Recharts<br/>Charts]
        RHF[React Hook Form<br/>Forms]
        Axios[Axios<br/>HTTP Client]
    end
    
    subgraph "Backend Stack"
        Express[Express.js<br/>Web Framework]
        TypeScript[TypeScript<br/>Language]
        JWT[jsonwebtoken<br/>Auth]
        Bcrypt[bcrypt<br/>Password Hash]
        Zod[Zod<br/>Validation]
        Helmet[Helmet<br/>Security]
        Morgan[Morgan<br/>Logging]
    end
    
    subgraph "Database Stack"
        PostgreSQL[(PostgreSQL 16<br/>Database)]
        PG[node-postgres<br/>Driver]
    end
    
    subgraph "DevOps Stack"
        Docker[Docker<br/>Containerization]
        Git[Git<br/>Version Control]
        NPM[npm Workspaces<br/>Monorepo]
    end
    
    React --> Vite
    React --> TailwindCSS
    React --> ReactRouter
    React --> ReactQuery
    React --> Recharts
    React --> RHF
    ReactQuery --> Axios
    
    Express --> TypeScript
    Express --> JWT
    Express --> Bcrypt
    Express --> Zod
    Express --> Helmet
    Express --> Morgan
    Express --> PG
    PG --> PostgreSQL
    
    style React fill:#61DAFB
    style Express fill:#68A063
    style PostgreSQL fill:#336791
    style Docker fill:#2496ED
```

### 10.2 Dependencies

| Category | Frontend | Backend |
|----------|----------|---------|
| **Framework** | React 18.2.0 | Express 4.18.2 |
| **Language** | TypeScript 5.3.3 | TypeScript 5.3.3 |
| **Build Tool** | Vite 5.0.11 | tsx 4.7.0 |
| **Styling** | Tailwind CSS 3.4.1 | - |
| **Routing** | React Router 6.21.1 | - |
| **State** | React Query 5.17.9 | - |
| **Forms** | React Hook Form 7.49.3 | - |
| **Charts** | Recharts 2.10.3 | - |
| **HTTP Client** | Axios 1.6.5 | - |
| **Validation** | Zod 3.22.4 | Zod 3.22.4 |
| **Auth** | - | jsonwebtoken 9.0.2 |
| **Password** | - | bcrypt 5.1.1 |
| **Database** | - | pg 8.11.3 |
| **Security** | - | helmet 7.1.0 |
| **CORS** | - | cors 2.8.5 |
| **Logging** | - | morgan 1.10.0 |
| **Rate Limit** | - | express-rate-limit 7.1.5 |

### 10.3 Design Patterns

```mermaid
mindmap
  root((Design<br/>Patterns))
    Architectural
      Monorepo Pattern
      Client-Server
      Layered Architecture
      RESTful API
    Frontend
      Component Pattern
      Container/Presenter
      Custom Hooks
      Context API
      Render Props
    Backend
      Service Layer
      Repository Pattern
      Middleware Chain
      Dependency Injection
      Error Handling
    Database
      Connection Pooling
      Soft Delete
      Audit Trail
      Optimistic Locking
```

---

## Appendix A: Database Queries

### A.1 Calculate Account Balance
```sql
SELECT 
  SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) - 
  SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as balance
FROM transactions 
WHERE account_id = $1;
```

### A.2 Get Transactions with Details
```sql
SELECT 
  t.id, t.amount, t.date, t.description, t.type,
  a.name as account_name,
  c.name as category_name, c.color as category_color
FROM transactions t
JOIN accounts a ON t.account_id = a.id
JOIN categories c ON t.category_id = c.id
WHERE a.user_id = $1
ORDER BY t.date DESC
LIMIT $2 OFFSET $3;
```

### A.3 Get Category Summary
```sql
SELECT 
  c.id, c.name, c.color,
  SUM(t.amount) as total,
  COUNT(t.id) as transaction_count
FROM transactions t
JOIN categories c ON t.category_id = c.id
JOIN accounts a ON t.account_id = a.id
WHERE a.user_id = $1 
  AND t.date BETWEEN $2 AND $3
GROUP BY c.id, c.name, c.color
ORDER BY total DESC;
```

---

## Appendix B: Error Codes

| Code | Message | Description |
|------|---------|-------------|
| 400 | Validation Error | ข้อมูลที่ส่งมาไม่ถูกต้อง |
| 401 | Unauthorized | ไม่มี token หรือ token หมดอายุ |
| 404 | Not Found | ไม่พบข้อมูลที่ต้องการ |
| 409 | Conflict | ข้อมูลซ้ำ (เช่น email ซ้ำ) |
| 429 | Too Many Requests | ส่ง request บ่อยเกินไป |
| 500 | Internal Server Error | เกิดข้อผิดพลาดภายในระบบ |

---

## Appendix C: Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:pass@host:5432/db
DB_HOST=localhost
DB_PORT=5432
DB_NAME=expense_tracker
DB_USER=postgres
DB_PASSWORD=postgres

# API Server
API_PORT=3000
NODE_ENV=development|production

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:5173

# Frontend
VITE_API_URL=http://localhost:3000/api
```

---

**Document Version Control**

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-06 | Development Team | Initial version |

---

**End of Document**
