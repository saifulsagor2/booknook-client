# BookNook Client

## Live website

- [BookNook Live](https://booknook-client-orcin.vercel.app)

## Features

- Better Auth email/password and Google sign-in
- Public All Books catalog and protected book details
- Personal My Books CRUD with image upload support
- Borrow, return and responsive borrowing history table
- JWT-protected API requests with MongoDB-backed ownership
- Responsive Swiper homepage, dark/light theme and Sonner notifications

## Technology stack

- Next.js 16 App Router
- React 19 and TypeScript
- Tailwind CSS and Shadcn UI
- Better Auth
- Swiper.js
- Sonner
- Framer Motion

The BookNook frontend is a Next.js App Router application built with TypeScript, React, and Tailwind CSS. Its UI is organized into reusable `layout`, `books`, `auth`, and `ui` components. It is deployed and versioned separately from the Express backend.

## Getting Started

Install dependencies and configure the public API URL:

```powershell
npm install
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

Set `NEXT_PUBLIC_API_URL` to the backend origin. It defaults to `http://localhost:8000` only during local development. Production builds do not fall back to localhost, so configure this variable in Vercel before building. This value is public and must not contain credentials or server secrets.

Better Auth runs in Next.js App Router at `/api/auth/*` and uses the MongoDB Adapter in the existing BookNook database. Configure `MONGODB_URI`, `MONGODB_DB_NAME`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CLIENT_URL`, and optional Google OAuth credentials in private Next.js environment settings. The Express backend only verifies Better Auth JWTs through JWKS.

The login and registration pages use email/password and Google sign-in. Google authentication can succeed only when both provider credentials are configured in the Next.js private environment. Protected pages validate the Better Auth session before rendering. The profile page also demonstrates a JWT-authenticated request to `GET /api/me`.

The protected **My Books** page lists, edits, and removes books from the signed-in user's shelf. Books stay private unless their owner enables catalog sharing and sets available copies. Browse shared books, borrow from a book's details page, and manage active or returned loans on **My Borrows**.

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Quality checks and production

Run ESLint and create a production build:

```bash
npm run lint
npm run build
```

`npm run build` also runs the Next.js TypeScript check. To serve the built app with Node.js, run:

```bash
npm start
```

There is no separate frontend unit-test script in this repository.

## Deployment

### Vercel deployment

The client uses Next.js rewrites to send browser requests from the frontend's same-origin `/api/*` path to the backend. Set the API origin before building; the production app intentionally has no localhost fallback. No `vercel.json` is required for this standard Next.js deployment.

1. In Vercel, choose **Add New → Project**, import the `booknook-client` GitHub repository, and keep the repository root as the Root Directory. Note the stable production domain assigned to the project; the backend needs it for `CLIENT_URL` and `BETTER_AUTH_URL`.
2. Use the detected Next.js framework settings. The build command is `npm run build`; keep the default output directory. The checked-in `package-lock.json` supports `npm ci`. Use Node.js 20.9 or newer (Node.js 22.x or newer is recommended). You can finish linking the project now and deploy after the backend is ready.
3. Create and deploy the backend by following the server [Render deployment guide](https://github.com/saifulsagor2/booknook-server#render-deployment). Use the Vercel production origin from step 1 for both `CLIENT_URL` and `BETTER_AUTH_URL`. You will need the Render service's public HTTPS origin for the next step.
4. In the Vercel project's **Settings → Environment Variables**, add:

   | Name | Value | Scope |
   | --- | --- | --- |
   | `NEXT_PUBLIC_API_URL` | The Render backend origin only, e.g. `https://<your-service>.onrender.com`; do not append `/api` | Production; also Preview if preview deployments should use a backend |

   This is public build-time configuration, not a secret. Do not put MongoDB credentials, `BETTER_AUTH_SECRET`, or Google client secrets in Vercel or in a `NEXT_PUBLIC_` variable.
5. Deploy or redeploy the frontend so the configured API origin is included in the rewrite. Check `<Render-origin>/health` for the backend health response, then verify the frontend proxy by requesting `/api/books` while signed out (it should return 401, not a network or rewrite error).
6. If `NEXT_PUBLIC_API_URL` changes, redeploy so Next.js rebuilds its rewrite configuration. If Google sign-in is enabled, configure the Google OAuth redirect URI as `<Vercel-origin>/api/auth/callback/google` and set both Google credentials in Vercel's private Next.js environment, not Render. See the server [Google OAuth setup](https://github.com/saifulsagor2/booknook-server#google-oauth-optional).

The `BETTER_AUTH_URL` is the public frontend origin because browser auth routes are reached through the Vercel `/api/*` rewrite. Keep the corresponding origins identical in Render. Configure `BETTER_AUTH_SECRET` and Google credentials in Vercel's private environment; configure Express API and its MongoDB connection settings in Render. Vercel automatically detects and deploys this Next.js app; no `vercel.json` is needed.

### Production smoke-test checklist

Run these checks after both services are deployed. Use a disposable test account and a staging/test database for operations that create or change records.

- [ ] Frontend homepage loads over HTTPS; directly open and refresh `/catalog` and a valid `/books/<id>` URL.
- [ ] Signed-out visits to `/my-books`, `/my-borrows`, `/profile`, and `/add-book` redirect to login; after login, protected pages load.
- [ ] Register, log in, reload to verify the session persists, then log out and verify protected access is denied.
- [ ] Confirm browser `/api/*` requests are same-origin and the backend is reachable through the configured rewrite without CORS, network, or authentication errors.
- [ ] List catalog books and open a shared book's details.
- [ ] As account A, create a book, list it in My Books, edit it, and delete it when it has no active loans.
- [ ] As account B, verify account A's private book is inaccessible and account B cannot edit or delete account A's book.
- [ ] As account A, share a book with available copies and borrow it. Verify the available count decreases and the loan appears in My Borrows.
- [ ] Attempt a second active borrow of the same book and verify it is rejected; verify a book with zero available copies cannot be borrowed.
- [ ] Return the loan, verify the available count is restored and the returned loan remains in history, then verify a repeated return is rejected.
- [ ] If Google sign-in is enabled, complete a production OAuth sign-in and verify its callback returns to the Vercel origin.

These are deployment checks, not claims that production behavior has already been tested.

## Image hosting

Book images are uploaded through the authenticated backend endpoint at `/api/uploads/image`. The client accepts JPEG, PNG, and WebP files up to 5 MB, shows a preview and upload progress, and saves the returned hosted URL with the book. Configure `IMGBB_API_KEY` only in the backend's private environment (`.env` locally and Render Environment in production); never put it in this frontend or a `NEXT_PUBLIC_` variable.
