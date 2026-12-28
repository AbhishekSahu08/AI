# Architecture

## Components

- **Frontend**: React 18.3.1, Vite 5.4.10, React Router, Recharts, and Papa Parse. It calls the auth API and performs sales analytics in the browser.
- **Backend**: Spring Boot 4.1.1 on Java 25. Spring MVC exposes auth and health endpoints; Spring Data JPA persists `User`; Spring Security Crypto supplies BCrypt hashing.
- **Database**: the backend source is configured for PostgreSQL (`org.postgresql:postgresql`, `jdbc:postgresql`, `org.postgresql.Driver`). The entity maps to the `users` table.
- **Docker/Nginx**: the frontend image builds static assets and serves them with Nginx on port 80. Nginx proxies `/api/` to the Compose `backend:8080` service. The backend image listens on 8080.
- **Deployment topology**: the CD workflow publishes two GHCR images and deploys them to a Docker host running Compose. The frontend is the public entry point; the backend is internal to the Compose network; PostgreSQL uses a named volume.

## Mermaid

```mermaid
flowchart LR
  Browser --> Nginx[Frontend Nginx :80]
  Nginx -->|/api/*| Backend[Spring Boot :8080]
  Browser -->|/dashboard| Static[React + superstore.csv]
  Backend --> DB[(PostgreSQL)]
```

## Responsibilities

- `frontend/src/App.jsx`: auth forms, sessionStorage username, protected routes, and CSV dashboard.
- `backend/.../auth`: request/response records, validation, BCrypt registration/login service, and controllers.
- `backend/.../user`: JPA entity and repository for users.
- `backend/.../config`: BCrypt bean and explicit CORS allow-list.
- `docker-compose.yml`: PostgreSQL, backend, frontend, health check, proxy network, and persistent volume.

The live configuration is currently inconsistent. See [troubleshooting](./troubleshooting.md) before using Compose, CI, CD, or the free-hosting guide.
