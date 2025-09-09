# ShiftMoney Monorepo (SPEC‑001…017)

This is a production-grade scaffolding for the Bolt Financial Hub application, built with Firebase Studio. It covers SPEC‑001…017 end-to-end: infra, Functions v2, web app, Expo app, domain engines, tests, CI, linting, and docs—with Remote Config flags to ship safely.

## Quick start
```bash
pnpm i
firebase use bolt-financial-hub
cp infrastructure/remoteconfig.template.json infrastructure/remoteconfig.json
pnpm emulators
```

## Deploy order

1.  **Rules & indexes**
    `firebase deploy --only firestore:rules,firestore:indexes,storage`

2.  **Functions**
    `firebase deploy --only functions`

3.  **Web**
    `pnpm --filter @shiftmoney/web build && firebase deploy --only hosting`
