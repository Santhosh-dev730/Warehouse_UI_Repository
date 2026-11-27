# Warehouse Management System — Frontend UI

React + TypeScript + Tailwind CSS frontend for the 5×5 Warehouse Management System.

## Repositories & Documentation
- **Design & Decisions:** [DESIGN.md](./DESIGN.md)
- **AI Usage Summary:** [AI_USAGE.md](./AI_USAGE.md)
- **Backend API README:** See `backend/README.md` in the API repository.

## Supported Runtime
- Node.js 20+ (tested on Node.js v24.18.0)

## Local Setup

```bash
npm install
```

### Environment Variables
Copy `.env.example` if needed:
- `VITE_API_BASE_URL` / `REACT_APP_API_BASE_URL` / `API_BASE_URL`: URL of the running Django API (default `http://127.0.0.1:8000`).
- `HOST` / `PORT`: Host and port for `npm start` (default `127.0.0.1:5173`).
- `UI_BASE_URL` / `BASE_URL`: Target URL for Playwright tests.
- `PLAYWRIGHT_JSON_OUTPUT_FILE`: Output path for Playwright's JSON report.
- `EVAL_ADMIN_USERNAME`, `EVAL_ADMIN_PASSWORD`, `EVAL_AUDITOR_USERNAME`, `EVAL_AUDITOR_PASSWORD`, `EVAL_TECHNICIAN_USERNAME`, `EVAL_TECHNICIAN_PASSWORD`: Demo user credentials used by Playwright tests.

### Start Development Server
```bash
npm start
```

### Demo Usernames
- Admin: `demo_admin`
- Auditor: `demo_auditor`
- Technician: `demo_technician`

*(Passwords are supplied via environment variables during seeding/evaluation and are not stored in the repository.)*

### Running Playwright E2E Tests
Start both the Django backend and the UI dev server first, then run:

```bash
npm test
```
