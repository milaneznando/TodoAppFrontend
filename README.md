# Todo App Frontend

React + TypeScript single-page app built with Vite, Tailwind CSS v4, and TanStack Query. It talks to an existing backend for tasks CRUD-lite.

## Tech Stack
- Vite (React + SWC) for bundling/dev server
- TypeScript for type safety
- Tailwind CSS v4 (new `@import "tailwindcss";` setup) with PostCSS + Autoprefixer
- TanStack Query for fetching/mutations/caching
- Fetch-based API client (`src/api/client.ts`)

## Project Structure
- `src/App.tsx` — main UI and data flow
- `src/components/` — `AddTaskForm` and `TaskList`
- `src/api/client.ts` — API wrapper
- `src/index.css` — Tailwind entry + base styles
- `vite.config.ts` — Vite + React plugin

## API Configuration
The API base URL is defined in `src/api/client.ts`:
```ts
const API_BASE_URL = "http://localhost:5181";
```
Update this value if your backend runs elsewhere (e.g., Docker, remote host, different port). No env wiring is required, but you can refactor to read from `import.meta.env` if desired.

### Expected Endpoints
- `GET /api/tasks` → `[{ id, title, isCompleted, createdAtUtc, completedAtUtc }]`
- `POST /api/tasks` with `{ title }`
- `PATCH /api/tasks/{id}/toggle`

## Getting Started
```bash
npm install
npm run dev     # start dev server
npm run build   # type-check + production build
npm run preview # preview production build
```
The dev server defaults to `http://localhost:5173`.

## UI Behavior
- Task list with completion toggle (row click or checkbox)
- Add form validates non-empty trimmed title; shows errors
- Loading and error states surfaced via React Query
- Completed tasks are muted/struck-through; responsive centered layout
