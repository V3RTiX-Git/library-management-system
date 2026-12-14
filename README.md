# AtriumLib

**Smart Digital Library & Study Space Management Platform**

**Discover knowledge. Find your space.**

AtriumLib is a full-stack digital library and study-space management platform that enables patrons to discover books, maintain personal reading lists, submit borrowing requests and reserve study spaces.

Librarians can manage catalogue operations, monitor inventory availability, process borrowing requests, manage returns and overdue fines, and oversee study-space reservations through a dedicated operations dashboard.

The project was developed as a capstone extension of the PLP Full Stack Development specialization. It supports **UN Sustainable Development Goal 4: Quality Education** by improving access to learning resources and organised study facilities.

---

## Live Application

| Component   | Deployment                                                                         |
| ----------- | ---------------------------------------------------------------------------------- |
| Frontend    | [Open AtriumLib – Vercel](https://library-management-system-nine-bay.vercel.app/)  |
| Backend API | [Open AtriumLib API – Render](https://library-management-system-zjrg.onrender.com) |
| Source Code | [GitHub Repository](https://github.com/V3RTiX-Git/library-management-system)       |

The frontend and backend are independently deployed. The application uses a hosted PostgreSQL database.

**Note:** The backend may take some time to respond after inactivity because of free-tier hosting limitations.

---

## Features

### 1. Patron Experience

- Browse a digital library catalogue.
- Search books by title or author.
- Filter books by genre.
- View book details, ISBN and copy availability.
- Maintain a browser-persisted personal reading list.
- Submit authenticated borrowing requests.
- Reserve available library study spaces.
- Register and authenticate using JWT-based authentication.

### 2. Librarian Operations

- Access a role-protected librarian dashboard.
- View catalogue and inventory availability.
- Monitor pending borrowing requests.
- Approve or reject borrowing requests.
- Process checkout and return lifecycle transitions.
- Calculate overdue fines when borrowed items are returned.
- View recorded overdue loans and fines.
- Review and confirm study-space bookings.
- Cancel eligible reservations.
- Monitor operational activity through dashboard metrics.

### 3. Security and Validation

- Password hashing using bcrypt.
- JWT bearer authentication.
- Separation of patron and librarian permissions.
- DTO validation using NestJS ValidationPipe.
- Protected borrowing and inventory operations.
- Librarian-only catalogue and genre mutations.
- Environment-based database and authentication configuration.

---

## Advanced Feature: Integrated Study-Space Reservation and Management

AtriumLib extends beyond a conventional digital book catalogue by incorporating a study-space reservation system.

Authenticated patrons can request study spaces by selecting a space, date and time slot. The backend checks existing pending and confirmed reservations to identify overlapping bookings and prevent conflicting reservations.

Librarians can review submitted reservations and manage their status through the administrative dashboard.

This feature integrates several parts of the application:

- Frontend booking interface.
- Authenticated booking requests.
- Backend booking validation.
- PostgreSQL persistence through Prisma.
- Time-slot conflict detection.
- Booking status management.
- Librarian oversight.

The feature demonstrates how the platform manages both educational resources and physical learning facilities within one application.

### Additional circulation functionality

The borrowing system also implements a borrowing lifecycle:

`PENDING → APPROVED → BORROWED → RETURNED`

Requests can also be rejected. Inventory availability is updated during the relevant circulation transitions, and overdue fines are calculated when applicable.

---

## UI/UX and Accessibility Considerations

AtriumLib uses a consistent interface designed to make library resources and study-space functionality easy to navigate.

### Responsive Design

- CSS Grid and Flexbox are used to organise application layouts.
- Page layouts are designed to adapt to different screen sizes.
- Navigation and content areas provide access to the main application features.

### Usability

- Separate patron and librarian experiences provide role-appropriate functionality.
- Catalogue search and genre filtering help users discover books.
- Clear application navigation separates catalogue, reading-list and booking functionality.
- Dashboard metrics and operational queues help librarians monitor application activity.
- Form validation and API responses provide feedback during user interactions.

### Accessibility Considerations

- Interface text and controls should remain readable and distinguishable.
- Forms should have clear labels and meaningful validation feedback.
- Interactive controls should provide understandable actions.
- Application navigation should remain consistent across pages.

These are implementation considerations rather than a claim of formal WCAG accessibility certification or a completed accessibility audit.

---

## Technology Stack

| Layer               | Technologies                             |
| ------------------- | ---------------------------------------- |
| Frontend            | React, Vite, React Router                |
| Styling             | CSS, CSS Grid, Flexbox                   |
| Backend             | NestJS, TypeScript                       |
| Database            | PostgreSQL                               |
| ORM                 | Prisma 7                                 |
| Database adapter    | Prisma PostgreSQL adapter, node-postgres |
| Authentication      | Passport JWT, bcrypt                     |
| Validation          | class-validator, class-transformer       |
| Testing             | Jest, Supertest                          |
| Frontend deployment | Vercel                                   |
| Backend deployment  | Render                                   |
| Database hosting    | Neon                                     |

---

## Architecture

```text
              Patron / Librarian
                      |
                      v
                React + Vite
                 Frontend
                      |
                 HTTPS / REST
                 JWT Auth
                      |
                      v
                 NestJS API
                      |
                Prisma ORM
                PostgreSQL
                  Adapter
                      |
                      v
               PostgreSQL
                  Database
```

The frontend and backend are deployed independently.

The frontend receives its backend API URL through `VITE_API_URL`. The backend receives its database connection string, JWT configuration and permitted frontend origin through environment variables.

---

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
├── CONTRIBUTIONS.md
├── DEPLOYMENT.md
└── README.md
```

---

## Data Model

The application uses the following primary entities:

- **User:** Represents a patron or librarian account.
- **Genre:** Categorises books.
- **Book:** Stores catalogue information, including total and available copy counts.
- **BorrowRequest:** Stores borrowing requests, status, due dates, return dates and calculated fines.
- **Space:** Represents a bookable study space and its capacity.
- **Booking:** Stores study-space reservations, dates, time slots and booking status.

### Borrowing Lifecycle

```text
             PENDING
             /     \
            v       v
        REJECTED  APPROVED
                     |
                     v
                  BORROWED
                     |
                     v
                  RETURNED
```

Inventory availability is updated during borrowing approval and return processing.

### Booking Lifecycle

```text
PENDING ------> CONFIRMED
   |                |
   v                v
CANCELLED       CANCELLED
```

Pending and confirmed bookings are considered during booking conflict checks.

The backend prevents overlapping reservations for the same study space.

---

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

### Study Spaces and Bookings

| Method | Endpoint               | Access        |
| ------ | ---------------------- | ------------- |
| GET    | `/spaces`              | Public        |
| POST   | `/bookings`            | Authenticated |
| GET    | `/bookings/mine`       | Authenticated |
| GET    | `/bookings`            | Librarian     |
| PATCH  | `/bookings/:id/status` | Librarian     |

---

## Local Development

### Prerequisites

- Node.js compatible with the project dependencies (Node 22 or 24 LTS recommended).
- npm.
- PostgreSQL.
- Git.

### Backend Setup

Clone the repository:

```bash
git clone INSERT_GITHUB_REPOSITORY_URL
cd library-management-system
```

Navigate to the API:

```bash
cd api
npm install
```

Create an `api/.env` file:

```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_long_random_secret"
JWT_EXPIRES_IN="1d"
CLIENT_URL="http://localhost:5173"
```

Generate Prisma Client and prepare the database:

```bash
npx prisma generate
npx prisma migrate dev
npm run db:seed
```

Start the backend:

```bash
npm run start:dev
```

The API runs at:

`http://localhost:3000`

### Frontend Setup

Open a second terminal and navigate to the client:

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

The frontend runs at:

`http://localhost:5173`

---

## Librarian Account Setup

Public registration creates patron accounts only.

To promote a designated demonstration account, use an authorised database administrator:

```sql
UPDATE "User"
SET role = 'LIBRARIAN'
WHERE email = 'your-account@example.com';
```

Log out and back in so that the newly issued JWT contains the librarian role.

Librarian privileges must not be exposed through public registration.

---

## Testing and Quality Assurance

The backend uses Jest for unit testing and Supertest for end-to-end API testing.

### Unit Tests

Run backend unit tests:

```bash
cd api
npm test -- --runInBand
```

The unit-testing component is intended to verify isolated application logic, including fine-calculation behaviour and relevant boundary conditions.

### End-to-End Tests

Run backend E2E tests:

```bash
npm run test:e2e -- --runInBand
```

The API E2E suite includes tests for:

- Root API response.
- Book catalogue retrieval and pagination metadata.
- Genre endpoint response.
- Registration input validation and rejection of invalid data.

The E2E tests use Supertest to exercise the NestJS application through HTTP requests.

### Build and Lint Verification

Backend:

```bash
cd api
npm run build
```

Frontend:

```bash
cd client
npm run build
npm run lint
```

The final submission should be evaluated against the actual test files in `api/src/` and `api/test/`.

---

## Environment Variables

### Backend

| Variable         | Purpose                               |
| ---------------- | ------------------------------------- |
| `DATABASE_URL`   | PostgreSQL connection string          |
| `JWT_SECRET`     | Secret used to sign and verify tokens |
| `JWT_EXPIRES_IN` | JWT token lifetime                    |
| `CLIENT_URL`     | Permitted frontend origin(s)          |

### Frontend

| Variable       | Purpose                    |
| -------------- | -------------------------- |
| `VITE_API_URL` | Base URL of the NestJS API |

Never commit `.env` files, database credentials or JWT secrets.

---

## Deployment

| Component   | Hosting |
| ----------- | ------- |
| Frontend    | Vercel  |
| Backend API | Render  |
| PostgreSQL  | Neon    |

See [DEPLOYMENT.md](./DEPLOYMENT.md) for production deployment configuration, environment variables, deployment steps and verification.

---

## Screenshots

The following screenshots demonstrate the main application interfaces.

**Catalogue**

![AtriumLib Catalogue](docs\screenshots\BookCatalog.png)

**Book Details**

![AtriumLib Book Details](docs\screenshots\BookDetails.png)

**Reading List**

![AtriumLib Reading List](docs\screenshots\ReadingList.png)

**Study-Space Booking**

![AtriumLib Study-Space Booking](docs/screenshots/Booking.png)

**Librarian Dashboard**

![AtriumLib Librarian Dashboard](docs\screenshots\LibrarianDashboard.png)

Replace any image paths above with the actual screenshot filenames in `docs/screenshots/`.

---

## SDG Alignment

AtriumLib supports **UN Sustainable Development Goal 4: Quality Education** by facilitating access to educational materials and organised learning spaces.

The application brings book discovery, borrowing management and study-space reservations into a single platform.

---

## Project Status

AtriumLib is a graduate capstone demonstration application.

The application is deployed for demonstration and educational evaluation. Free hosting plans may sleep, impose quotas or experience cold starts. It is not intended to represent a high-availability production library service.

---

## Project Documentation

- [Contribution Statement](./CONTRIBUTIONS.md)
- [Deployment Guide](./DEPLOYMENT.md)
- [Testing Documentation](./TESTING.md)
- [GitHub Repository](https://github.com/V3RTiX-Git/library-management-system)

---

## Author

Individually developed Capstone Project as part of the PLP Full Stack Development specialization by Nsama Kabaso.
