# BookIt: Experiences & Slots (Monorepo)
This repository contains a fullstack sample app for the BookIt project:
- backend (Node + Express + Prisma + PostgreSQL)
- frontend (React + TypeScript + Vite + TailwindCSS)

## What's included
- `backend/` - API, Prisma schema, seed script
- `frontend/` - Vite React app with Home, Details, Checkout, Result pages
- This zip is ready to be uploaded to GitHub and deployed.

## Quick local run (backend)
1. cd backend
2. copy .env.example -> .env and set DATABASE_URL (Postgres)
3. npm install
4. npx prisma generate
5. npx prisma migrate dev --name init
6. npm run seed
7. npm run dev

## Quick local run (frontend)
1. cd frontend
2. npm install
3. cp .env.example .env  (set VITE_API_URL if backend not at default)
4. npm run dev
Open http://localhost:5173

## How to host on Render (step-by-step)
### 1) Create GitHub repository
- Initialize a new public repository on GitHub and push the entire project (both `backend` and `frontend` folders).

### 2) Deploy backend on Render (Web Service)
1. Log into Render (https://render.com) and connect your GitHub account.
2. Click "New" → "Web Service".
3. Select the repository and the `backend` folder as the root (Render will detect a Node service).
4. For Build Command: `npm install && npx prisma generate && npx prisma migrate deploy`
   - If you want the seed to run only once, use a one-off job or run seed locally before pushing production DB.
5. Start Command: `npm run start` (or `node dist/index.js` after build). For dev you can use `npm run dev` but production should use `start` after `build`.
6. Environment variables: set `DATABASE_URL` to the Postgres database Render provides (or use an external hosted Postgres). Set `PORT` to `10000` or leave default (Render sets one).
7. Deploy. Render will create a Postgres DB if you add a Managed Database and then set DATABASE_URL accordingly.

**Note:** Alternatively use Railway or Render's Managed Postgres. If using Render's managed DB, create new Database from Render dashboard and copy its DATABASE_URL into the service env var.

### 3) Deploy frontend on Render (Static Site) OR Vercel (recommended)
- You can deploy frontend to **Vercel** easily:
  1. Go to Vercel, import the same GitHub repo.
  2. Set root directory to `/frontend`.
  3. Build Command: `npm install && npm run build`
  4. Output Directory: `dist`
  5. Add Environment Variable: `VITE_API_URL` = `https://<your-backend-service>.onrender.com/api`
  6. Deploy.
- Or deploy frontend as a Static Site on Render:
  1. New → Static Site → choose repo and `frontend` folder
  2. Build Command: `npm install && npm run build`
  3. Publish Directory: `dist`
  4. Set environment variable `VITE_API_URL` in Settings.

### 4) Post-deploy checks
- Visit frontend URL, click an experience, select a slot, go to checkout, complete booking. The backend should record bookings in the DB.
- Use Render's dashboard to view logs for both services if anything fails.

## Notes & tips
- Ensure `npx prisma migrate deploy` is run on the production DB to create tables.
- For the seed script, consider running it once manually on production DB rather than automatically on each deploy.
- Lock CORS origins in the backend to the frontend host for production security.

---
If you want, I can now:
- produce a ready-to-push GitHub repo structure (already in this zip),
- deploy to Render for you (I cannot operate your accounts, but I can provide the exact steps and copy/paste-ready values),
- or generate GitHub Actions to auto-deploy on push.
