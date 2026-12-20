# Bfast App

## Requirements

- Docker with Docker Compose
- VS Code with the BFAST extension, to work with the tickets in `.tracker/`
- Node.js 26 and pnpm 12, only to run a service or its tests outside Docker (`pnpm install` at the root first)

## Getting started

The same services run as two kinds of stack. Both start from `docker-compose.yaml`, and each adds a file of its own. They share no project name, port, image or data, so they can run at the same time.

| Stack | Its own file | Who starts it |
|---|---|---|
| Development | `docker-compose.dev.yaml` | You, from a terminal |
| Agent | `docker-compose.agent.yaml` | BFAST, one for each environment |

Every start first checks for the newest nginx and Node.js 26 images, so it needs a network connection.

### Development stack

```bash
docker compose -f docker-compose.yaml -f docker-compose.dev.yaml up
```

| Address | What it is |
|---|---|
| http://localhost:30600 | The web app |
| http://localhost:30600/api | API, defined by app-service's controllers and DTOs |
| `localhost:30300` | Postgres: database `bfast_react_nestjs`, user and password `postgres` |

Set `CLIENT_PORT` or `POSTGRES_PORT` to use other ports. Stop the stack with `docker compose down`; add `--volumes` to also delete its data.

### Agent stack

Create, start and stop it under **Environments** in the BFAST sidebar: one environment per ticket, plus the master environment, which runs the folder you have open. BFAST reads the compose files from `environments` in `.vscode/bfast.json` and gives each environment its own project name and the first free ports from 33000 to 35000.

The master environment, created first, normally gets these; the sidebar shows the ports of each one:

| Address | What it is |
|---|---|
| http://localhost:33000 | The web app (`AGENT_CLIENT_PORT`) |
| http://localhost:33000/api | API |
| `localhost:33001` | Postgres (`AGENT_POSTGRES_PORT`), with the same database, user and password as above |

To try the agent stack without BFAST, on ports 40600 and 40300:

```bash
docker compose -f docker-compose.yaml -f docker-compose.agent.yaml up
docker compose -f docker-compose.yaml -f docker-compose.agent.yaml down
```

## Development

### app-service

NestJS 12 with TypeORM and PostgreSQL, in `services/app-service`. In the stack it runs `pnpm migration:run && pnpm start:dev`, so a change to its source reloads at once.

- `pnpm test` runs the unit tests; `pnpm test:e2e` runs the API tests on a real PostgreSQL started by Testcontainers, so Docker must be running.
- `pnpm test:cov` and `pnpm test:e2e:cov` run the same tests and also write what BFAST shows on a ticket's Tests tab: a JUnit report (`test-results/`) and the coverage (`coverage/`), both ignored by git.
- A schema change: edit the entity, then `pnpm migration:generate src/database/migrations/<Name>` with the stack's database reachable, read the SQL, and add the class to the end of `src/database/migrations/index.ts`.
- In production, run the migrations as a step of their own before the new version starts: `node ./node_modules/typeorm/cli.js migration:run -d dist/database/data-source.js`. Set `JWT_SECRET` to a secret of at least 32 bytes; the development one is refused.

### web-client

React with Vite, in `services/web-client`. In the stack, nginx serves Vite's dev server, so a change reloads in the browser at once. To run it on the host instead: `pnpm dev` there, with the stack up for the API.

- The calls to the API and their types are in `src/app/api/api.ts`, the error codes in `src/app/api/errors.ts`: change them together with app-service's DTOs and `ErrorCode`.
- Texts live in `src/app/i18n/locales/`, one file per language, Vietnamese by default. A new language is a file there, a line in `src/app/i18n/index.ts` and a flag in `src/components/Flag.module.css`.

### End-to-end tests

Playwright in `e2e/`, on the running stack, one test per test case ticket. Install the browser once with `pnpm --dir e2e exec playwright install chromium`, start the stack, then `pnpm --dir e2e test`. Each test's video and trace are copied to `e2e/evidence/<test case id>.*`; in VS Code, **Run Tests** on a ticket of `.tracker/` runs its test cases and attaches them.

### Tests in BFAST

A ticket's **Tests** tab in VS Code has one tab per place the tests run in. They are set up under `tests` in `.vscode/bfast.json`.

| Tab | What it runs | Needs |
|---|---|---|
| Project | The ticket's test cases, with Playwright | The master environment |
| app-service | `pnpm test:cov` (unit) and `pnpm test:e2e:cov` (API, on a PostgreSQL of its own) | Docker, for the API tests |
| web-client | `pnpm test:cov` (unit) | |
