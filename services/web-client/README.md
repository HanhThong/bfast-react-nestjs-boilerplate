# web-client

The web app: sign in, sign up, and the signed-in user's home, in eight languages. React 19, Vite 8 with the React Compiler, Redux Toolkit with RTK Query, React Router 8, i18next.

## Layout

```
src/
├── main.tsx, App.tsx        # the store, i18n, the router and the three routes
├── app/
│   ├── api/                 # api.ts (the calls to app-service and their types), base-query.ts (token renewal), errors.ts (the error codes)
│   ├── i18n/                # the languages; locales/<tag>.json
│   ├── PageLayout.tsx       # the top bar and the page around every route
│   └── store.ts, hooks.ts, config.ts
├── components/              # what several features use: TextField, Button, Alert, Icon, the menu's styles and keys
└── features/
    ├── auth/                # session, route guards, AuthCard, LoadingScreen, sign-in/, sign-up/
    ├── account-menu/        # the display name in the top bar: Settings › Language, Sign out
    ├── language/            # the flag button (LanguageMenu), the list of languages, the flags
    └── home/
```

A component used by one feature lives in that feature's folder; only what two or more features use goes to `components/`.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Vite on port 5173; `/api` goes to the stack on `CLIENT_PORT` (30600) |
| `pnpm lint`, `pnpm test`, `pnpm build` | Oxlint, Vitest, TypeScript and the production build |
| `pnpm test:cov` | Vitest, as BFAST runs it: it also writes `coverage/` and `test-results/` |

## Sessions

The access token lives in the Redux store only; the refresh token is an HttpOnly cookie the API sets. When the app opens, it renews the session from the cookie once. A call that answers 401 renews the session and is sent again; calls that expire together share one renewal, because a refresh token works once.
