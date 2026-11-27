# Warehouse Management System — Frontend UI

React + TypeScript + Tailwind CSS frontend for the 5×5 Warehouse Management System.

## Repositories & Hosted Services
- **UI Repository:** https://github.com/Santhosh-dev730/Warehouse_UI_Repository
- **API Repository:** https://github.com/Santhosh-dev730/Warehouse_API_Repository
- **Hosted UI:** https://warehouse-management-frontend-gamma.vercel.app
- **Browser Login URL:** https://warehouse-management-frontend-gamma.vercel.app/login
- **Hosted API:** https://warehouse-api-repository.onrender.com

## Documentation
- **Design & Decisions:** [DESIGN.md](./DESIGN.md)
- **AI Usage Summary:** [AI_USAGE.md](./AI_USAGE.md)
- **Backend Setup README:** [Warehouse_API_Repository README.md](https://github.com/Santhosh-dev730/Warehouse_API_Repository/blob/main/README.md)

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

*(Hosted passwords are supplied separately in the submission form and are not stored in the repository.)*

### Running Playwright E2E Tests & Recorded Results
Start both the Django backend and the UI dev server first, then run:

```bash
npm test
```

- **Recorded Result (Chromium):** 3/3 tests passed (`technician can load and unload a pallet on the 5x5 warehouse map`, `auditor has read-only access to map, shuttle status, and 7-day dashboard`, `admin can access user management`).

## Known Limitations
- The hosted API runs on Render's free tier and sleeps after inactivity, so the first request after idle may take ~30–50 seconds to wake up.
- Local evaluation uses SQLite via `SQLITE_PATH`; the hosted deployment uses Neon PostgreSQL via `DATABASE_URL`.
