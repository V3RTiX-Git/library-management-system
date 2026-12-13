# AtriumLib – Deployment Guide

This document describes the deployment architecture, configuration and verification process for AtriumLib.

## 1. Deployment Architecture

AtriumLib uses three hosted services:

| Component | Platform | Purpose                                 |
| --------- | -------- | --------------------------------------- |
| Frontend  | Vercel   | Hosts the React/Vite application        |
| Backend   | Render   | Hosts the NestJS REST API               |
| Database  | Neon     | Provides the hosted PostgreSQL database |

The frontend communicates with the backend over HTTPS. The backend connects to PostgreSQL through Prisma.

## 2. PostgreSQL Database – Neon

### Database Setup

1. Create a PostgreSQL project using Neon.
2. Create or select the database for AtriumLib.
3. Obtain the PostgreSQL connection string.
4. Configure the connection string as `DATABASE_URL` in the backend environment.

The database connection string must remain private and must not be committed to GitHub.

### Prisma Configuration

The project uses Prisma 7 with a PostgreSQL adapter.

The Prisma schema defines the PostgreSQL provider, while the database connection configuration is supplied through the Prisma configuration and runtime environment.

Generate Prisma Client and apply the production migrations:

```bash
cd api
npx prisma generate
npx prisma migrate deploy
```

The database seed command can be used where initial demonstration data is required:

```bash
npm run db:seed
```

The database must be accessible to the deployed backend.

## 3. Backend Deployment – Render

### Create the Web Service

1. Open Render.
2. Create a new Web Service.
3. Connect the GitHub repository containing AtriumLib.
4. Select the repository and configure the service.

### Build Configuration

| Setting        | Value                                             |
| -------------- | ------------------------------------------------- |
| Root Directory | `api`                                             |
| Runtime        | Node.js                                           |
| Build Command  | `npm ci && npx prisma generate && npm run build`  |
| Start Command  | `npx prisma migrate deploy && npm run start:prod` |

The build command installs dependencies, generates Prisma Client and compiles the NestJS application.

The start command applies pending production migrations before starting the API.

### Backend Environment Variables

Configure the following variables in the Render dashboard:

| Variable         | Value / Purpose                                     |
| ---------------- | --------------------------------------------------- |
| `DATABASE_URL`   | Neon PostgreSQL connection string                   |
| `JWT_SECRET`     | Secure secret used for JWT signing and verification |
| `JWT_EXPIRES_IN` | Token lifetime, configured as `1d`                  |
| `CLIENT_URL`     | Public Vercel frontend origin                       |

Do not put actual secret values in this document or in the GitHub repository.

### Backend Verification

After deployment:

1. Check the Render deployment logs.
2. Confirm that dependency installation and the production build complete.
3. Confirm that Prisma migrations execute successfully.
4. Confirm that the NestJS application starts.
5. Open the public API URL.
6. Verify the root, catalogue, genre and study-space endpoints.

Public endpoints used for basic verification include:

- `/`
- `/books`
- `/genres`
- `/spaces`

The deployed API URL is:

`INSERT_RENDER_URL`

## 4. Frontend Deployment – Vercel

### Create the Vercel Project

1. Open Vercel.
2. Import the AtriumLib GitHub repository.
3. Select the repository.
4. Configure the project settings.

### Frontend Build Configuration

| Setting          | Value           |
| ---------------- | --------------- |
| Root Directory   | `client`        |
| Framework Preset | Vite            |
| Build Command    | `npm run build` |
| Output Directory | `dist`          |

### Frontend Environment Variable

Configure the following production environment variable:

```env
VITE_API_URL=https://YOUR-API.onrender.com
```

Replace the example URL with the actual public Render API URL.

The frontend uses `VITE_API_URL` to communicate with the deployed backend rather than relying on the local development address.

### Deploy

1. Save the project configuration.
2. Deploy the application.
3. Wait for the Vercel build to complete.
4. Open the generated deployment URL.
5. Verify that the application loads successfully.

The deployed frontend URL is:

`INSERT_VERCEL_URL`

## 5. Cross-Origin Resource Sharing (CORS)

Because the frontend and backend are hosted on separate domains, the backend must permit requests from the deployed frontend.

The `CLIENT_URL` environment variable is configured in Render with the public Vercel frontend origin.

The backend CORS configuration must allow the frontend origin to make API requests.

After changing the allowed frontend origin:

1. Save the Render environment variable.
2. Restart or redeploy the backend.
3. Open the frontend.
4. Test API requests through the browser.
5. Check the browser console and network panel for CORS errors.

## 6. Authentication and Librarian Account Setup

Public registration creates patron accounts.

To create a designated librarian demonstration account:

1. Register the account through the application.
2. Access the hosted PostgreSQL database using an authorised database administrator.
3. Update the account role:

```sql
UPDATE "User"
SET role = 'LIBRARIAN'
WHERE email = 'your-account@example.com';
```

4. Log out of the application.
5. Log in again so that a new JWT containing the librarian role is issued.

Librarian access is not exposed through public registration.

## 7. Production Verification

The following application areas should be checked after deployment.

### Frontend and API Connectivity

- Frontend loads through its public Vercel URL.
- Backend responds through its public Render URL.
- Frontend API requests use the deployed backend.
- HTTPS is used for public application communication.

### Patron Functionality

- Catalogue loads.
- Book search and genre filtering work.
- Book details are accessible.
- Registration and login work.
- Reading-list functionality works.
- Borrowing requests can be submitted.
- Study-space booking requests can be submitted.

### Librarian Functionality

- Librarian authentication and access restrictions work.
- Dashboard data loads.
- Borrowing requests can be approved or rejected.
- Checkout and return actions can be processed.
- Overdue fines can be calculated and recorded.
- Study-space bookings can be reviewed and managed.
- Overlapping booking attempts are rejected.

## 8. Deployment Configuration and Troubleshooting Considerations

The following configuration points are important when reproducing the deployment:

### Incorrect project root directory

The frontend and backend are located in separate directories. Render must use `api` as its root directory, while Vercel must use `client`.

### Frontend API configuration

The production frontend must use the deployed Render API URL through `VITE_API_URL`. A local `localhost` URL will not work for public users.

### Database connectivity

The backend requires a valid Neon PostgreSQL connection string. Database credentials must be configured through Render environment variables.

### Prisma generation and migrations

Prisma Client must be generated during the backend build. Production migrations must be applied before the application attempts to use newly required database structures.

### CORS configuration

The backend must allow the deployed Vercel origin. Incorrect frontend origin configuration can prevent browser-based API requests.

### Environment variables

Environment variables must be configured in the appropriate hosting dashboard. Changes to frontend build-time variables require a new frontend deployment.

## 9. Hosting Limitations

AtriumLib uses free-tier hosting services for demonstration purposes.

Potential limitations include:

- Render free web services may sleep after periods of inactivity and require time to wake.
- Neon free-tier database compute may scale to zero.
- Free hosting plans may have usage, storage or network quotas.
- Initial requests may be slower after inactivity.

These limitations are acceptable for a student capstone demonstration but should be considered when evaluating availability and response times.

## 10. Deployment Links

| Component         | URL                                                     |
| ----------------- | ------------------------------------------------------- |
| Frontend          | https://library-management-system-nine-bay.vercel.app/  |
| Backend API       | https://library-management-system-zjrg.onrender.com     |
| GitHub Repository | https://github.com/V3RTiX-Git/library-management-system |
