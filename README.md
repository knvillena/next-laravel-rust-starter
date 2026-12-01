# Next.js + Laravel for Rust

[![CI](https://github.com/knvillena/next-laravel-rust-starter/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/knvillena/next-laravel-rust-starter/actions/workflows/ci.yml)
[![License](https://img.shields.io/github/license/knvillena/next-laravel-rust-starter)](LICENSE)
![Next.js](https://img.shields.io/github/package-json/dependency-version/knvillena/next-laravel-rust-starter/next?logo=nextdotjs)
![Laravel for Rust](https://img.shields.io/badge/Laravel_for_Rust-0.1-FF2D20?logo=laravel&logoColor=white)

A starter for a [Next.js](https://nextjs.org) frontend backed by a [Laravel for Rust](https://laravel.com/rust/docs) API, with session-cookie authentication already wired up.

![The welcome page, showing a live connection from Next.js to the Laravel for Rust API](docs/welcome.png)

- **Frontend:** Next.js (Pages Router), React, Tailwind CSS v4, TypeScript and Biome, managed with pnpm. It lives in the repository root.
- **Backend:** a Laravel for Rust JSON API with PostgreSQL. It lives in `backend/`.
- **Authentication:** register, log in, log out, password reset and email verification. The API uses session cookies with CSRF protection, not tokens.

## Requirements

- Rust (stable) and Cargo
- Node.js 22.18+ or 24.11+, with pnpm
- PostgreSQL

## Getting started

These steps run the frontend on http://localhost:3000 and the API on http://localhost:8000.

1. Install the dependencies:

   ```bash
   pnpm install
   ```

   ```bash
   cd backend && npm install
   ```

2. Create the env files:

   ```bash
   cp .env.example .env.local
   ```

   ```bash
   cp backend/.env.example backend/.env
   ```

3. In `backend/.env`, set `DATABASE_URL` to your PostgreSQL database, and create that database if it doesn't exist.
4. From `backend/`, generate the app key and run the migrations:

   ```bash
   cargo run -- key:generate
   ```

   ```bash
   cargo run -- migrate
   ```

5. Start the API server and queue worker from `backend/`. Both restart when the Rust code or `.env` changes:

   ```bash
   npm run dev
   ```

6. In another terminal, start the frontend from the repository root:

   ```bash
   pnpm dev
   ```

7. Open http://localhost:3000. The welcome page shows whether it can reach the API, and has links to register and log in.

## Local HTTPS domains (optional)

You can serve the apps at https://rust-laravel.test and https://api.rust-laravel.test through nginx. [deploy/nginx.conf](deploy/nginx.conf) has the setup steps at the top, for certificates from Valet or mkcert.

After nginx is set up, change the env files to match:

- `.env.local`: `NEXT_PUBLIC_API_URL=https://api.rust-laravel.test`
- `backend/.env`:

  ```
  APP_URL=https://api.rust-laravel.test
  FRONTEND_URL=https://rust-laravel.test
  SESSION_DOMAIN=.rust-laravel.test
  ```

`SESSION_DOMAIN` shares the session and CSRF cookies between the two subdomains. If you already opened the API domain in your browser before setting it, delete the old cookies for `api.rust-laravel.test` (DevTools → Application → Cookies). Otherwise the browser sends a stale session cookie first, and logging in seems to do nothing.

## Authentication

The frontend pages are `/login`, `/register`, `/forgot-password`, `/reset-password/[token]` and `/dashboard`. The dashboard requires a signed-in user and offers to resend the verification email.

The API routes, in [backend/src/routes/api.rs](backend/src/routes/api.rs):

| Route | Purpose |
| --- | --- |
| `POST /api/register` | Create an account, log in and send a verification email |
| `POST /api/login` | Log in, with an optional `remember` flag |
| `POST /api/logout` | Log out |
| `GET /api/user` | The signed-in user, or 401 |
| `POST /api/forgot-password` | Email a password reset link |
| `POST /api/reset-password` | Set a new password with the link's token |
| `POST /api/email/verification-notification` | Resend the verification email |

The verification link opens `GET /email/verify/{id}/{hash}` on the API, which marks the email as verified and redirects to `/dashboard?verified=1` on the frontend. Password reset links open `/reset-password/{token}` on the frontend.

The frontend calls the API through [lib/api.ts](lib/api.ts). It sends `credentials: "include"`, `Accept: application/json` and the `X-XSRF-TOKEN` header. CORS allows only `FRONTEND_URL`, so keep it in sync with the address you open the frontend at.

## Email in local development

Registering and "Forgot password" send email: a verification link and a password reset link. Locally, read them in the log or catch them with Mailpit.

### Option 1: the log (default)

`backend/.env` ships with `MAIL_MAILER=log`, so nothing is sent. The queue worker writes each email, including its links, to the `npm run dev` terminal and to a daily file in `backend/storage/logs/` (named by UTC date). To follow new emails in another terminal:

```bash
tail -F backend/storage/logs/laravel.$(date -u +%F).log | grep --line-buffered 'Mail logged' | sed 's/\\n/\n/g'
```

### Option 2: Mailpit

[Mailpit](https://mailpit.axllent.org) catches email over SMTP and shows it in a web inbox.

1. Start Mailpit, for example with Docker:

   ```bash
   docker run -d --name mailpit -p 1025:1025 -p 8025:8025 axllent/mailpit
   ```

2. In `backend/.env`, set `MAIL_MAILER=smtp` (`MAIL_HOST=127.0.0.1` and `MAIL_PORT=1025` are already there).
3. Restart the backend (`npm run dev` in `backend/`).
4. Open http://localhost:8025 to read the email.

## Project layout

| Path | What's there |
| --- | --- |
| `pages/` | Next.js pages |
| `components/`, `lib/` | Shared UI for the auth pages, and the API client |
| `styles/globals.css` | Theme tokens (dark by default, with a light mode) |
| `backend/src/routes/` | API and web routes |
| `backend/src/http/handlers/` | Request handlers, including `auth.rs` |
| `backend/src/models/` | Models and factories |
| `backend/database/migrations/` | Database migrations |
| `deploy/nginx.conf` | Local HTTPS reverse proxy |

For backend conventions and commands, see [backend/AGENTS.md](backend/AGENTS.md).

## Checks

CI runs these on pull requests and on pushes to `main`. To run them locally:

- Frontend, from the repository root: `pnpm exec tsc --noEmit`, `pnpm lint` and `pnpm build`
- Backend, from `backend/`: `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings` and `cargo test`

## Learn more

- [Laravel for Rust documentation](https://laravel.com/rust/docs)
- [Next.js Pages Router documentation](https://nextjs.org/docs/pages)
