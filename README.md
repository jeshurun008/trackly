# Trackly

## Project Overview
Trackly is a modern timesheet dashboard with role-based access for admins, approvers, and submitters. It includes a React + Vite frontend and an Express + PostgreSQL backend.

## Local Setup
1. Install dependencies:
   - `npm install`
   - `cd server && npm install`
2. Copy server environment template:
   - `cd server && cp .env.example .env`
3. Update `server/.env` with your PostgreSQL credentials and VAPID keys.
4. Run the database migration:
   - `cd server && npm run migrate`
5. Start backend and frontend:
   - Backend: `cd server && npm run dev`
   - Frontend: `npm run dev`

## Backend Scripts
- `npm run dev` — start Express backend with `nodemon`
- `npm run migrate` — run initial SQL schema migration

## Notes
- The backend reads configuration from `server/.env`.
- The `server/.env` file is ignored by Git and should contain only environment-specific secrets.
- Use the `migrations/0001_initial_schema.sql` file as the base database schema for handoff.
