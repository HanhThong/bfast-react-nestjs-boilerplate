# e2e

Playwright tests of the running stack, through nginx, so they work with any backend: the same tests check every backend and the web app against the tickets. Each test is the runnable form of one test case ticket in `.tracker/`. Most drive the web app in a browser; the ones whose criterion is about the API alone (renewal tokens, the profile, changing the password) call it through `api` and have a trace but no video.

| Folder | What it holds |
|---|---|
| `tests/<epic>/<story>.spec.ts` | The specs, one test per test case; the title starts with the test case's id |
| `pages/` | Page objects: sign-in, sign-up, home, the language menu; `web-app.ts` gathers them |
| `fixtures/test.ts` | `test` with `app` (the page objects) and `api` (the API, to arrange data and to check it) |
| `api/`, `data/` | Accounts made through the API, with names no other test uses |
| `support/` | The evidence reporter, slow mode, and `requestsTo` to check what a page sends |

## Running

```bash
pnpm exec playwright install chromium       # once
pnpm test                                   # needs the stack: docker compose … up
pnpm exec playwright test --grep "TC-1.2.1.1 "
E2E_SLOW=1 pnpm test                        # slowed down, cursor shown, for a video a person can follow
```

The port is `AGENT_CLIENT_PORT` (a BFAST environment), else `CLIENT_PORT`, else 30600. The browser speaks English unless a test sets another `locale`.

## Evidence

Every test records a video and a trace. `support/evidence-reporter.ts` copies them to `evidence/<test case id>.webm` and `.zip`, where BFAST's `tests.evidence` setting finds them and attaches them to the ticket's run. The folder is emptied when a run begins.
