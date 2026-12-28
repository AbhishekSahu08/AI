# Auth Demo

React + Spring Boot authentication demo with a browser-only sales analytics dashboard.

## Stack

- Backend: Java 25, Spring Boot 4.1.1, Spring MVC, Spring Data JPA, BCrypt, PostgreSQL JDBC driver.
- Frontend: React 18.3.1, Vite 5.4.10, React Router 7.18.8, Recharts 3.11.3, Papa Parse 5.7.2.
- Containers: PostgreSQL 17 Alpine, Maven/Eclipse Temurin 25 Alpine, Node 22 Alpine, Nginx 1.27 Alpine.

## Quick start

### Local

1. Install Java 25, Maven, Node.js 22, npm, and PostgreSQL.
2. Configure a PostgreSQL database for the backend. The current [application.properties](./backend/src/main/resources/application.properties) contains a hard-coded PostgreSQL connection and does not yet consume `DB_*` variables; do not commit credentials.
3. Run the backend:

   ```bash
   cd backend
   mvn spring-boot:run
   ```

4. Run the frontend in a second terminal:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

Open `http://localhost:5173`.

### Docker Compose

```bash
docker compose up --build
```

Open `http://localhost` or the configured `FRONTEND_PORT`. Compose currently uses PostgreSQL, but [schema.sql](./schema.sql) is MySQL syntax and the backend ignores Compose’s database environment variables. Resolve this before relying on Compose; see [troubleshooting](./docs/troubleshooting.md).

## API

- `GET /` — health response.
- `POST /api/auth/register` — register `{ "username": "alice", "password": "secret" }`.
- `POST /api/auth/login` — login with the same shape.

The app returns JSON and BCrypt-hashes passwords, but does not issue JWTs or server sessions. The frontend stores the returned username in `sessionStorage`.

## Documentation

- [Requirements](./docs/requirements.md)
- [Architecture](./docs/architecture.md)
- [Development](./docs/development.md)
- [API reference](./docs/api.md)
- [Testing](./docs/testing.md)
- [Operations and CI/CD](./docs/operations.md)
- [Troubleshooting](./docs/troubleshooting.md)
- [ADR: database and hosting](./docs/decisions/001-database-and-hosting.md)
- [Free deployment notes](./FREE_DEPLOY.md)

## Repository notes

The repository has no backend/frontend test source files. CI/CD currently contains MySQL assumptions that conflict with the PostgreSQL backend. See [troubleshooting](./docs/troubleshooting.md) for exact remediation and do not copy secrets from local configuration into documentation.
