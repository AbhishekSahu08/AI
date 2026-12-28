# API

Base URL: `http://localhost:8080` during local development. In Compose, use the frontend origin and `/api`; Nginx proxies that path to the backend.

## `GET /`

Health response, HTTP `200`:

```json
{ "status": "ok", "service": "auth-demo-api" }
```

## `POST /api/auth/register`

Request JSON:

```json
{ "username": "alice", "password": "secret" }
```

Success, HTTP `201`:

```json
{ "message": "Registration successful", "username": "alice" }
```

Errors: HTTP `400` for missing/blank fields or username longer than 50 characters; HTTP `409` with message `Username is already registered` for duplicates.

## `POST /api/auth/login`

Request JSON is the same as registration. Success, HTTP `200`:

```json
{ "message": "Login successful", "username": "alice" }
```

Errors: HTTP `400` for invalid input; HTTP `401` with message `Invalid username or password` for an unknown username or wrong password.

## Error handling, CORS, and auth

The service throws Spring `ResponseStatusException`; error JSON is Spring’s standard error response and can vary for malformed JSON. Passwords are stored as BCrypt hashes. No JWT, server session, cookie, or Spring Security authentication filter is implemented. The frontend uses `sessionStorage` only to preserve the returned username in the browser.

Configured CORS origins are `http://localhost:5173` and the existing Vercel frontend origin. Any separately hosted frontend origin must be added in `CorsConfig` or use the Compose Nginx proxy.
