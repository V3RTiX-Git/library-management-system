# AtriumLib – Testing Documentation

## Testing Frameworks

The backend uses:

- Jest for automated unit testing.
- Supertest for HTTP-based end-to-end testing.

## Unit Testing

Unit tests are maintained alongside backend application modules under `api/src/`.

The unit tests cover isolated application logic, including fine-calculation functionality.

Run unit tests:

```bash
cd api
npm test -- --runInBand
```

## End-to-End Testing

End-to-end specifications are maintained under `api/test/`.

The final E2E suite contains four tests covering:

| Test                    | What it verifies                                       |
| ----------------------- | ------------------------------------------------------ |
| Root endpoint           | API root response                                      |
| Book catalogue          | Successful catalogue retrieval and pagination metadata |
| Genre endpoint          | Successful genre retrieval                             |
| Registration validation | Rejection of invalid registration input                |

Run the E2E suite:

```bash
cd api
npm run test:e2e -- --runInBand
```

**Final recorded result:** 4 tests passed out of 4.

## Build Verification

Backend:

```bash
cd api
npm run build
```

Frontend:

```bash
cd client
npm run build
```

## Lint Verification

```bash
cd client
npm run lint
```

## Testing Scope

The tests provide automated verification of selected API responses, input validation and application logic.

The E2E suite does not represent exhaustive coverage of every user journey. In particular, complete browser-based patron-to-librarian workflows are not claimed as automated E2E tests.
