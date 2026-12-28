# Testing

## Automated commands

Backend:

```bash
cd backend
mvn test
mvn verify
```

Frontend:

```bash
cd frontend
npm ci
npm run build
```

No repository test source files were found for backend or frontend. The workflows do run Maven verification/tests and a Vite production build, but their database commands currently assume MySQL while the backend uses PostgreSQL.

## Manual checklist

- Open the frontend and register a new username.
- Confirm duplicate registration is rejected.
- Log in with the new password and confirm the welcome screen appears.
- Refresh `/welcome`; confirm the username remains available in the current browser session.
- Open **Load Sales Dashboard** and verify the CSV, charts, tabs, filters, and reset button.
- Log out and confirm `/welcome` and `/dashboard` redirect to `/`.
- Call `GET /` and both auth endpoints directly, checking status codes and JSON fields in [api.md](./api.md).
- Test the deployed frontend’s `/api/auth/register` path and browser console for CORS/network errors.
