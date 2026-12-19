# Handoff: Leoqo, updated 19 Dec 2026

## Update since 12 Dec (read this first)

Branch to continue from: `chore/testflight-profile` at `1ec4756`. It is **not merged to `master`**, so ads and stamina are not on the live site. `eas.json` has an uncommitted edit (TestFlight profile, push-key prompt off).

| Date | Change | Where |
|---|---|---|
| 13-14 Dec | 0.7.1: installable web app for Chromebook and iPhone, Android APK 0.7.1 | PR #13 |
| 15 Dec | Women's football content retired (questions, tests) | PR #14 |
| 15 Dec | 26 women's portrait images deleted; live site serves 55 player photos | PR #15 |
| 15 Dec | iOS TestFlight: `testflight` EAS profile, first signed iOS build (build 2) uploaded to App Store Connect. Leoqo app record now exists there. | `eas.json` (uncommitted) |
| 15 Dec | Monetization step 1: AppLovin ads scaffolding. **Removed 19 Dec (owner decision: no ads, child audience).** | `375ce08` |
| 15 Dec | **Monetization step 2:** stamina system. Wrong answer costs a stamina point; 1 regen per 20 min; 0 stamina redirects to a stamina screen (wait for regen; the rewarded-ad refill was removed 19 Dec); Legends owners and tester-code holders have unlimited stamina. Exempt: daily, family, revision, preview rounds, skip/timeout. | `1ec4756` |

`npm run verify` on `1ec4756`: 189 unit tests, web build, 94 Playwright tests pass.

### Content pipeline (19 Dec)

`scripts/scrape-finals.py` and `scripts/scrape-worldcup.py` (Scrapling) write facts to `src/content/sources/`; `scripts/stage-finals.mjs` builds 92 unreviewed questions into `src/content/staging/finals-questions.json` (not in the live bank). Merging them is an owner decision after review: `questions.json` is order-sensitive (challenge codes).

### Tester code (19 Dec)

Settings > Tester code unlocks Legends and unlimited stamina without a purchase. Codes come from `EXPO_PUBLIC_TESTER_CODES` (comma list) at build time; unset means inert. Local codes are in git-ignored `.env.local`. For EAS builds run `eas env:create` (not committed: the repo is public). Do not set it on the Vercel web project. Codes ship inside the app: rotate per build.

### Monetization: gotchas

- Rewarded ads cannot run on web (stub returns "unsupported"). Native only; needs a dev/preview build and real AppLovin keys.
- Stamina live in `src/core/quiz.ts` (`staminaState`, `loseStamina`, `refillStamina`), stored as one (count, regenAt) anchor. Profiles with no `stamina` field load as full.
- Skip is free on purpose: an existing e2e test skips many questions in a row.
- Ads plus stamina go against the "trustworthy for a child of 10 to 12" goal and Apple Kids / Google Families rules. Decide the age rating and ad content rating before shipping ads (see owner decisions below).
- iOS production build resolves an Android-only RevenueCat key; set the iOS key before a paid iOS release.
- Content gate (`scripts/check-release.mjs`) still blocks production store builds. Privacy policy is a draft.

### Next (confirm with owner)

1. Commit `eas.json`, push `chore/testflight-profile`, open a PR for steps 1 and 2.
2. Monetization step 3. **The plan document with steps 3+ is not in the repo or memory.** Owner to name it.
3. Add owner's Apple ID to the TestFlight internal group (only the Account Holder is in it).

---

# Earlier handoff (12 Dec 2026)

Start here: everything an agent can build is merged to `master` (`923a7ed`) and live at https://leo-foot-quiz.vercel.app/. Remaining work needs the owner: decide the two portraits in #8 (`docs/research/conviction-check.md`), then review questions with `node scripts/review-queue.mjs` (#9, #10). Android preview APK: see "Android" below.

## Goal

Make Leoqo the most trustworthy football quiz for a child of 10 to 12 playing alone, by closing the gaps found in the competitor scan. The working plan has four phases: foundation, spec, build, proof on a phone.

## Current state

