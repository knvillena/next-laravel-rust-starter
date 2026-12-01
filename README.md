This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/pages/api-reference/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `pages/index.tsx`. The page auto-updates as you edit the file.

[API routes](https://nextjs.org/docs/pages/building-your-application/routing/api-routes) can be accessed on [http://localhost:3000/api/hello](http://localhost:3000/api/hello). This endpoint can be edited in `pages/api/hello.ts`.

The `pages/api` directory is mapped to `/api/*`. Files in this directory are treated as [API routes](https://nextjs.org/docs/pages/building-your-application/routing/api-routes) instead of React pages.

This project uses [`next/font`](https://nextjs.org/docs/pages/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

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

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn-pages-router) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/pages/building-your-application/deploying) for more details.
