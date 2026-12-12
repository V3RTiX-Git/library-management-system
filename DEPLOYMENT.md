# AtriumLib Deployment Guide

## Architecture

- React/Vite frontend: Vercel
- NestJS API: Render
- PostgreSQL: Neon

## 1. Create PostgreSQL

1. Create a Neon project.
2. Copy its PostgreSQL connection string.
3. Configure `DATABASE_URL` locally in `api/.env`.
4. Apply migrations:

```bash
cd api
npx prisma generate
npx prisma migrate deploy
npm run db:seed
```

Keep database credentials private.

## 2. Deploy API to Render

Create a Render Web Service connected to the GitHub repository.

Configuration:

- Root Directory: `api`
- Build Command:

```bash
npm ci && npx prisma generate && npm run build
```

- Start Command:

```bash
npx prisma migrate deploy && npm run start:prod
```

Environment variables:

- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN=1d`
- `CLIENT_URL`

Set `CLIENT_URL` to the deployed frontend origin.

After deployment, verify:

- `/`
- `/books`
- `/genres`
- `/spaces`

## 3. Deploy frontend to Vercel

Import the repository into Vercel.

- Root Directory: `client`
- Framework: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

Set:

```env
VITE_API_URL=https://YOUR-API.onrender.com
```

Deploy and copy the frontend URL.

## 4. Configure CORS

In Render, set `CLIENT_URL` to the Vercel frontend URL.

Redeploy or restart the API.

Confirm the frontend can make API requests without CORS errors.

## 5. Configure librarian account

Register the account, then promote it through an authorised PostgreSQL administrator:

```sql
UPDATE "User"
SET role = 'LIBRARIAN'
WHERE email = 'your-account@example.com';
```

Log out and back in.

## 6. Production verification

- Public catalogue loads.
- Book search works.
- Registration and login work.
- Patron borrowing requests work.
- Librarian approval and return actions work.
- Study-space booking works.
- Overlapping booking attempts are rejected.
- Librarian can confirm/cancel bookings.
- API and frontend use HTTPS.
- Secrets are configured in hosting dashboards, not source control.

## Hosting limitations

Render Free web services sleep after inactivity and may take around a minute to wake.

Neon Free compute scales to zero and has monthly compute/storage/network quotas.

These limitations are acceptable for a student capstone demonstration but should be documented for evaluators.
