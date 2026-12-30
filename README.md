# My Life Diary

A private, production-quality personal life-management and journaling platform built with Next.js, TypeScript, Tailwind CSS, PostgreSQL, and Prisma.

## Tech Stack
- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, Lucide Icons, Recharts
- **Backend:** Next.js Route Handlers & Server Components, Zod validation, `jose` JWT sessions, `bcryptjs`
- **Database:** PostgreSQL + Prisma ORM

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and update `DATABASE_URL` and `JWT_SECRET`.

3. **Start PostgreSQL (via Docker):**
   ```bash
   docker compose up -d
   ```

4. **Run database migrations:**
   ```bash
   npx prisma migrate dev --name init
   ```

5. **Start the development server:**
   ```bash
   npm run dev
   ```
# MY-LIFE-DIARY
