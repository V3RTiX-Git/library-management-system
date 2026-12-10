# Library Management System

A backend library management system built using NestJS, TypeScript, Prisma ORM and PostgreSQL.

## Technologies

- Node.js
- NestJS
- TypeScript
- PostgreSQL
- Prisma ORM

## Project Structure

```text
library-management-system/
├── api/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── prisma/
│   │   │   ├── prisma.module.ts
│   │   │   └── prisma.service.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── .env.example
│   └── package.json
└── README.md
```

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
