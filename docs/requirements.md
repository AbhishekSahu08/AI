# Requirements

## Purpose

Auth Demo is a React/Spring Boot demonstration application. It lets a user register, log in, view a protected welcome screen, and explore a bundled Superstore sales CSV in a browser dashboard.

## Core flows

1. **Register**: submit a username and password; the API validates the input, stores a BCrypt password hash, and returns the username.
2. **Login**: submit the same credentials; the API verifies the BCrypt hash and returns the username. The frontend stores only that username in `sessionStorage`.
3. **Post-login**: view the welcome screen, log out, or open the sales dashboard.
4. **Sales dashboard**: load `frontend/public/superstore.csv`, switch between Overview/Analysis/Insights, filter by year/month/region/segment/category, and reset filters.

## Acceptance criteria

- A valid registration returns HTTP `201` and a success message.
- A duplicate username returns HTTP `409`.
- Missing/blank credentials or a username longer than 50 characters returns HTTP `400`.
- Valid credentials return HTTP `200`; invalid credentials return HTTP `401`.
- A successful login navigates to `/welcome` and a logged-out user cannot access `/welcome` or `/dashboard` through the frontend routes.
- Logout clears the frontend session username and returns the user to `/`.
- The dashboard loads the bundled CSV and renders filterable charts without requiring another API endpoint.
- The backend health endpoint `/` returns `{ "status": "ok", "service": "auth-demo-api" }`.
