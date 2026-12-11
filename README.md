# Library Management System

A full-stack library management system developed as part of the PLP Full Stack Development specialization. The project demonstrates a React client and NestJS REST API backed by PostgreSQL and Prisma, with authentication, role-based access, a reading list, borrowing requests, and study-space bookings.

## Technologies

- **Frontend:** React, Vite, React Router
- **Backend:** NestJS, TypeScript
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** JWT / Passport
- **Validation:** `class-validator`
- **Testing:** Jest

## Project Structure

```text
library-management-system/
├── api/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── auth/
│   │   │   ├── dto/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── jwt-auth.guard.ts
│   │   │   ├── jwt.strategy.ts
│   │   │   ├── roles.decorator.ts
│   │   │   └── roles.guard.ts
│   │   ├── books/
│   │   ├── genres/
│   │   ├── borrow-requests/
│   │   │   ├── dto/
│   │   │   │   ├── create-borrow-request.dto.ts
│   │   │   │   └── update-borrow-status.dto.ts
│   │   │   ├── borrow-requests.controller.ts
│   │   │   ├── borrow-requests.module.ts
│   │   │   └── borrow-requests.service.ts
│   │   ├── bookings/
│   │   │   ├── dto/
│   │   │   │   └── create-booking.dto.ts
│   │   │   ├── bookings.controller.ts
│   │   │   ├── bookings.module.ts
│   │   │   └── bookings.service.ts
│   │   ├── spaces/
│   │   │   ├── spaces.controller.ts
│   │   │   ├── spaces.module.ts
│   │   │   └── spaces.service.ts
│   │   ├── common/
│   │   │   └── fine-calculator.ts
│   │   ├── prisma/
│   │   │   ├── prisma.module.ts
│   │   │   └── prisma.service.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── prisma.config.ts
│   ├── package.json
│   └── tsconfig.json
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   │   └── ReadingListContext.jsx
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── BookDetail.jsx
│   │   │   ├── ReadingListPage.jsx
│   │   │   ├── SpaceBookingPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

> The tree documents the principal files and feature areas; exact supporting files (styles, guards, DTOs, tests and configuration) may vary with the implementation.

## Features

### Catalog and genres

- Browse and view book details.
- Organize books by genre.
- Backend REST endpoints for books and genres.

### Authentication and authorization

- User registration and login.
- JWT-protected API routes.
- Role-based authorization for librarian-only operations.

## Database Models

The database contains four main components:

- **User:** Stores library users and their roles.
- **Role:** An enum defining PATRON and LIBRARIAN.
- **Genre:** Stores book genres.
- **Book:** Stores book information and references its genre.

## Schema Decisions

The Book model references Genre through a foreign key (`genreId`) rather than embedding genre information directly into each book.

This design follows relational database principles and avoids unnecessary duplication of data. Multiple books can belong to the same genre, while the genre information is stored only once in the Genre table.

The relationship is implemented using Prisma's `@relation` attribute, which connects the `genreId` foreign key in Book to the `id` primary key in Genre.

This makes it easier to manage genres independently, maintain data consistency and retrieve related books through database relationships.

## Database Migrations

The project uses Prisma Migrate to manage database schema changes.

Run:

```bash
npx prisma migrate dev --name init
```

## Database Seeding

The seed script inserts four genres and twenty sample books.

Run:

```bash
npx tsx prisma/seed.ts
```

## Running the Application

Navigate to the API directory:

```bash
cd api
npm install
npm run start:dev
```

Ensure a valid DATABASE_URL is configured in the local `.env` file before running the application.

## Configuration

Copy `.env.example` to `.env` and provide your own PostgreSQL connection string.

Never commit real database credentials.

## Week 2 API

### Authentication

- POST /auth/register
- POST /auth/login

Passwords are hashed using bcrypt. Authentication uses JWT bearer tokens.
New users are assigned the PATRON role by default.

### Books

- GET /books
- GET /books/:id
- POST /books
- PATCH /books/:id
- DELETE /books/:id

Book listing supports genre filtering, title/author search and pagination.
Create, update and delete operations require a valid JWT belonging
to a LIBRARIAN.

### Genres

- GET /genres
- GET /genres/:id
- POST /genres
- PATCH /genres/:id
- DELETE /genres/:id

### Authorization

JWT authentication is implemented using Passport.
RolesGuard checks the authenticated user's role against required roles.

### Validation

Global ValidationPipe validates incoming DTOs, removes unexpected
properties and rejects non-whitelisted input.

### Postman

The collection is available at docs/postman_collection.json.

## Week 3: Library Catalog and Search

### Overview

Week 3 introduces a React-based frontend for the Library Management System, providing patrons with an interface to browse the library catalog, search for books, filter by genre, and view individual book details.

The frontend communicates with the existing NestJS REST API developed in the previous weeks.

### Technologies Used

- React
- Vite
- JavaScript (JSX)
- React Router DOM
- CSS
- Fetch API
- NestJS REST API
- PostgreSQL (via Prisma ORM)

### Frontend Structure

The frontend is located in the `client/` directory.

```text
client/
├── .env
├── index.html
├── package.json
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── components/
    │   ├── BookGrid.jsx
    │   ├── BookCard.jsx
    │   └── SearchBar.jsx
    └── pages/
        ├── HomePage.jsx
        └── BookDetail.jsx
