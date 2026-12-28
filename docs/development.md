# Development

## Prerequisites

- Java 25 and Maven.
- Node.js 22 and npm.
- PostgreSQL for the backend’s current driver/configuration.
- Docker Engine and the Compose plugin for container development.

## Local run

1. Create a PostgreSQL database and user, then configure the backend connection. The current [application.properties](../backend/src/main/resources/application.properties) contains a hard-coded PostgreSQL connection; do not commit credentials.
2. Start the backend:

   ```bash
   cd backend
   mvn spring-boot:run
   ```

3. In another terminal install and start the frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. Open the Vite URL, normally `http://localhost:5173`. The frontend default API base is `http://localhost:8080`.

## Docker Compose

```bash
docker compose up --build
```

Open `http://localhost` (or the configured `FRONTEND_PORT`). Compose currently starts PostgreSQL 17, but the mounted [schema.sql](../schema.sql) is MySQL syntax and the backend properties do not consume Compose’s `DB_*` values. Resolve those mismatches first; see [troubleshooting](./troubleshooting.md).

## Structure

```text
backend/                 Spring Boot Maven service
frontend/                Vite React application and Nginx image
schema.sql               Database initialization script (currently MySQL syntax)
docker-compose.yml       Local/container deployment topology
.github/workflows/       CI and CD workflows
docs/                    Project documentation
```

## Conventions

- Keep backend layers separated into controller, service, repository, entity, and config packages.
- Keep API payloads as small Java records where practical.
- Use the existing React functional-component and hook style.
- Preserve the documented API paths and response fields when changing UI or backend code.
- Never commit `.env`, credentials, generated `target/`, `node_modules/`, or `dist/` output.
