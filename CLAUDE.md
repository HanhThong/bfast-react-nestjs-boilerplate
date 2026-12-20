# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository layout

| Path | What it is |
|---|---|
| `services/app-service` | NestJS 12 API: accounts, sign-in, the user's profile. Vertical slices under `src/features/` |
| `services/web-client` | React 19, Vite 8, Redux Toolkit with RTK Query, React Router 8, i18next (8 languages) |
| `e2e/` | Playwright on the running stack, one test per test case of `.tracker/` |
| `.local/nginx/default.conf` | Routes of the local stack |
| `.tracker/` | BFAST tickets |
| `.vscode/bfast.json` | BFAST settings: environments, tests, MCP server |

## Running the stack

```bash
docker compose -f docker-compose.yaml -f docker-compose.dev.yaml up -d
```

- Everything is served by nginx on http://localhost:30600 (`CLIENT_PORT`). Postgres is on port 30300 (`POSTGRES_PORT`).
- nginx cuts the `/api` prefix: `/api/auth/login` reaches app-service as `/auth/login`. The backend has no route prefix of its own.
- Node stays on version 26: `node:26-alpine`, and `node-version: 26` in CI. nginx follows the newest release (`nginx:alpine`). Every `up` checks the registry for a newer image of both.
- app-service never migrates when it boots. Its compose command runs the migrations first, then starts the app.
- BFAST starts its own environments with `docker-compose.agent.yaml`, on ports it chooses. Do not hard-code ports.

## Commands

app-service (`services/app-service`):

```bash
pnpm start:dev        # watch mode; needs Postgres (the stack's, on port 30300)
pnpm lint && pnpm typecheck
pnpm test             # unit tests beside the code (src/**/*.spec.ts)
pnpm test:e2e         # API tests over HTTP on a real PostgreSQL (Testcontainers: Docker must run)
pnpm test:cov         # the unit tests as BFAST runs them: also coverage/ and test-results/unit.xml; test:e2e:cov likewise
pnpm migration:generate src/database/migrations/<Name>   # from the entities; read the SQL it writes
pnpm migration:run | migration:revert | migration:check
```

web-client (`services/web-client`):

```bash
pnpm dev              # Vite on :5173; /api goes to the stack on :30600
pnpm lint && pnpm test && pnpm build
pnpm test:cov         # as BFAST runs them: also coverage/ and test-results/unit.xml
```

e2e (`e2e/`, against the running stack on `CLIENT_PORT`, or `AGENT_CLIENT_PORT` in a BFAST environment):

```bash
pnpm --dir e2e exec playwright install chromium   # once
pnpm --dir e2e test                               # every test
pnpm --dir e2e exec playwright test --grep "TC-1.2.1.1 "   # one test case, as BFAST runs it
E2E_SLOW=1 pnpm --dir e2e test                    # slowed down, for a video a person can follow
```


## The API

app-service defines the API: each slice's controller and DTOs, and `ErrorCode` in `src/common/api-error.ts`. There is no separate contract file. web-client mirrors the DTOs by hand in `src/app/api/api.ts` and the error codes in `src/app/api/errors.ts`, and nothing checks the two sides against each other but the Playwright tests.

- Change a DTO or an error code and its mirror in web-client in the same change. A new error code also needs its text in every language file.
- Paths have no `/api` prefix: nginx cuts it.
- The mobile app calls the same API. Removing or renaming a field, a route or an error code breaks it: add the new one, move the clients, then remove the old one in a later change.

## Accounts

- Every error has the shape `{ statusCode, code, message }`. Clients decide on `code`, never on `message`.
- app-service owns usernames and passwords. Never log or return a password, a password hash or a token.
- A wrong username and a wrong password get the same error.
- The web keeps its refresh token in an `HttpOnly` cookie; the mobile app gets it in the response body.

## Conventions

- The JavaScript services are one pnpm workspace (`pnpm-workspace.yaml`) with one `pnpm-lock.yaml` at the root. Run a service's scripts from its own folder. After changing a dependency, run `pnpm install` at the root and commit the lockfile: the stack installs with `--frozen-lockfile`.
- app-service is split by what the user does: `src/features/<feature>/<slice>/` holds one endpoint's controller, DTO and handler. A controller only declares the route and calls its handler; the handler does the work with TypeORM's `Repository` directly. A slice owns its request and response DTOs and never shares them, even when another slice's look the same. A slice never imports another slice: what only one slice uses stays in its folder, what two slices share moves up to the feature folder, what several features share goes to `src/common/`.
- Every route needs an access token (`@nestjs/authentication`'s global guard); a public one is marked `@Public()`. Passwords go through the package's `PasswordHasher`, which AuthModule provides as `Argon2idPasswordHasher` (`features/auth/password-hasher.ts`): Argon2id with `m=19456, t=2, p=1`, never the package's default scrypt. A module outside `auth` that needs passwords provides it the same way. Sign-in is limited by the `login_attempts` table, never `@nestjs/throttler`.
- Errors are `ApiError(status, code, message)` with a code from `ErrorCode` in `src/common/api-error.ts`; anything else becomes a 500.
- The schema changes only through migrations in `src/database/migrations/`, listed in order in `index.ts`. Never edit a migration that was merged; add a new one.
- web-client calls the API only through the endpoints in `src/app/api/api.ts`. The access token lives in the Redux store, never in localStorage; the refresh token is an HttpOnly cookie. `base-query.ts` renews an expired token once for all requests.
- Every text the user reads comes from `src/app/i18n/locales/<language>.json`, and every language file has the same keys (a test checks it). An API error is shown by its `code` (`errors.<CODE>`), never its `message`.
- web-client is split by what the user does, like app-service: `src/features/<feature>/`. A component, hook or style used by one feature lives in that feature's folder; `src/components/` holds only what two or more features use, and `src/app/` the app's wiring (store, API, i18n, the page layout).
- Styles: the tokens in `src/index.css` (blue accent, 4 px spacing grid), one CSS Module per component. The UI designs in the tracker (`UI-*.html`) are the reference for a screen.
- Every test case ticket in `.tracker/` has exactly one Playwright test whose title starts with its id and a space (`TC-1.2.1.1 A wrong password shows the shared error`), and every test has a ticket. BFAST runs a test case with `--grep "<id> "` and files the video and trace the evidence reporter copies to `e2e/evidence/<id>.*`. A test makes its own account through the API (`api.createAccount()`), so tests run in any order. A criterion about the API alone is tested through `api` (`e2e/api/app-api.ts`, sessions as the mobile app keeps them), never against one backend's code: the same tests check every backend.
- Specs import `test` and `expect` from `e2e/fixtures/test.ts`, and reach the page through the page objects in `e2e/pages/`, which find fields by `name` and languages by their own name, so they work in every language.

## Tickets

- Work is tracked by BFAST in `.tracker/`. Read and change tickets through the `bfast` MCP server (`.mcp.json`), which runs while the project is open in VS Code with the BFAST extension.
- Do not edit a ticket's `metadata.yaml` or `history.md`: BFAST writes them.
