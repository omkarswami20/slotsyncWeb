# SlotsyncWeb

The web app for SlotSync: **React 19, TypeScript, Vite, React Router and Redux Toolkit with RTK Query**.
It talks to the separate **SlotsyncApi** backend over HTTP using CORS and an `HttpOnly` session cookie.

## What it does

- Sign up, log in, log out, edit profile, change password.
- **Separate consultant registration** (`/consultant/signup`): the account stays an applicant until an admin approves it.
- Role-aware dashboard: customers can apply to become consultants, admins review applications and suspend or unsuspend users.
- **Booking** (needs SlotsyncApi with the booking engine):
  - customers and consultants: **Book a consultant** (pick consultant and service, see free slots in your own time zone, confirm) and **My bookings** (upcoming, past, cancel),
  - consultants: **My services** (name and duration) and **Availability** (a time zone plus weekly working hours with several ranges per day).
- Light and dark theme, responsive layout, form validation, toasts, loading skeletons.

## How the API integration works (RTK Query)

All server communication is one RTK Query API slice, `src/services/api.ts`:

- **`fetchBaseQuery` with `credentials: 'include'`** so the browser sends the session cookie to the API on another origin.
- A thin base-query wrapper turns every failure into one `ApiError` shape (`status`, `code`, `message`, per-field errors), so pages never parse raw errors.
- **Typed endpoints** for every API route, generating hooks such as `useGetMeQuery`, `useLoginMutation`, `useAdminUsersQuery`.
- **Tag-based cache invalidation**: approving an application invalidates `Applications` and `Users`, so the open lists refresh themselves with no manual refetching.
- **`GET /auth/me` is the single source of truth** for who is logged in. Route guards (`RequireAuth`, `GuestOnly`, `RequireRole`) read it from the cache. Logging out calls `api.util.resetApiState()` to drop every cached user-specific response.
- `refetchOnFocus` re-checks the session when the tab regains focus, so an expired or revoked session is noticed.

Role checks in the UI only hide pages. The API enforces every rule, so changing the client code unlocks nothing.

### AI search

Type "mock interview tomorrow evening" on **Book a consultant**. The API reads the sentence and the page shows the matching free slots. You still pick and confirm the slot yourself. It needs the AI settings on the API.

### Time zones and booking

- The API speaks UTC (ISO 8601). The slot list shows each time in **the viewer's own time zone**, and adds the consultant's local time when the two zones differ.
- Weekly hours are edited as local wall-clock times in the consultant's chosen IANA zone, exactly as the API stores them.
- The slot list is requested for calendar dates (the API reads them in the consultant's zone). Booking sends only the slot's `startAt`; the server decides if it is valid.
- If you already have a session at that time the API answers `409 CUSTOMER_BUSY`: the page says so and you pick another slot.
- If someone else takes a slot first the API answers `409 SLOT_TAKEN`: the page shows the message and reloads the slots.
- Booking or cancelling invalidates both `Bookings` and `Slots`, so the free-slot list and "My bookings" always agree.

## Run locally

Requires Node.js 22 or newer and the SlotsyncApi running on port 3000 (it allows `http://localhost:5173` by default).

```bash
npm install
npm run dev        # http://localhost:5173
```

In development the app calls `http://localhost:3000`. To use another API, set `VITE_API_URL` (for example in an untracked `.env.local`).

## Scripts

| Script                               | What it does                     |
| :----------------------------------- | :------------------------------- |
| `npm run dev`                        | Vite dev server                  |
| `npm run build`                      | Typecheck, then production build |
| `npm run typecheck` / `npm run lint` | Static checks                    |
| `npm test`                           | Unit tests (Vitest)              |

## Deploying

Build output is the static `dist/` folder. Two ways to connect it to the API:

**Option A (recommended): proxy through the frontend host.** The browser only ever talks to one origin, so the cookie is first-party and works in every browser.

1. Edit `vercel.json` and replace `YOUR-API-NAME.onrender.com` with your API host.
2. Deploy to Vercel with the default Vite settings and **do not set** `VITE_API_URL`.
3. On the API: `COOKIE_SAMESITE=lax`.

**Option B: direct cross-site calls.**

1. Set `VITE_API_URL=https://your-api.example.com` at build time.
2. On the API: `CORS_ORIGINS=https://your-frontend.example.com` and `COOKIE_SAMESITE=none`.
3. Be aware that Safari, Brave and strict Firefox block third-party cookies, so login can fail for those users.

## Project layout

```text
src/
  services/api.ts       RTK Query API slice (all endpoints)
  app/                  Redux store and typed hooks
  features/toast/       toast slice
  components/           navbar, route guards, form fields, feedback components
  pages/                home, login, signup, dashboard (overview, apply, settings, admin)
  pages/dashboard/      Book, Bookings (customer/consultant), MyServices, Availability (consultant)
  lib/                  validation and schedule/time helpers (unit tested)
```
