# RoomMate Hub — Frontend

The web app for **RoomMate Hub**, a housing and roommate platform for Dhaka. Owners list rooms seat by seat, an admin verifies every property, and tenants apply, get a 48-hour seat hold with a locked price, and pay the move-in amount online through Stripe.

Built for the Programming Hero Level 2 B7A7 assignment (project #6, student ID L2B7-0336). It consumes the RoomMate Hub API from B7A6.

## Links

| | |
|---|---|
| Live frontend | _add after deploying to Vercel_ |
| Live API | https://roommate-hub-backend.vercel.app/api/v1 |
| API documentation (Postman) | https://documenter.getpostman.com/view/43098158/2sBYPwWWtg |
| Backend repository | https://github.com/Sakebul-islam/Assignment-6 |

### Demo accounts

The login page has **one-click demo login** buttons for all three roles. The accounts are created by the backend seed script:

| Role | Email |
|---|---|
| Admin | `admin@roommatehub.com` |
| Owner | `owner@roommatehub.com` |
| Tenant | `tenant@roommatehub.com` |

Passwords are shared through the submission form, not in this repository.

## Tech stack

| Area | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components, Partial Prefetching, React Compiler), React 19, TypeScript strict |
| Styling | Tailwind CSS v4, shadcn/ui (`base-nova` style on `@base-ui/react`), dark mode with `next-themes` |
| Forms | React Hook Form + Zod (schemas mirror the backend's validation rules) |
| Data | Server Components + Server Actions with native Next.js caching; the API is called only from the server |
| Client state | Zustand (dashboard drawer, "new property" wizard draft) |
| Charts | Recharts (admin stats, owner earnings) |
| Auth | JWT access and refresh tokens in httpOnly cookies, rotated by `src/proxy.ts`; Google sign-in |
| Payments | Stripe Checkout (test mode) with success and cancel pages |
| Images | `next/image` with Cloudinary and a drag-and-drop uploader |
| Tooling | Biome, Bun |

## Roles

| Role | Can |
|---|---|
| **Tenant** | Browse and search rooms, apply for a seat, pay the move-in amount, give notice, manage profile |
| **Owner** | List properties and rooms, approve or reject applicants, see earnings and payments, end tenancies |
| **Admin** | Verify properties, manage users (block, role change), platform stats with charts, audit logs |

Routes under `/dashboard/admin` are admin-only and `/dashboard/earnings` is owner-only; `src/proxy.ts` redirects everyone else. Buttons and navigation also change per role.

## Pages

| Area | Routes |
|---|---|
| Public | `/`, `/rooms`, `/rooms/[id]`, `/properties`, `/properties/[id]`, `/how-it-works`, `/about`, `/faq`, `/contact` |
| Auth | `/login` (with one-click demo login), `/register` |
| Tenant | `/dashboard`, `/dashboard/applications`, `/dashboard/applications/[id]`, `/dashboard/tenancies`, `/dashboard/tenancies/[id]`, `/dashboard/payments`, `/dashboard/payments/[id]`, `/dashboard/profile` |
| Owner | `/dashboard/properties`, `/dashboard/properties/new` (4-step wizard), `/dashboard/properties/[id]`, `/dashboard/rooms/[id]`, `/dashboard/earnings` |
| Admin | `/dashboard/admin`, `/dashboard/admin/users`, `/dashboard/admin/properties`, `/dashboard/admin/audit-logs` |
| Payment | `/payment/success`, `/payment/cancel` |
| Utility | custom 404 (`not-found.tsx`), `error.tsx` per segment, `global-error.tsx`, `loading.tsx` skeletons on data pages |
| Developers | `/console` to call any endpoint with the current session |

Every list page keeps its search, filters, sorting and page number in the URL.

## Run locally

1. Start the API from `../Assignment_6` (`bun run dev`, port 5000). For local Stripe payments also run `bun run stripe:listen` there.
2. Copy `.env.example` to `.env.local` and fill it in (see below).
3. Install and start:

```bash
bun install
bun run dev
```

The app runs at http://localhost:3000.

## Environment variables

| Name | Used for |
|---|---|
| `BACKEND_API_URL` | API base URL, server-only (`https://roommate-hub-backend.vercel.app/api/v1` in production) |
| `NEXT_PUBLIC_SITE_URL` | Public URL of this site, for metadata and Open Graph links |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google sign-in button (same client ID as the backend); optional |
| `DEMO_ADMIN_EMAIL`, `DEMO_ADMIN_PASSWORD` | One-click admin demo login, server-only |
| `DEMO_OWNER_EMAIL`, `DEMO_OWNER_PASSWORD` | One-click owner demo login, server-only |
| `DEMO_TENANT_EMAIL`, `DEMO_TENANT_PASSWORD` | One-click tenant demo login, server-only |

## Deploying

1. Import this repository in Vercel and add every variable above (production values).
2. In the backend's Vercel project, add the frontend origin to `CORS_ORIGINS`, and set `FRONTEND_URL` to the frontend origin so Stripe sends people back to `/payment/success` and `/payment/cancel` here. Redeploy the backend.
3. Add the frontend origin to the Google OAuth client's authorised JavaScript origins.

## Scripts

| Command | What it does |
|---|---|
| `bun run dev` | Development server |
| `bun run build` / `bun run start` | Production build and server |
| `bun run lint` | Biome lint and format check |
| `bunx tsc --noEmit` | Type check |

## Project structure

```
src/
├── app/
│   ├── (site)/        public pages with header and footer, payment result pages
│   ├── (auth)/        split-screen login and register
│   ├── dashboard/     sidebar shell for all three roles (admin pages under dashboard/admin)
│   ├── error.tsx, global-error.tsx, not-found.tsx, opengraph-image.tsx
├── actions/           Server Actions (auth, user, property, application, admin, console)
├── components/
│   ├── form/          React Hook Form + Zod form and field components
│   ├── home/          home page sections
│   ├── site/          header, footer, logo, theme toggle, user menu
│   ├── dashboard/     sidebar navigation
│   ├── admin/, owner/ charts
│   └── ui/            shadcn components (button, input, select, dialog, dropzone, …)
├── lib/               api client, session, schemas, types, formatting helpers, site constants
├── stores/            Zustand UI store
└── proxy.ts           route protection and token refresh
```

## Submission

```text
Project Name            : RoomMate Hub: Housing & Roommate Platform
Backend Repo            : https://github.com/Sakebul-islam/Assignment-6
Frontend Repo           : (this repository)
Live Backend URL        : https://roommate-hub-backend.vercel.app
Live Frontend URL       : (add after deploying)
API Documentation       : https://documenter.getpostman.com/view/43098158/2sBYPwWWtg
Demo Video              : (add after recording)
Demo Admin Email        : admin@roommatehub.com
Demo Admin Password     : ********
```

## Author

**Sakebul Islam** · Student ID: L2B7-0336 · https://github.com/Sakebul-islam