- Branch `feat/competitor-gaps` and `master` are both at `4bec545`, locally and on GitHub.
- `npm run verify` passed on `4bec545` in one chained run: typecheck, lint (0 errors), 156 unit tests, web build, 84 Playwright tests.
- Production (https://leo-foot-quiz.vercel.app/) serves `4bec545`, app version 0.6.0. Vercel reported the deployment as successful.
- The shop is closed in every build (editorial approval and `EXPO_PUBLIC_COMMERCE_READY` are both false).

## Plan status

| Phase | Step | State |
|---|---|---|
| 1 | Commit pending changes, run checks, update `master`, deploy | Done |
| 1 | Move and rewrite `CLAUDE.md` and `docs/agents` | Done (`d900c85`) |
| 1 | Prettier and ESLint, one formatting-only commit, delete the compact-style rule | Done (`93279f5`, `825e1cc`, `4bec545`) |
| 1 | `npm run verify`, pull request workflow, rule in `CLAUDE.md` | Done (`3d9fe03`). The workflow has never run on GitHub. |
| 2 | Gap audit of the competitor scan | Done: `docs/research/gap-audit.md` |
| 2 | Grill the audit, record decisions | Done: "Decisions, 12 Dec 2026" in the audit, terms in `GLOSSARY.md` |
| 2 | Spec and tickets | Done as GitHub issues #3 to #10 (no separate spec document) |
| 3 | Build | Done: #3 to #7 in PR #11; agent parts of #8 to #10 in PR #12. Both merged and deployed. |
| 4 | Maestro flow on a phone build | Not started |

## Decisions made (owner, 12 Dec 2026)

- The main player is a child of 10 to 12 playing alone. A parent is needed only for money, sharing, external links and replacing progress.
- Streak freeze: start with one, earn one per 7-day streak, hold one at most, used automatically, never sold.
- No accounts for now. Progress moves between devices by exporting and importing a progress file; import replaces progress.
- The challenge code is shown on the result screen. Only "share to another app" keeps the adult step.
- Settings shows "Content updated to <date>". Content is refreshed in the first week of September and February, and after a World Cup or European Championship.
- The adult step stays as it is. Parents are told to switch on store purchase approval.
- Conviction rule: no player convicted of a violent or sexual offence appears as a photo. Convictions only. The owner decides each removal.
- The owner reviews the 277 hand-written questions, Starter first. This does not open the shop; the Legends Pack needs a second reviewer.
- Starter grows to at least 30 questions per topic. Owner, 14 Dec 2026: World is 27 after the women's football removal; Clubs, Players and Rules stay at 30.
- English Football League and lower divisions: out of scope.
- `master` was replaced by the 0.6.0 branch instead of merging the October line into it.

## Open issues, in working order

| # | Issue | Who |
|---|---|---|
| 3 | Add a streak freeze to the Daily Five streak | agent |
| 4 | Import a progress file | agent |
| 5 | Show the challenge code on the result screen | agent |
| 6 | Show "Content updated to" date and remove the stale version text | agent |
| 7 | Tell parents to switch on store purchase approval | agent |
| 8 | Apply the conviction rule to the 86 player photos | owner decides removals |
| 9 | Review the 277 hand-written questions, Starter first | owner, about 5 hours |
| 10 | Grow Starter to at least 30 questions per topic | owner reviews new questions |

Issues #3 to #7 are about 2 days of code in total.

## Not decided yet

- Whether to accept misspellings. Matching is exact today, on purpose. A candidate rule: accept a near miss only when it matches exactly one answer in the bank.
- New daily content (the Daily Five reshuffles the existing bank).
- How question reports reach the owner. They stay on the device today.
- Accessibility testing on a real phone.
- Real store sandbox purchase, refund and restore tests.

## Plan items with no issue yet

- A review queue tool that shows each question with its source and records a verdict in `review-ledger.json`, and a rule that production builds ship only reviewed questions.
- Report upload without a sign-in.
- A test that fails the build if an excluded player appears in a question or image.
- Phase 4: one Maestro flow (launch the preview build, play a round offline, kill the app mid-round, resume). Check the Expo SDK 57 docs and state the build cost before running it.

## Things that can surprise you

- **The October line is off `master`.** 25 commits (Matchday news quizzes, Google Play release work, app version 0.1.0) are kept on `backup/master-2026-12-12` and `codex/play-release`, both at `f183033`. Bringing Matchday news back means a merge with conflicts in about 16 files, including `App.tsx`, `src/core/quiz.ts`, `src/services/billing.ts`, `src/services/storage.ts` and `questions.json`.
- **Old web saves are untested.** Progress saved on the previous production site was written by the October line. It was not tested against 0.6.0 and may show the "progress could not be opened" screen. The save is not deleted.
- **The gap audit describes the 0.6.0 line only.** Its line numbers predate the Prettier commit `825e1cc`, so `App.tsx` and `src/` line references have shifted. File names and test names are still right.
- **The repository is public.** Issues and committed docs are visible to anyone. The competitor scan PDF is deliberately not committed.
- **Playwright uses port 8081** and serves `dist/`. Two sessions running e2e at once collide; run one at a time.
- **The first e2e run on a new machine** needs `npx playwright install chromium`.
- **One e2e test is timing-sensitive:** the desktop album portrait test failed once in another session and passed on rerun.
- **`questions.json` is generated.** Change content through `scripts/build-content.py` and the import scripts.
- **The bank is unreviewed.** `review-ledger.json` is empty. Do not invent reviewers or approvals.

## Leftovers safe to delete once confirmed

- Branch `chore/prettier-eslint` (`b263eb0`) and its worktree in a temporary folder: superseded by `93279f5` and `825e1cc`.
- `stash@{0}` ("crashed-session: eslint, CLAUDE.md, agent docs, CI"): a duplicate of what is now committed in `3d9fe03` and `d900c85`.
- Untracked: `docs/research/Football quiz apps_ competitor scan for LeoQo - Grok Bot.pdf` (keep locally; it is the source of the audit).

## How to work on the next issue

1. `git switch -c feat/streak-freeze master`
2. Read issue #3: `gh issue view 3`
3. Build it test-first; the rules and acceptance tests are in the issue.
4. `npm run format`, then `npm run verify` (about 3 minutes).
5. Open a pull request to `master`. This is the first run of `.github/workflows/verify.yml`; expect to fix the workflow if it fails for setup reasons.
## Android (12 Dec 2026, late)

- EAS `preview` APK of `923a7ed`: build `d30b4ee7-2252-44c6-a6d5-7cdf8b85232f` on expo.dev (account `amoharroudj`, project `leoqo-football-quiz`). An earlier APK of `ec0dbce` (without the 96 Starter questions) is build `760851b6`.
- Starter content: 96 questions in `src/content/starter-questions.json`, appended by `scripts/add-starter-questions.mjs`. Do not run `build-content.py` without checking the order: it reorders 64 visual questions, which changes challenge-code indexes.
- On a phone, import is paste-only (no file picker dependency).
