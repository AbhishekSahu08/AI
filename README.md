# React + Spring Boot + MySQL Authentication Demo

## 1. Create the database

Open MySQL Workbench and run [`schema.sql`](./schema.sql).

## 2. Configure and run the backend

Use [`.env.example`](./.env.example) as the list of environment variables to export when needed. The backend also has local-development defaults in [`application.properties`](./backend/src/main/resources/application.properties), so `mvn spring-boot:run` still works with the existing local MySQL setup. Then run:

```bash
cd backend
mvn spring-boot:run
```

The API starts at `http://localhost:8080`.

Endpoints:

- `POST /api/auth/register` with `{ "username": "alice", "password": "secret" }`
- `POST /api/auth/login` with the same JSON shape

The backend stores only BCrypt hashes. It does not include full Spring Security auto-configuration.

## 3. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

This is a deliberately simple demo authentication flow: it validates credentials and returns JSON, but does not issue a session or JWT token.

## Deployment / CD

The CD workflow in [`.github/workflows/cd.yml`](./.github/workflows/cd.yml) runs on pushes to `main` and can also be started from the **Actions** tab with **Run workflow**. It builds and tests both applications, publishes `backend` and `frontend` images to GHCR, then deploys them to a Linux host running Docker Compose over SSH.

Configure these GitHub **Repository secrets** before deploying:

- `SERVER_HOST` — public hostname or IP of the Docker server.
- `SERVER_USER` — SSH user.
- `SERVER_SSH_KEY` — private SSH key for that user.
- `SERVER_APP_DIR` — absolute directory on the server, such as `/opt/auth-demo`.
- `DB_NAME` — `auth_demo` for the included [`schema.sql`](./schema.sql).
- `DB_USERNAME` — MySQL application user, such as `auth_user`.
- `DB_PASSWORD` — MySQL application password.
- `MYSQL_ROOT_PASSWORD` — MySQL root password.
- `GHCR_USERNAME` — GitHub username or machine-user name used by the server to pull private images.
- `GHCR_TOKEN` — GitHub PAT with `read:packages` permission (omit only if the GHCR packages are public and remove the login step accordingly).

The server must have Docker Engine and the Docker Compose plugin installed. The workflow copies [`docker-compose.yml`](./docker-compose.yml) and [`schema.sql`](./schema.sql) to `SERVER_APP_DIR`, creates the server `.env`, logs into GHCR, pulls the latest images, and runs `docker compose up -d`. The MySQL volume is persistent; `schema.sql` is automatically applied only when MySQL initializes a new volume.
