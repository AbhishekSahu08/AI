# React + Spring Boot + MySQL Authentication Demo

## 1. Create the database

Open MySQL Workbench and run [`schema.sql`](./schema.sql).

## 2. Configure and run the backend

Open [`backend/src/main/resources/application.properties`](./backend/src/main/resources/application.properties) and replace `YOUR_MYSQL_PASSWORD` with your MySQL password. Then run:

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
