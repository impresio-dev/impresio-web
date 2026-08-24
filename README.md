# Impresio Web

Impresio is a SocialFi rewards platform: users connect their X (Twitter) account,
register posts, and earn on-chain rewards based on real, verified engagement.
This repository is the main user-facing web application — the dashboard where
people link their account, track their standing for the current epoch, view
live (unofficial) reward estimates, and manage Boost/KOL campaigns.

> This repo is a public mirror of one service inside a larger private
> monorepo. It ships real application code with all sample/demo data
> stripped — see [`impresio-sample-data`](https://github.com/impresio-dev/impresio-sample-data)
> for a synthetic dataset that mirrors the shapes this app expects.

## Stack

- React 19 + Vite 7, TypeScript
- Tailwind CSS 4
- TanStack Query for data fetching
- Wouter for routing
- Framer Motion for motion/interaction
- Generated API client (`@workspace/api-client-react`, from
  [`impresio-shared`](https://github.com/impresio-dev/impresio-shared)) via
  [Orval](https://orval.dev/) from the shared OpenAPI spec

## How this fits together

Impresio is normally developed as one pnpm monorepo. This repo, the API
service, and the shared packages repo were split out for public mirroring.
To run the full stack locally, clone all three as siblings and link them
into one pnpm workspace:

```text
impresio/
├── impresio-web/        (this repo)
├── impresio-api/
└── impresio-shared/
```

```yaml
# impresio/pnpm-workspace.yaml
packages:
  - impresio-web
  - impresio-api
  - impresio-shared/packages/*
```

Then from `impresio/`: `pnpm install`.

## Environment

The app fails fast (throws on boot) if required variables are missing —
there is no mock/demo mode.

| Variable | Purpose |
| --- | --- |
| `PORT` | Port the Vite dev/preview server binds to |
| `BASE_PATH` | Base path the app is served under |

The API base URL used by the generated client is resolved at build/runtime
by the shared client package — see `impresio-shared` for details.

## Scripts

```bash
pnpm dev        # start the Vite dev server
pnpm build      # production build
pnpm typecheck  # project-wide type check
```

## Notable product logic

- **No demo/mock login.** Every sign-in is a real X OAuth (PKCE) handshake.
- **Admin access** is an allowlist of immutable X user IDs (`ADMIN_X_USER_IDS`
  on the API side), never a handle string, re-synced on every login.
- **Live reward estimates** shown per-post are explicitly a read-only,
  non-committing preview — ranking rewards are relative across the whole
  epoch, so no individual post's payout is final until the epoch closes.

## License

MIT
