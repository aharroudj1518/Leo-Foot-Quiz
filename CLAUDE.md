@AGENTS.md

# Leoqo

Football trivia quiz for Android, iOS and web. Expo SDK 57, React Native 0.86, TypeScript strict. This directory is the git root (`origin`: github.com/aharroudj1518/Leo-Foot-Quiz).

## Commands

```
npm start              # expo start
npm run android        # expo start --android
npm run ios            # expo start --ios
npm run web            # expo start --web
npm run phone          # expo start --go --lan (Expo Go on a phone)
npm run typecheck      # tsc --noEmit
npm run lint           # eslint . (eslint-config-expo; errors fail, warnings do not)
npm run format         # prettier --write .
npm run format:check   # prettier --check .
npm test               # vitest run (tests/**/*.test.ts and *.test.mjs, node environment)
npm run test:coverage  # vitest run --coverage
npm run build:web      # expo export --platform web, writes dist/
npm run test:e2e       # playwright test (desktop and phone projects)
npm run check          # typecheck + test. Fast inner loop only
npm run verify         # typecheck, lint, unit tests, web build, Playwright
npm run check:release  # content release gate, see "Content"
```

**No change is done until `npm run verify` passes.** Run it and read the result before reporting work as finished; do not substitute `check` or a partial run. CI (`.github/workflows/verify.yml`) runs the same command on every pull request.

Single unit file: `npx vitest run tests/quiz.test.ts`. Single e2e spec: `npx playwright test e2e/app.spec.ts`.

**E2E serves the static export in `dist/`** through `scripts/preview-server.mjs` on 127.0.0.1:8081, not Metro. Run `npm run build:web` before `npm run test:e2e`, or you test a stale bundle (`verify` does this for you).

`npm run phone` needs `--go` because `expo-dev-client` is installed. Purchases are refused on web and in Expo Go (`billing.ts` checks `Platform.OS === 'web'` and `Constants.appOwnership === 'expo'`).

EAS profiles are in `eas.json`: `preview` builds an Android `.apk`; `production` runs `check:release` through the `eas-build-post-install` script and fails the build if content is not approved. All profiles pin Node 22.20.0. `vercel.json` deploys the web export (`build:web` to `dist/`).

## Architecture

- `App.tsx`: the screen flow. No navigation library. One `screen` state (`tabs | quiz | result | shop | gate | privacy | replay | credits | squads | album | lineups`) plus a `tab` state (`play | explore | learn | settings`), rendered conditionally. Every profile change goes through `commit()`, which writes storage before updating React state.
- `src/*.tsx`: feature components used by `App.tsx` (`VisualExperience`, `SquadArchive`, `PlayerAlbum`, `LineupDetective`, `ClubConnections`, `LetterBoard`, `DailyChallenge`, `MistakeReview`, `CollectionProgress`, `ShirtClue`, `StadiumBackdrop`, `Typography`).
- `src/ui.tsx`: colour tokens `C`, `Button`/`Icon`/`Kicker`, and the shared `StyleSheet` `s`.
- `src/core/`: pure logic, no I/O.
  - `quiz.ts`: game rules. `makeSession`, `submit`, `advance`, `hydrate`, `validateBank`, answer matching, seeded shuffle.
  - `daily.ts`: daily completion dates, streak and 7-day calendar, all in UTC.
  - `challenge.ts`: friend challenge codes. The code carries question indexes and a self-reported score; there is no server.
  - `lineups.ts`, `lineup-progress.ts`, `letters.ts`, `nationalities.ts`.
- `src/services/storage.ts`: key-value persistence. Native uses `expo-sqlite` (one `kv` table in `leoqo.db`); web uses `localStorage` (`storage.web.ts`, and a `Platform.OS === 'web'` branch in `storage.ts`). Keys: `leoqo.profile.v1`, `leoqo.purchase-recovery.v1`.
- `src/services/billing.ts`: RevenueCat (`react-native-purchases`) wrapper for one non-consumable product, `leoqo_legends_lifetime` (entitlement `legends`).
- `src/services/reminder.ts`: one local daily notification at 18:00 via `expo-notifications`. No push token. Unsupported on web.
- `src/i18n.ts`: single `en` table and `t(key, vars)`. UI strings go through `t()`.

