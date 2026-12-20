# app-service

The HTTP API: accounts, sign-in with access and refresh tokens, and the signed-in user's profile. NestJS 12, TypeORM, PostgreSQL. Its DTOs (`*.dto.ts`) and `ErrorCode` (`src/common/api-error.ts`) are the API's definition; web-client mirrors them in `src/app/api/`.

## Layout

```
src/
├── main.ts, app.module.ts, app.setup.ts
├── config/env.ts            # the environment, checked at startup
├── common/                  # ApiError, the error filter, the validation pipe
├── database/                # options, the CLI's data source, migrations/
└── features/
    ├── auth/                # @nestjs/authentication: tokens, refresh-token store, Argon2id PasswordHasher; one folder per endpoint
    ├── user/                # GET and PATCH /users/me
    └── health/              # GET /health
test/                        # API tests over HTTP on a real PostgreSQL (Testcontainers)
```

One folder per endpoint (a slice): its controller only declares the route, its handler does the work, and its DTO file holds its own request and response types, even when another slice's look the same. A slice never imports another. What only one slice uses lives in its folder (`log-in/` holds the `login_attempts` entity and the limit); what two or more share sits in the feature folder.

Sign-in follows `@nestjs/authentication`: slices inject its `PasswordHasher` and `TokenService`. AuthModule provides `PasswordHasher` as `Argon2idPasswordHasher` (`features/auth/password-hasher.ts`), so hashes are Argon2id with the parameters every backend shares (`m=19456, t=2, p=1`), not the package's scrypt.

## Commands

| Command | What it does |
|---|---|
| `pnpm start:dev` | Runs in watch mode. Needs PostgreSQL and the environment below |
| `pnpm lint`, `pnpm typecheck`, `pnpm format` | Oxlint, TypeScript, Prettier |
| `pnpm test` | Unit tests, beside the code (`src/**/*.spec.ts`) |
| `pnpm test:e2e` | API tests over HTTP. Docker must be running |
| `pnpm test:cov`, `pnpm test:e2e:cov` | The same two, as BFAST runs them: they also write `coverage/` and `test-results/` |
| `pnpm migration:generate src/database/migrations/<Name>` | Writes a migration from the entities; read the SQL, then list it in `migrations/index.ts` |
| `pnpm migration:run`, `migration:revert`, `migration:show`, `migration:check` | The TypeORM CLI on `src/database/data-source.ts` |

## Environment

| Variable | Default | |
|---|---|---|
| `PORT` | `3000` | |
| `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` | port `5432` | PostgreSQL |
| `JWT_SECRET` | none | At least 32 bytes. The development value of docker-compose.yaml is refused when `NODE_ENV` is `production` |
| `ACCESS_TOKEN_TTL`, `REFRESH_TOKEN_TTL` | `15m`, `30d` | |
