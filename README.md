# Portfolio Analytics — Full Stack (Vite React + Express)

## What this package contains
- `backend/` — Node + Express API that serves portfolio endpoints (reads data from backend/data/stocks.json)
- `frontend/` — Vite + React app with Tailwind CSS (stylish UI) that fetches backend API

## Quick start

### Backend
```bash
cd backend
npm install
npm start
```
API will run at http://localhost:4000

Available endpoints:
- GET /api/portfolio/holdings
- GET /api/portfolio/allocation
- GET /api/portfolio/performance
- GET /api/portfolio/summary

### Frontend
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
Vite dev server will start (by default at http://localhost:5173). The frontend calls the backend at http://localhost:4000.

## Notes
- To update portfolio holdings, edit `backend/data/stocks.json` (backend) and `frontend/public/data/stocks.json` (optional if you want static serve). Backend reads its copy.
- The frontend displays dynamic charts and a sortable, searchable holdings table.