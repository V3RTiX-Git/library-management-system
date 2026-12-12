# AtriumLib

**Smart Digital Library & Study Space Management Platform**

AtriumLib is a full-stack digital library platform that helps patrons discover books, manage personal reading lists, submit borrowing requests and reserve study spaces. Librarians can oversee circulation, inventory availability, borrowing requests and study-space reservations through an operations dashboard.

The project was developed as a capstone extension of the PLP Full Stack Development specialization and supports **UN Sustainable Development Goal 4: Quality Education** by improving access to learning resources and study facilities.

## Features

### Patron experience

- Browse a digital library catalogue.
- Search by book title or author.
- Filter by genre.
- View book details, ISBN and copy availability.
- Maintain a browser-persisted reading list.
- Submit authenticated borrowing requests.
- Reserve library study spaces.
- Register and authenticate using JWT.

### Librarian operations

- Role-protected librarian dashboard.
- Catalogue and copy availability overview.
- Pending borrowing request queue.
- Approve or reject borrowing requests.
- Process checkout and return lifecycle transitions.
- Calculate overdue fines on return.
- View recorded overdue loans and fines.
- Review and confirm study-space bookings.
- Cancel eligible reservations.
- Monitor operational activity through dashboard metrics.

### Security and validation

- Password hashing using bcrypt.
- JWT bearer authentication.
- Patron and librarian role separation.
- DTO validation with NestJS ValidationPipe.
- Protected inventory and circulation operations.
- Librarian-only book and genre mutations.
- Environment-based secrets and database configuration.

## Technology Stack

| Layer              | Technologies                              |
| ------------------ | ----------------------------------------- |
| Frontend           | React, Vite, React Router                 |
| Styling            | Responsive CSS, CSS Grid, Flexbox         |
| Backend            | NestJS, TypeScript                        |
| Database           | PostgreSQL                                |
| ORM                | Prisma 7                                  |
| PostgreSQL adapter | Prisma PostgreSQL adapter / node-postgres |
| Authentication     | Passport JWT, bcrypt                      |
| Validation         | class-validator, class-transformer        |
| Testing            | Jest, Supertest                           |
| Deployment         | Vercel, Render, Neon                      |

## Architecture

```text
Patron / Librarian
        |
        v
React + Vite SPA
        |
        | HTTPS / REST / JWT
        v
NestJS API
        |
        | Prisma ORM + PostgreSQL adapter
        v
PostgreSQL Database
```

The frontend and backend are deployed independently. The frontend receives its API URL through `VITE_API_URL`. The backend receives its database connection and JWT secret through environment variables.

## Repository Structure

```text
library-management-system/
├── api/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── auth/
│   │   ├── books/
│   │   ├── genres/
│   │   ├── borrow-requests/
│   │   ├── bookings/
│   │   ├── spaces/
│   │   ├── prisma/
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── test/
│   ├── prisma.config.ts
│   └── package.json
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── index.css
│   ├── vercel.json
│   └── package.json
├── docs/
│   ├── postman_collection.json
│   └── screenshots/
├── DEPLOYMENT.md
└── README.md
```

## Data Model

- **User:** Patron or librarian account.
- **Genre:** Categorisation for books.
- **Book:** Catalogue entry with total and available copy counts.
- **BorrowRequest:** Patron request, status, due date, return date and calculated fine.
- **Space:** Bookable study space and capacity.
- **Booking:** Patron reservation with date, start/end time and status.

### Borrowing lifecycle

```text
PENDING
   |
   +--> REJECTED
   |
   +--> APPROVED --> BORROWED --> RETURNED
```

Inventory is decremented when the request is approved and incremented when a borrowed item is returned.

### Booking lifecycle

```text
PENDING --> CONFIRMED
    |          |
    v          v
CANCELLED   CANCELLED
```

Pending and confirmed bookings are considered when checking time-slot overlap.

## API Endpoints

### Authentication

| Method | Endpoint         | Access |
| ------ | ---------------- | ------ |
| POST   | `/auth/register` | Public |
| POST   | `/auth/login`    | Public |

### Books

| Method | Endpoint     | Access    |
| ------ | ------------ | --------- |
| GET    | `/books`     | Public    |
| GET    | `/books/:id` | Public    |
| POST   | `/books`     | Librarian |
| PATCH  | `/books/:id` | Librarian |
| DELETE | `/books/:id` | Librarian |