## Rules enforced by `src/core/quiz.ts`

- `validateBank`: unique ids; exactly 4 options, distinct after `normalize`; exactly one correct option; no `ambiguousAliases` entry that is also accepted; non-empty explanation, hint and era; `source` starts with `https://`; the prompt does not contain the answer.
- Answer matching is exact after `normalize` (strips accents, case, apostrophes, punctuation) against `answer` and `aliases` only. No fuzzy matching. An `ambiguousAliases` match is not submitted; the UI asks for a more specific name.
- Shuffling is deterministic from the seed (FNV hash). A daily round uses seed `daily-<UTC date>`, has 5 questions, ignores difficulty and seen history, and never includes premium questions, even for pack owners. Other rounds have up to 10.
- Premium questions are excluded unless `options.premium` is set. Retired questions appear only in revision rounds.
- Difficulty filtering is skipped for `portraits`, `badges`, `stadiums`, `connections`, `squads` and `legends`.
- A round uses unseen questions first and falls back to the full pool only when none are left. Questions sharing a `questionFact` count as the same fact.
- `submit` on an already-answered question and `advance` on an unanswered or completed session return the same profile reference.
- `hydrate` throws on structurally invalid saved data. It sets `session` to null when the saved session is invalid or references question ids missing from the bank.
- `advance` keeps the last 100 sessions in `history`.

## Purchases

- `billing.ts` refuses to configure the store unless `editorial-status.json` has `independentEditorialApproval: true` AND `EXPO_PUBLIC_COMMERCE_READY=true`. Both are currently false (`eas.json` sets the env var to `"false"` for `validation` and `production`). Keys starting with `test_` are also refused.
- The shop opens only through `adultStep()` in `App.tsx`, which shows a gate (type 3 digits in reverse order and tick a confirmation box); `purchase()` and `restorePurchase()` require the `adult` flag, which resets when the app leaves the foreground. Search `adultStep(` before adding an entry point that buys, shares or opens an external link.
- A purchase-recovery marker is written before checkout and blocks a second purchase until the store confirms or a restore resolves it. The marker never grants access.
- Env vars are listed in `.env.example`. Public SDK keys only.

## Content

- `src/content/questions.json` is the bank `App.tsx` loads. It is generated: do not hand-edit. `python scripts/build-content.py` rebuilds it from the script's inline questions plus `visual-questions.json`, `connection-questions.json` and `squad-questions.json`, and rewrites `editorial-status.json`. `scripts/add-visual-content.mjs`, `scripts/add-connections.mjs` and `scripts/import-club-season.mjs` also rewrite both files.
- The bank is an unreviewed development bank (`editorial-status.json`: `status: development-bank`). Do not treat its content as verified fact.
- `npm run check:release` (`scripts/check-release.mjs`, logic in `scripts/release-content.mjs`) requires editorial approval, a per-question entry in `review-ledger.json` with a matching content hash and a distinct author and reviewer, and cleared assets in `asset-register.json`. It fails today. Do not invent reviewers or approvals to make it pass. See `docs/CONTENT-RELEASE.md`.
- Several `scripts/*.mjs` (including `release-content.mjs`) import `.ts` files directly, so they need a Node version that runs TypeScript natively.

## Style

- Prettier formats the code (`.prettierrc`). Run `npm run format` before committing; do not hand-format.
- Give new `Pressable`s an `accessibilityRole` and `accessibilityLabel`, as existing ones have.

## Agent skills

### Issue tracker

Issues live in GitHub Issues on `aharroudj1518/Leo-Foot-Quiz`, through the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default role names, unchanged (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), applied as GitHub labels. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the root. See `docs/agents/domain.md`.
