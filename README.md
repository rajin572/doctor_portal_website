# Doctor Tracker website

The Next.js 16 (App Router) front end of the Doctor Tracker admin portal. Pages render on the server, every filter lives in the URL, and the site calls the Express API only from the server. The full project README (setup, architecture, technical decisions, screenshots) is in the repository root.

## Run it

```bash
cp .env.example .env.local     # API_BASE_URL defaults to http://localhost:5000/api/v1
npm install
npm run dev                    # http://localhost:3000
```

Start the API first (see `../doctor_portal_backend`). To try the site without a backend, set `MOCK_API=true` in `.env.local`; it then answers from the in-memory API in `src/lib/mock-api`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |

## Environment

| Name | What it does |
|---|---|
| `API_BASE_URL` | Express API address including `/api/v1` (server-only) |
| `MOCK_API` | `true` uses the built-in fake API |
| `NEXT_PUBLIC_SHOW_DEMO_CREDS` | `true` shows a demo login hint on the sign-in page |
| `DEMO_EMAIL`, `DEMO_PASSWORD` | The email and password shown in that hint (server-only). Leave empty to hide the hint |