Book listing supports search, genre filtering and pagination.

### Genres

| Method | Endpoint      | Access    |
| ------ | ------------- | --------- |
| GET    | `/genres`     | Public    |
| GET    | `/genres/:id` | Public    |
| POST   | `/genres`     | Librarian |
| PATCH  | `/genres/:id` | Librarian |
| DELETE | `/genres/:id` | Librarian |

### Borrowing

| Method | Endpoint                      | Access        |
| ------ | ----------------------------- | ------------- |
| POST   | `/borrow-requests`            | Authenticated |
| GET    | `/borrow-requests/mine`       | Authenticated |
| GET    | `/borrow-requests`            | Librarian     |
| PATCH  | `/borrow-requests/:id/status` | Librarian     |

### Study spaces and bookings

| Method | Endpoint               | Access        |
| ------ | ---------------------- | ------------- |
| GET    | `/spaces`              | Public        |
| POST   | `/bookings`            | Authenticated |
| GET    | `/bookings/mine`       | Authenticated |
| GET    | `/bookings`            | Librarian     |
| PATCH  | `/bookings/:id/status` | Librarian     |

## Local Development

### Prerequisites

- Node.js compatible with the project dependencies (Node 22 or 24 LTS recommended)
- npm
- PostgreSQL
- Git

### Configure the API

```bash
cd api
npm install
```

Create `api/.env`:

```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_long_random_secret"
JWT_EXPIRES_IN="1d"
CLIENT_URL="http://localhost:5173"
```

Generate Prisma Client and apply migrations:

```bash
npx prisma generate
npx prisma migrate dev
npm run db:seed
npm run start:dev
```

The API runs at `http://localhost:3000`.

### Configure the frontend

In a second terminal:

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:3000
```

Start Vite:

```bash
npm run dev
```

The client runs at `http://localhost:5173`.

## Librarian Account Setup

Public registration creates patron accounts only.

To promote a designated demonstration account, use an authorised database administrator and update its role:

```sql
UPDATE "User"
SET role = 'LIBRARIAN'
WHERE email = 'your-account@example.com';
```

Log out and log back in so the newly issued JWT contains the librarian role.

Do not expose librarian-role assignment through public registration.

## Testing

Backend unit tests:

```bash
cd api
npm test -- --runInBand
```

Backend E2E tests:

```bash
npm run test:e2e -- --runInBand
```

Backend build:

```bash
npm run build
```

Frontend build:

```bash
cd client
npm run build
```

Frontend lint:

```bash
npm run lint
```

Tests should cover fine calculation boundaries, invalid input, public API responses, DTO validation and critical authenticated workflows.

## Environment Variables

### API

| Variable         | Purpose                                     |
| ---------------- | ------------------------------------------- |
| `DATABASE_URL`   | PostgreSQL connection string                |
| `JWT_SECRET`     | Secret used to sign and verify tokens       |
| `JWT_EXPIRES_IN` | Token lifetime                              |
| `CLIENT_URL`     | Allowed frontend origin(s), comma-separated |

### Client

| Variable       | Purpose                    |
| -------------- | -------------------------- |
| `VITE_API_URL` | Base URL of the NestJS API |

Never commit `.env` files, database credentials or JWT secrets.

## Deployment

- Frontend: Vercel static deployment.
- Backend: Render web service.
- PostgreSQL: Neon free tier.

See [DEPLOYMENT.md](DEPLOYMENT.md) for full production setup and configuration.

## Screenshots

Add final screenshots to `docs/screenshots/`:

- `catalog.png`
- `book-detail.png`
- `reading-list.png`
- `booking.png`
- `librarian-dashboard.png`

## SDG Alignment

AtriumLib aligns with **SDG 4: Quality Education** by supporting discovery and access to educational materials and facilitating organised use of learning spaces.

## Project Status

This repository represents a graduate capstone demonstration application. Free hosting plans may sleep, impose quotas or experience cold starts. The deployment is intended for demonstration and educational evaluation rather than a high-availability production library service.

## Author

Individual capstone project developed as part of the PLP Full Stack Development specialization.
