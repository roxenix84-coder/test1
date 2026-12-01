# RISPL Next.js user API

Minimal Next.js App Router and TypeScript project using the existing PostgreSQL database through `DATABASE_URL`. No ORM, Payload, auth, Swagger, or customer/restaurant code.

## Run locally

1. Copy `.env.example` to `.env.local` and set the existing PostgreSQL URL. Keep it out of Git.
2. Run `npm install`.
3. Run `npm run dev` and open `http://localhost:3000`. The `predev` script creates `public."USER_ROLE"` automatically if it does not exist. `npm run start` also checks the table before serving production traffic.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/users` | Create `{ "name": "Asha", "email": "asha@example.com" }`; role defaults to `USER` |
| GET | `/api/users` | List users; `?id=1` reads one |
| PATCH | `/api/users/1` | Change `name` and/or `email` |
| DELETE | `/api/users/1` | Delete one |

Responses are JSON. Invalid input returns 400, unknown IDs 404, duplicate email 409, and unexpected database failures 500. Only the database assigns `id`, `role`, and timestamps. The API intentionally does not accept role changes until authorization is designed.

**TODO(auth): Add authentication and authorization before these endpoints are reachable by the public. Do not deploy this API to a public environment yet.**

Run `npm run lint`, `npm run type-check`, and `npm run build` before deployment. GitHub Actions CI runs those checks on pull requests and pushes to `main`. CD currently contains a marked placeholder because the SSH server details and secrets have not been supplied.
