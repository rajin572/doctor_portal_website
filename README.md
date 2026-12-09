# Doctor Tracker (website)

An admin portal to manage doctors and their patients, with a dashboard that shows what is happening across the hospital network.

This repository is the **Next.js website**. The API lives in its own repository: **[doctor_portal_backend](https://github.com/rajin572/doctor_portal_backend)**.

The website renders every page on the server, keeps every filter in the URL, and talks to the API only from the server. There is no Redux, no Context for data and nothing in `localStorage`.

---

## 1. Description

An admin signs in and can:

- **Doctors:** add, edit and delete doctors. Search by name, email, phone or hospital. Filter by specialization, hospital and joined date. Sort and page through the list. Open a doctor to see their patients and a condition summary.
- **Patients:** add, edit and delete patients. Search by name, phone, email or diagnosis. Filter by condition, doctor, gender and admission date. There is a special filter for patients with **no doctor**. Click a patient to see every detail, including the notes.
- **Assign and unassign:** move a patient to another doctor, take a patient off a doctor, or assign an unassigned patient straight from the list.
- **Safe doctor delete:** deleting a doctor never deletes their patients. The dialog first shows which patients will lose their doctor (critical ones first). Click a name there to find that patient. After you confirm, those patients become "Unassigned" and the doctor is removed.
- **Dashboard:** doctors, patients, new patients, critical and unassigned counts for a date range (7 days, 30 days, 90 days, 12 months), a trend chart that compares with the previous period, a condition donut, the busiest doctors and doctors per specialization.

Everything works on phones too. Tables turn into cards, filters open in a bottom sheet and forms open as full-width sheets.

### Live demo

| | |
|---|---|
| Website | https://doctor-portal-website.vercel.app |
| API | https://doctor-portal-backend-8wtw.onrender.com |
| Demo admin email | `demo@doctortracker.dev` |
| Demo admin password | Shown under the form on the sign-in page |

The API runs on a free Render plan, which normally stops a service after 15 quiet minutes. To avoid the slow first request that causes, the API calls its own `/health` every 10 minutes, so it stays awake.

### Tech stack

| Part | What I used |
|---|---|
| Framework | Next.js 16 (App Router, Server Components, Server Actions), React 19, TypeScript |
| UI | Tailwind CSS 4 (every style is a Tailwind class, shared ones in `src/styles/ui.ts`), shadcn/ui, my own reusable component set (`components/ui/CustomUi`), hand-written SVG charts (no chart library) |
| Forms | react-hook-form + Zod (the same schemas run again in the server actions) |
| Auth | JWT from the API, kept in an httpOnly cookie, checked by `proxy.ts` |
| API | Express + MongoDB, see [doctor_portal_backend](https://github.com/rajin572/doctor_portal_backend) |

---

## 2. Setup Guide

### What you need

- Node.js 20.9 or newer, and npm
- The API running locally. Follow the setup in [doctor_portal_backend](https://github.com/rajin572/doctor_portal_backend#2-setup-guide) first (it takes about two minutes and creates your admin account).

### Steps

```bash
git clone https://github.com/rajin572/doctor_portal_website.git
cd doctor_portal_website
cp .env.example .env.local
npm install
npm run dev                 # http://localhost:3000
```

Open `.env.local` and check these values:

| Name | What it does |
|---|---|
| `API_BASE_URL` | Full API address including `/api/v1`. Default `http://localhost:5000/api/v1`. Server-only, the browser never sees it |
| `NEXT_PUBLIC_SHOW_DEMO_CREDS` | `true` shows a demo login hint under the sign-in form |
| `DEMO_EMAIL`, `DEMO_PASSWORD` | The email and password shown in that hint (server-only). Leave them empty to hide the hint |
| `NEXT_PUBLIC_SITE_URL` | The public address of the site, for canonical links, the sitemap and the share image |
| `NEXT_PUBLIC_ALLOW_INDEXING` | `true` only on the live site. Anywhere else search engines are kept out |

Sign in with the admin email and password you set in the backend (`SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`).

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` then `npm start` | Production build and server |
| `npm run lint` | ESLint |

### Deploying on Vercel

1. Import this repository in Vercel. The framework is detected as Next.js.
2. Add `API_BASE_URL=https://<your-api>/api/v1`, `NEXT_PUBLIC_SITE_URL=https://<your-site>` and, for production only, `NEXT_PUBLIC_ALLOW_INDEXING=true`. Add the demo variables if you want the login hint.
3. Pick the Vercel region closest to the API, because every page fetch goes from the Vercel server to the API.

---

## 3. System Architecture

```
 Browser (admin)
    |  HTML pages, server action POSTs       httpOnly cookie: dt_access_token
    v
 Next.js website (this repo, Vercel)
    |  proxy.ts            sends anyone without a valid admin cookie to /login
    |  Server Components   read the URL, call the API, pass data to client "View" components
    |  Server Actions      create / update / delete, then refresh the cached data
    |
    |  server to server, JSON, Authorization header
    v
 Express API (doctor_portal_backend, Render)  ->  MongoDB Atlas
```

The browser never calls the API. That is why the token can live in an httpOnly cookie that JavaScript cannot read.

### What happens when you open a page

Example: `/patients?condition=critical`

1. `proxy.ts` checks the cookie: it exists, it has not expired and the role is admin. If not, you go to `/login`.
2. The page (a Server Component) reads the URL and checks it with a Zod schema. Bad values fall back to defaults.
3. It calls the API through one helper, `fetchWithAuth`, which adds the token from the cookie. A page that needs several things asks for them at the same time with `Promise.all`.
4. The page sends the rows as props to the client `PatientsView`, which draws the toolbar and the table.

### What happens when you change a filter

1. You pick "Critical". The control updates in the same frame, because the new URL is held in `useOptimistic`.
2. `router.replace(newUrl)` runs inside `startTransition`. The old rows stay visible but dimmed while the server renders the new ones.
3. The new rows arrive and replace the old ones (about 60 ms on a production build with a local API). If you open the same filter again within 30 seconds, the client router cache answers at once.

Dialogs that need data work the same way. "Delete doctor" sets `?delete=<id>`, the dialog opens right away with a skeleton, and the page renders the list of affected patients on the server.

### What happens when you save a form

1. The form (react-hook-form + Zod) calls a server action through `tryCatchWrapper`.
2. The action checks the data again, calls the API, and on success refreshes the cache tags (`patients`, `doctors`, `dashboard` and the doctor involved).
3. `tryCatchWrapper` shows a toast. If the API returns a field error (for example "this email is already used"), it is shown on that field.

### Folder structure

```
src/
  proxy.ts               route guard
  app/                   pages: (auth)/login, dashboard, doctors, doctors/[id], patients
  features/              one folder per area: auth, doctors, patients, dashboard
    <area>/services/     reads for Server Components (server-only)
    <area>/actions/      server actions (create, update, delete, doctor search)
    <area>/components/   the View, form, card and dialog components
    <area>/schema.ts     Zod schemas shared by the form and the server action
  components/
    ui/CustomUi/         reusable table, modal, sheet, form fields, date picker, tags
    charts/              chart widgets
    shared/              sidebar, top bar, toolbar, empty state, pending bar
  hooks/                 useListNavigation (URL state + transition)
  lib/                   fetchWithAuth, URL param parsing, SEO helpers (lib/seo)
  styles/ui.ts           Tailwind class strings shared by several components
  constants/             specializations, conditions (same lists as the API)
```

### Authentication in short

- The login form calls a server action. It sends the email and password to the API and saves the returned token in an httpOnly, `SameSite=Lax` cookie (`Secure` in production).
- `proxy.ts` blocks every page except `/login` when there is no valid admin cookie.
- The API checks the token again on every request. If it ever answers 401, the website deletes the cookie and sends you back to the login page.

---

## 4. Technical Decisions

### Decision 1: Server rendering and URL state, instead of Redux or Context

**The problem.** Almost all the state in this app is server data: long lists of doctors and patients, and dashboard numbers. The only client state is small things like which dialog is open. A global store would just make a second copy of the server data, and that copy can go stale.

**What I did.**

| Kind of state | Where it lives |
|---|---|
| Lists, details, dashboard numbers, the delete preview | Server Components, fetched on the server with `fetchWithAuth` |
| Search, filters, page, sort, date range, which doctor is being deleted | The URL (`?condition=critical&page=2`) |
| Saving changes | Server Actions, followed by cache tag invalidation |
| Form values and errors | react-hook-form + Zod |
| Is a form open, which patient is being viewed | `useState` in the nearest component |
| Who is signed in | Read on the server from the cookie |

Nothing is in Redux, Zustand, Context or `localStorage`. The only data request that starts in the browser is the doctor search box, because it needs results on every key press. It is a small server action, so even that request reaches the API from the server.

**Why.**

- One source of truth. The data lives in the API, nowhere else.
- Filters survive a refresh, work with the back button, and you can send the link to someone.
- Less JavaScript in the browser. Fetching and JSON parsing stay on the server.
- The browser never calls the API, so the token can be httpOnly and XSS cannot steal it.

**The catch, and how I fixed it.** Every filter change needs a trip to the server, which could feel slow. I did not want the controls to wait for it, so `useListNavigation` keeps the new query string in `useOptimistic` and changes the URL inside `startTransition`. The select, the chips and the tabs change right away. The table keeps the old rows (dimmed) until the new rows arrive, so nothing jumps. The search box waits 300 ms after you stop typing, and a page you just visited comes from the client router cache for 30 seconds.

**When I would use Redux instead.** If a lot of client-owned state had to be shared across many pages: a multi-step wizard, a cart, live socket data merged into lists, or offline mode. This app has none of that.

### Decision 2: Fast search and filters in MongoDB

The API stores a `searchTokens` list on every doctor and patient (lower-case words from the searchable fields) with an index, and searches with an anchored regex like `/^car/`. MongoDB turns that into an index range scan, so "car" finds "Cardiology" and "Carter" without reading every document. Every list query has a compound index that follows the Equality, Sort, Range rule, and I checked each one with `explain()`: no query reads the whole collection.

The full write-up, with the `explain()` numbers and the two problems it caught, is in the [backend README](https://github.com/rajin572/doctor_portal_backend#4-technical-decisions).

---

## 5. Visual Evidence

All screenshots come from the production build running against the real API and database. Desktop is 1440 x 900 and mobile is 390 x 844.

### Desktop

| | |
|---|---|
| **Login** <br> ![Login](docs/screenshots/desktop-01-login.png) | **Dashboard** <br> ![Dashboard](docs/screenshots/desktop-02-dashboard.png) |
| **Doctors, filtered by hospital** <br> ![Doctors](docs/screenshots/desktop-03-doctors-filtered.png) | **Doctor detail** <br> ![Doctor detail](docs/screenshots/desktop-04-doctor-detail.png) |
| **Add doctor** <br> ![Doctor form](docs/screenshots/desktop-05-doctor-form.png) | **Patients with no doctor** <br> ![Unassigned patients](docs/screenshots/desktop-06-patients-unassigned.png) |
| **Delete doctor, with the patient preview** <br> ![Delete doctor](docs/screenshots/desktop-07-delete-doctor.png) | **Critical patients** <br> ![Critical patients](docs/screenshots/desktop-08-patients-critical.png) |
| **Edit patient** <br> ![Edit patient](docs/screenshots/desktop-09-edit-patient.png) | **Nothing found** <br> ![Empty state](docs/screenshots/desktop-10-empty.png) |
| **Patient details, with notes** <br> ![Patient details](docs/screenshots/desktop-11-patient-details.png) | |

### Mobile

| | | |
|---|---|---|
| **Login** <br> ![Login](docs/screenshots/mobile-01-login.png) | **Dashboard** <br> ![Dashboard](docs/screenshots/mobile-02-dashboard.png) | **Doctors, filtered** <br> ![Doctors](docs/screenshots/mobile-03-doctors-filtered.png) |
| **Doctor detail** <br> ![Doctor detail](docs/screenshots/mobile-04-doctor-detail.png) | **Add doctor** <br> ![Doctor form](docs/screenshots/mobile-05-doctor-form.png) | **Patients with no doctor** <br> ![Unassigned patients](docs/screenshots/mobile-06-patients-unassigned.png) |
| **Delete doctor** <br> ![Delete doctor](docs/screenshots/mobile-07-delete-doctor.png) | **Critical patients** <br> ![Critical patients](docs/screenshots/mobile-08-patients-critical.png) | **Edit patient** <br> ![Edit patient](docs/screenshots/mobile-09-edit-patient.png) |
| **Nothing found** <br> ![Empty state](docs/screenshots/mobile-10-empty.png) | **Filters sheet** <br> ![Filters](docs/screenshots/mobile-11-filters-sheet.png) | **Navigation** <br> ![Navigation](docs/screenshots/mobile-13-navigation.png) |
| **Patient details, with notes** <br> ![Patient details](docs/screenshots/mobile-14-patient-details.png) | | |

---

## 6. Testing

- The API has 83 automated tests (see the backend repository).
- I drove the whole website against the real API in a browser: sign in, dashboard, search and filters, adding, editing and deleting doctors and patients, the duplicate-email error, the delete preview, assigning and unassigning, patient details with notes, on desktop and on a 390 px phone screen.
- I checked in the browser that no request goes from the browser to the API.
- **Responsive:** no page scrolls sideways at 360, 390, 768, 820, 1024, 1200, 1279 or 1440 px. Between 768 and 1279 px the sidebar starts as an icon rail so toolbars and tables have room; wide tables scroll inside their own box.
- **Keyboard and screen readers:** "Skip to content" is the first Tab stop, every control shows a focus ring, `/` jumps to search, Enter opens a row, focus stays inside every dialog and sheet and goes back to the button that opened it, and form errors are linked to their fields (`aria-invalid`, `aria-describedby`) with focus on the first one.
- **Lighthouse** (production build, logged in, desktop preset):

  | Page | Accessibility | Performance | LCP |
  |---|---|---|---|
  | Login | 100 | 99 | 0.9 s |
  | Dashboard | 100 | 99 | 0.9 s |
  | Doctors | 100 | 100 | 0.7 s |
  | Doctor detail | 100 | 100 | 0.7 s |
  | Patients | 100 | 100 | 0.7 s |

  On the mobile preset (slow 4G and a 4x slower CPU) performance is 81 to 92. On the live site, desktop performance is 87 to 99 and best practices 100; the extra time there is the trip from Vercel to Render to Atlas on free plans.

## 7. Things to know

- **SEO.** the sign-in page is the only public page, so it is the only one that can be indexed. It has a title, description, canonical link, Open Graph and Twitter tags, a share image and JSON-LD (`WebSite` and `WebApplication`). Every signed-in page is `noindex`. The site also has `robots.txt` (search and AI crawlers allowed), `sitemap.xml`, `llms.txt`, a web manifest and a favicon set. Preview and local copies send `noindex` on every response.
- **Only real data.** if the API fails, the page shows an error with a "Try again" button. It never falls back to empty lists or made-up numbers.
- **Free tier.** The API is on Render's free plan. It keeps itself awake by calling its own `/health` every 10 minutes, so there is no slow first page after a break. Pages still take 1 to 3 seconds because the website (Vercel), the API (Render) and the database (Atlas) are on free plans in different places.
- **No refresh tokens.** The session lasts 1 day, and after that you sign in again.

## 8. What I would do next

- Playwright end-to-end tests that run in CI.
- Refresh tokens and a "sign out everywhere" option.
- A saved-views feature, which is easy because every view is already a URL.
