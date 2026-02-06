# Expense Tracker - AI Agent Guidelines

## Architecture

Monorepo with npm workspaces: `packages/api` (Express), `packages/web` (React+Vite), `packages/shared` (types/validations), `packages/database` (SQL schemas).

Service layer pattern: Routes → Services → DB. Services in [packages/api/src/services/](../packages/api/src/services/) handle business logic and always verify user ownership with `WHERE user_id = $userId`.

## Money Handling (CRITICAL)

**All amounts stored as integers (satang/cents)**. Use [packages/api/src/utils/money.ts](../packages/api/src/utils/money.ts):
```typescript
// Before DB insert: toSatang(10.50) → 1050
// For display: fromSatang(1050) → 10.50
```
Database uses `BIGINT` for `amount` columns. Frontend uses `formatCurrency(amount / 100)` for display.

## Authentication

Backend: JWT middleware in [packages/api/src/middleware/auth.ts](../packages/api/src/middleware/auth.ts) adds `req.user` with `userId`.  
Frontend: Hard-coded demo token in [packages/web/src/services/api.ts](../packages/web/src/services/api.ts) for simplified auth (userId: `9cc8b854-95ef-457f-beb9-68f798371208`).

## Database

- PostgreSQL with UUID primary keys (`uuid_generate_v4()`)
- Use parameterized queries with dynamic WHERE clauses (see [transactionService.ts](../packages/api/src/services/transactionService.ts#L120-L150))
- `is_active` column for soft deletes on accounts/categories only
- Connection pool via [packages/api/src/utils/db.ts](../packages/api/src/utils/db.ts)

## Frontend Patterns

React Query for all data fetching. **Always** invalidate both `transactions` AND `accounts` queryKeys after mutations (transactions affect account balances).

Example from [DashboardPage.tsx](../packages/web/src/pages/DashboardPage.tsx#L90):
```typescript
onSuccess: () => {
  queryClient.invalidateQueries({ queryKey: ['transactions'] });
  queryClient.invalidateQueries({ queryKey: ['accounts'] });
}
```

State-based forms with modal pattern. Tailwind CSS for styling. Thai language UI (ภาษาไทย).

## Validation

Zod schemas in `@expense-tracker/shared/validations`. Use `.parse()` in API routes - throws `ValidationError` on failure.

## Build Commands

```bash
npm install              # Install all workspace dependencies
docker-compose up -d     # Start PostgreSQL (required first)
npm run dev:api          # Backend on :3000 (or npm run dev at root)
npm run dev:web          # Frontend on :5173
```

## Code Conventions

- Service functions: async/await, named exports (`createTransaction`, `getTransactions`)
- Types: Import from `@expense-tracker/shared/types`, suffix with `Data`/`Filters`
- Errors: Throw `NotFoundError`/`ValidationError` from services ([errorHandler.ts](../packages/api/src/middleware/errorHandler.ts))
- Enums: `'income' | 'expense'` for transaction types, `'checking' | 'savings' | 'credit_card' | 'cash'` for account types
- Currency: Thai Baht (THB) default, stored as `VARCHAR(3)` for future multi-currency support