```

### Features Implemented

**1. Library Catalog**

- Displays books in a responsive grid layout.
- Each book is presented using a reusable BookCard component.
- Displays book titles, authors, genres, and availability.

**2. Book Search**

- Live search by book title or author.
- Debounced search input using `useEffect` and `setTimeout`.
- Clears previous timers to avoid unnecessary API requests.

**3. Genre Filtering**

- Retrieves available genres from the backend.
- Allows patrons to filter books by genre.
- Supports browsing the complete catalog through the All Genres option.

**4. Book Details**

- Individual book detail pages using React Router.
- Dynamic routing through `/books/:id`.
- Displays book information including ISBN, genre, publication year, and copy availability.

**5. Application States**

- Loading indicators while retrieving data.
- Error messages when API requests fail.
- Empty-state messages when no matching books are found.

### Frontend and Backend Integration

The React frontend communicates with the NestJS backend through HTTP requests.

The backend URL is configured using the Vite environment variable:

`VITE_API_URL=http://localhost:5173`

The following API endpoints are consumed:

| Method | Endpoint          | Purpose                          |
| ------ | ----------------- | -------------------------------- |
| GET    | `/books`          | Retrieve the book catalog        |
| GET    | `/books?search=`  | Search books by title or author  |
| GET    | `/books?genreId=` | Filter books by genre            |
| GET    | `/books/:id`      | Retrieve individual book details |
| GET    | `/genres`         | Retrieve available genres        |

Search and genre filters can be combined in the same request.

### Running the Application

The backend and frontend run independently in separate terminals.

**Backend:**

```bash
cd api
npm install
npm run start:dev
```

**Frontend:**

```bash
cd client
npm install
npm run dev
```

The frontend is available at:

`http://localhost:5173`

The backend API is available at:

`http://localhost:3000`

### Environment Configuration

Create a `.env` file inside the `client/` directory:

```env
VITE_API_URL=http://localhost:5173
```

Do not commit environment files containing private credentials or connection strings.

### Week 4 — Client state and user workflows

- React Context and reducer-based reading-list state.
- Reading list persisted in browser `localStorage`.
- Add/remove books and clear the saved list.
- Login and registration forms with JWT handling.
- Protected client routes.
- Space-booking form with client-side validation for date and time.
- Booking form was initially a client-side workflow; Week 5 connects it to the API.

### Week 5 — Borrowing and space-booking API integration

- Prisma models and database migration for borrow requests, spaces and bookings, including lifecycle statuses and relationships.
- Borrow-request API for patrons and librarian review/status management.
- Availability validation and inventory adjustment when a request is approved/returned (as implemented in the service).
- Fine calculation for overdue returns, with unit tests for on-time and late return scenarios.
- Space listing endpoint for populating the booking form.
- Booking creation endpoint with validation and overlap/conflict checking for the selected space and time window.
- User-specific and librarian-accessible request/booking views, protected by JWT and role guards.
- Client reading-list borrowing action submits a borrow request to the API.
- Space-booking form submits bookings to the API and displays success/error feedback.

## API Feature Routes

The routes below reflect the intended feature surface; verify exact route decorators in the controllers if your local implementation differs.

| Method  | Route                         | Purpose                    | Access        |
| ------- | ----------------------------- | -------------------------- | ------------- |
| `POST`  | `/auth/register`              | Register an account        | Public        |
| `POST`  | `/auth/login`                 | Log in and obtain JWT      | Public        |
| `GET`   | `/books`                      | Browse catalog             | As configured |
| `GET`   | `/genres`                     | Browse genres              | As configured |
| `POST`  | `/borrow-requests`            | Submit a borrow request    | Authenticated |
| `GET`   | `/borrow-requests/mine`       | View own borrow requests   | Authenticated |
| `GET`   | `/borrow-requests`            | List all borrow requests   | Librarian     |
| `PATCH` | `/borrow-requests/:id/status` | Update request/loan status | Librarian     |
| `GET`   | `/spaces`                     | List bookable spaces       | As configured |
| `POST`  | `/bookings`                   | Create a space booking     | Authenticated |
| `GET`   | `/bookings/mine`              | View own bookings          | Authenticated |
| `GET`   | `/bookings`                   | View all bookings          | Librarian     |

## Local Development

### Prerequisites

- Node.js and npm
- PostgreSQL database
- Environment variables configured for the API and client

### Backend

```bash
cd api
npm install
```

Configure `DATABASE_URL` in the API environment and apply migrations:

```bash
npx prisma migrate dev
npx prisma generate
npm run db:seed
npm run start:dev
```

If your project uses a different configured seed script, run the matching command from `api/package.json`. Do not commit real secrets or `.env` files.

### Frontend

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Set `VITE_API_URL` to the backend base URL (for local development, commonly `http://localhost:3000`).

## Validation and Testing

From `api/`:

```bash
npx tsc --noEmit
npm test
```

Run the tests configured in the project; the fine-calculator unit tests should cover no-late-days/on-time returns and positive late-day fines.

## Notes

- A user must be authenticated to submit borrowing requests or bookings.
- Librarian-only endpoints require a valid JWT and the librarian role.
- Ensure seed data creates the spaces and catalog records expected by the frontend.
- Do not expose database credentials, JWT secrets, or other environment secrets in source control.
