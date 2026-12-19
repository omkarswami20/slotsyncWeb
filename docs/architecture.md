# SlotsyncWeb: architecture

React 19 + TypeScript + Vite single-page app. Backend: SlotsyncApi (see its `docs/architecture.md`).

## Structure

```text
src/
  app/            Redux store, typed hooks
  services/api.ts RTK Query slice: every endpoint, caching, tag invalidation
  features/toast  toast notifications (Redux slice)
  components/     Navbar, RouteGuards, form Fields, Feedback, Toasts, Footer, Logo
  pages/          Home, Login, Signup, NotFound
  pages/dashboard Overview, Apply, Settings, AdminApplications, AdminUsers,
                  Book, Bookings, MyServices, Availability
  lib/validation  client-side form validation (unit tested)
  lib/schedule    weekly-hours validation, date and time zone formatting (unit tested)
  styles.css      design tokens, light and dark themes
```

## Data layer (Redux Toolkit Query)

- One `createApi` slice with `fetchBaseQuery({ baseUrl: VITE_API_URL, credentials: 'include' })`, so the session cookie is sent cross-origin.
- Queries are cached; mutations invalidate tags (e.g. approving an application refreshes the applications list).
- `getMe` is the source of truth for "who is logged in". After login or register the user is written into the cache with `upsertQueryData`; on logout `resetApiState` wipes everything so no stale data survives.
- API errors are normalised by `toApiError` into `{ code, message, requestId }`, so forms show server messages and support can quote the request ID.

## Booking screens

| Page              | Who                  | API                                                              |
| :---------------- | :------------------- | :--------------------------------------------------------------- |
| Book a consultant | customer, consultant | `GET /services/catalog`, `GET /bookings/slots`, `POST /bookings` |
| My bookings       | customer, consultant | `GET /bookings`, `POST /bookings/:id/cancel`                     |
| My services       | consultant           | `GET/POST /services`, `DELETE /services/:id`                     |
| Availability      | consultant           | `GET/PUT /availability/mine`                                     |

- Time zones: the server sends UTC instants; the UI formats them with `Intl` in the viewer's zone and shows the consultant's local time when it differs. Weekly hours are local wall-clock times in the consultant's zone.
- Tags: `Services`, `Catalog`, `Schedule`, `Slots`, `Bookings`. Booking or cancelling invalidates `Bookings` and `Slots`; saving a schedule invalidates `Schedule` and `Slots`; changing services invalidates `Services` and `Catalog`.
- The slot grid is plain state plus one query (`skip` until a consultant and service are chosen). On `SLOT_TAKEN` or `INVALID_SLOT` the page refetches. The availability editor is remounted with a `key` when the server copy changes, which avoids syncing state in effects.
- Validation of weekly hours (end after start, no overlap on one day) mirrors the API and is unit tested; the API stays the authority.

## Routing and access

- `RequireAuth`, `GuestOnly` and `RequireRole` guards share the current user through Outlet context.
- Guards are for experience only. The API enforces 401/403; never rely on the UI for security.

## Forms and UX

- Client validation mirrors the server rules for fast feedback; a field clears its error as the user types.
- Toasts for success and failure; loading and empty states on every list.
- Responsive layout with light and dark themes through CSS variables.

## Environment and deployment

- `VITE_API_URL` selects the API. Local: `http://localhost:3000`. Production (recommended): leave empty and proxy `/api/*` to the API with `vercel.json` rewrites, so cookies stay first-party.
- CI: typecheck, lint, test, build.

## Interview talking points

- Why RTK Query over hand-written fetch + useEffect: caching, deduplication, invalidation, consistent loading/error state.
- Why `credentials: 'include'` and how it interacts with the API's CORS allow-list.
- Why guards are not security.
- Cache reset on logout to avoid showing the previous user's data.
- Why the UI never decides what a valid slot is, and why a lost booking race is handled by refetching rather than by locking.
- Showing a time in the viewer's zone and the consultant's zone, and why instants travel as UTC.
