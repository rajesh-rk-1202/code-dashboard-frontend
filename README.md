# Code Dashboard — Frontend

A Next.js + TypeScript dashboard that visualizes how many coding problems you
solve each day, reading data from the FastAPI backend (`code-dashboard-backend`).

## Features

- GitHub-style contribution **heatmap**
- Summary cards: today, this week, this month, total, current & longest streak
- **Timeline** area chart (last 30 days)
- **Languages** breakdown (pie chart)
- Recent problems list
- One-click **Sync now** button (triggers backend `POST /sync`)

## Stack

- Next.js 14 (App Router) + React 18 + TypeScript
- TailwindCSS
- Recharts
- lucide-react icons

## Prerequisites

The backend must be running (default `http://127.0.0.1:8000`):

```bash
# in ../code-dashboard-backend, venv active
uvicorn app.main:app --reload
```

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Configuration

The backend URL is read from `.env.local`:

```
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Change it if your backend runs elsewhere.

## Project structure

```
app/            App Router pages (layout, dashboard page)
components/     UI components (Heatmap, charts, cards)
lib/            API client (api.ts) + shared types (types.ts)
```
