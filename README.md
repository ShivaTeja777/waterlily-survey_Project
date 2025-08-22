# Waterlily Survey App

## Projects
- `wl-backend` — Express + Prisma (SQLite)
- `wl-frontend` — Next.js (App Router) + Tailwind

## Quickstart
1) Backend
```bash
cd wl-backend
npm i
npx prisma migrate dev --name init
npm run dev
# seed demo survey
curl -X POST http://localhost:4000/api/seed
```
2) Frontend
```bash
cd wl-frontend
npm i
cp .env.local.example .env.local
npm run dev
```
