# Gap audit: competitor scan vs Leoqo code

Audited 12 Dec 2026 against `apps/mobile` on `feat/competitor-gaps` at `1d0a78d`, plus the uncommitted working tree. No code was changed.

Source: `docs/research/Football quiz apps_ competitor scan for LeoQo - Grok Bot.pdf`. There is no file named `competitor-scan-2026-12-12.pdf`; this is the only scan in the folder and it is dated 12 Dec 2026.

Paths are relative to `apps/mobile`. `../../` is the planning folder above it. Question counts come from `src/content/questions.json` (2,781 entries, 1,124 retired, 1,657 active).

Not checked: GitHub Issues (`gh issue list` returned nothing, so open issues may cover some gaps), and nothing was run on a device.

## Summary

| # | Item | Status |
|---|------|--------|
| 1 | Light, closable ads and a one-off ad-free purchase | Covered (no ads exist) |
| 2 | Check every question and answer | Partial: tooling built, zero questions reviewed |
| 3 | Forgiving answer matching | Partial: no misspelling tolerance, by design |
| 4 | Reliability, account save, streak freeze | Partial: no account save, no streak freeze |
| 5 | All modes open, pick a difficulty | Covered: thin Starter and Expert pools |
| 6 | Updated-to date and refresh cycle | Gap |
| 7 | Variety, daily content, EFL | Partial: no new daily content. EFL is out of scope by owner decision |
| 8 | Private, fair multiplayer | Mostly covered: speed is not scored, score is self-reported |
| 9 | Small interface problems | Mostly covered: native accessibility untested |
| T1 | Teen: ad content | Covered (no ads exist) |
| T2 | Teen: chat and exposure | Covered (no chat, no online play) |
| T3 | Teen: restorable purchases, pounds, parent prompt | Partial: built, never run against a real store |
| T4 | Teen: policy for players with serious convictions | Gap |

## Decisions, 12 Dec 2026

Agreed with the owner after the audit. Terms are defined in `GLOSSARY.md`.

| Decision | Issue |
|---|---|
| The main player is a child of 10 to 12 playing alone. A parent is needed only for money, sharing, external links and replacing progress. | n/a |
| Streak freeze: start with one, earn one per 7-day streak, hold one at most, used automatically, never sold. | #3 |
| Import a progress file: replaces progress, behind the adult step, bad files refused. No accounts for now. | #4 |
| Show the challenge code on the result screen; only "share to another app" keeps the adult step. | #5 |
| Show "Content updated to" in Settings; remove the stale version text. Refresh in the first week of September and February, and after a World Cup or European Championship. | #6 |
| Keep the adult step as it is; tell parents to switch on store purchase approval. | #7 |
| Conviction rule: no player convicted of a violent or sexual offence appears as a photo. Convictions only. Removed photos are deleted. The owner decides each removal. | #8 |
| The owner reviews the 277 hand-written questions, Starter first. This does not open the shop; the Legends Pack needs a second reviewer. | #9 |
| Grow Starter to at least 30 questions per topic. | #10 |
| English Football League and lower divisions: out of scope. | none |

Still open with no decision: misspelling tolerance (item 3), new daily content (item 7), reports reaching the owner automatically (item 2), native accessibility testing (item 9), real store sandbox tests (T3).

## Largest gaps, in order

1. **No question has been independently reviewed.** `src/content/review-ledger.json` is `{"questions":{}}` and `editorial-status.json` says `development-bank`, approval `false`. The scan ranks accuracy as the biggest complaint (32 percent of reviews).
2. **No updated-to date and no refresh routine** (item 6).
3. No EFL or lower-division content (item 7). Out of scope by owner decision, 12 Dec 2026.
4. **No conviction policy for the 86 player portraits** (T4).
5. **No streak freeze and no account save** (item 4).

---

## The nine recommendations

### 1. Keep ads light and always closable; offer a one-off ad-free purchase

**Status: Covered, because the app has no ads.**

- Code: `package.json` has no ad or analytics SDK. A search of `App.tsx` and `src/` finds no `fetch`, ad, analytics or tracking call.
- Test: `e2e/app.spec.ts:91` "free play sends no remote analytics, ad or billing requests".
- UI copy: `src/i18n.ts:56` "No ads"; `src/i18n.ts:202` privacy text.
- Docs: `docs/REQUIREMENTS-STATUS.md:15` (R07, "No ad SDK installed"); `../../PRODUCT-PLAN.md:91` (no forced interstitials, no ad dependence).
- An ad-free purchase is not needed. The only purchase is the one-time Legends Pack, behind the adult step (see T3).
- Open: the network test runs on the web build only. `docs/REQUIREMENTS-STATUS.md:15` still lists native network inspection as outstanding.

### 2. Check every question and answer before release

**Status: Partial. The checking tools exist; the checking has not happened.**

| Part | Status | Evidence |
|---|---|---|
| Reviewed database | Gap | `src/content/editorial-status.json`: `status: development-bank`, `independentEditorialApproval: false`. `src/content/review-ledger.json` holds zero reviews. 922 of 2,781 sources are `en.wikipedia.org`. |
| Release gate | Covered | `scripts/release-content.mjs` and `scripts/check-release.mjs` require a per-question review with a content hash and a separate author and reviewer. Tests: `tests/release-content.test.mjs:9-27`. The gate fails today, as intended. Doc: `docs/CONTENT-RELEASE.md`. |
| Structural checks | Covered | `validateBank`, `src/core/quiz.ts:141-152`: unique ids, four distinct options, exactly one correct, explanation, hint, era, https source, no answer in the prompt. Test: `tests/quiz.test.ts:6`. This checks shape, not truth. |
| Alias list for every player and club | Partial | `src/content/player-aliases.json` has 78 players, used only by `scripts/add-visual-content.mjs:8`. Aliases exist on 78 of 86 portrait questions and 20 of 20 player questions. Clubs: 1 of 37 club questions and 2 of 1,380 active squad questions. |
| Report button | Partial | `App.tsx:96`, `App.tsx:132`; reasons at `src/i18n.ts:143-145`. Reports stay on the device (`src/i18n.ts:18`) and leave only through a manual export behind the adult step (`App.tsx:125`). Nobody receives them automatically. |
| Explanation after each answer | Covered | All 2,781 questions have one; `validateBank` requires it. Shown at `App.tsx:131` and `src/MistakeReview.tsx:21`, with a source link. |

### 3. Make answer matching forgiving

**Status: Partial.**

- Accents, capitals, apostrophes, punctuation: covered. `normalize`, `src/core/quiz.ts:50`. Test: `tests/quiz.test.ts:8`.
- Nicknames and abbreviations: covered where an alias was written. `correctAnswer`, `src/core/quiz.ts:51`. Tests: `tests/player-aliases.test.ts:6` (Messi, CR7, R9, Neymar Jr), `tests/quiz.test.ts:8` (Man United), `tests/lineups.test.ts:17` (Bayern Munich), `e2e/typed-names.spec.ts:5`.
- Ambiguous names: covered. "Ronaldo" asks for more detail and is not scored. `src/core/quiz.ts:52`, `src/core/quiz.ts:126`; `tests/player-aliases.test.ts:14`; `e2e/typed-names.spec.ts:19`.
- Multiple-choice fallback: covered, and stronger than asked. Every question has four options; typing is an opt-in for player and portrait questions only (`App.tsx:130`). The letter board has a "Use answer choices" link (`App.tsx:129`).
- **Common misspellings: gap, by design.** Matching is exact after normalising. `tests/player-aliases.test.ts:10` asserts that "Mesi" is wrong. `CLAUDE.md` states "No fuzzy matching".
- Club abbreviations in the main bank: thin. "Bayern Munich" (11 questions), "Atlético Madrid" (7), "Tottenham Hotspur" (3) and "Manchester City" (2) have no aliases. This costs nothing today because club questions are choice-only. It becomes a defect the day typing is enabled for clubs. The lineup mode has its own club aliases (`src/core/lineups.ts:8`).

### 4. Make the app reliable

**Status: Partial.**

| Part | Status | Evidence |
|---|---|---|
| Plays offline | Covered | No network calls in app code; images are bundled. `e2e/app.spec.ts:91`. Copy: `src/i18n.ts:73`. |
| No maintenance wall | Covered | There is no server to be down. |
| Progress not lost | Covered locally | Storage is written before state changes (`commit()` in `App.tsx`). SQLite on native, `src/services/storage.ts:4-31`. Save validation: `hydrate`, `src/core/quiz.ts:153-175`. A broken save offers export before reset (`src/i18n.ts:33-41`, `App.tsx:115`). Tests: `tests/storage.native.test.ts:13-26`, `tests/quiz.test.ts:17-25`, `tests/save-validation.test.ts:14`, `tests/career-totals.test.ts`, `e2e/app.spec.ts:55`. |
| Save to the account | Gap | No accounts, no cloud. `src/i18n.ts:109` says so to the player. Export exists (`App.tsx:125`); no import was found, so an export cannot be loaded on a new phone. Docs: `docs/REQUIREMENTS-STATUS.md:14` and `:36`; planned in `../../ROADMAP.md:12`. |
| Streak freeze | Gap | `dailyCalendar`, `src/core/daily.ts:24-31`, stops the streak at the first missed day. `tests/daily-progress.test.ts:29` asserts the reset. |
| Level with too few letters | Covered | The letter pool is every letter of the answer plus four extras, `src/core/letters.ts:6-10`. Tests: `tests/letters.test.ts:3`, `e2e/redesign.spec.ts:25`. |

### 5. Keep every mode open from the first launch; let the player pick a difficulty

**Status: Covered, with one caveat.**

- Difficulty picker on the home screen: `App.tsx:103`. Default difficulty in Settings: `src/i18n.ts:107`.
- Every free mode starts directly: `modeRow`, `App.tsx:104`. No unlock percentages, no lives, no wait timers anywhere in `src/core/quiz.ts`. Copy: `src/i18n.ts:84` "no lost lives". The round timer is opt-in and off by default (`src/i18n.ts:100`; `e2e/app.spec.ts:85`).
- When a topic is used up the app offers revision instead of a lock: `e2e/app.spec.ts:2`.
- The only lock is the paid Legends Pack (`App.tsx:83`, lock icon at `App.tsx:104`), with a three-question free preview (`App.tsx:86`; `tests/legends-access.test.ts:21`).
- Docs: `../../REVIEW-SOLUTIONS.md:25` (R17, no lives).
- **Caveat:** the pick is real only in four topics. Active free questions per level: World 9 Starter / 20 Fan / 19 Expert; Clubs 13 / 12 / 12; Players 6 / 7 / 7; Rules 5 / 5 / 5. Portraits, badges, stadiums, connections and squads ignore the level (`src/core/quiz.ts:71`). Test: `tests/quiz.test.ts:13`, `tests/visual-rounds.test.ts:23`.

### 6. Show an updated-to date and refresh after each transfer window and tournament

**Status: Gap.**

- No updated-to date is shown anywhere. `editorial-status.json` has `createdAt: 2026-09-08`; nothing displays it.
- The Settings footer shows two versions: the real one from `app.json` (0.6.0) and a hardcoded "Version 0.1.0 · Development preview" (`src/i18n.ts:114`, both rendered at `App.tsx:125`).
- Season labels exist per question in the `era` field ("Premier League · 2026/27": 593 questions, "Bundesliga · 2026/27": 568). That is the closest thing to a date.
- Refresh routine: import scripts exist (`scripts/import-club-season.mjs`, `scripts/import-squads.mjs`, `scripts/extract-*.mjs`), but no document sets a schedule or an owner. `../../PRODUCT-PLAN.md:85` plans a weekly queue and transfer-window checks; nothing in `apps/mobile` implements it.
- 2026 World Cup: `src/content/sources/worldcup-2026-squads.json` is in the repo, but the squad catalogue was removed from play (`tests/squads.test.ts:6`, `tests/squads.test.ts:34`). 35 active questions mention the World Cup; none is about the 2026 tournament. The scan names this exact omission.

### 7. Build enough variety to avoid repeats; include the EFL

**Status: Partial.**

| Part | Status | Evidence |
|---|---|---|
| Large pool | Partial | 1,657 active questions, but 1,380 are squad questions. The rest: portraits 86, world 48, legends 40 (paid), clubs 37, players 20, connections 16, rules 15, stadiums 9, badges 6. |
| No repeats | Covered | Unseen questions first, `src/core/quiz.ts:74-77`. One fact once per round, `src/core/quiz.ts:59` and `:73`. Topic interleaving, `src/core/quiz.ts:82-120`. Tests: `tests/quiz.test.ts:11`, `tests/club-variety.test.ts:12-32`, `tests/mixed-variety.test.ts:7-24`, `tests/connections.test.ts:6`, `e2e/app.spec.ts:2`. Doc: `../../REVIEW-SOLUTIONS.md:17` (R09). |
| New daily content | Gap | The Daily Five is a date-seeded shuffle of the existing bank (`src/core/quiz.ts:78`). It ignores what the player has already seen (`src/core/quiz.ts:75`), so it can repeat practice questions. Nothing new arrives without an app release. Tests cover fairness, not freshness: `tests/daily-fairness.test.ts:7`, `tests/mixed-variety.test.ts:17`. |
| EFL and lower divisions | Out of scope (owner decision, 12 Dec 2026) | `src/competitions.ts:3-7` lists Champions League, Premier League, La Liga, Serie A, Bundesliga. Nine questions mention the EFL or League One/Two in passing; there is no EFL topic. Doc: `docs/REQUIREMENTS-STATUS.md:24` (R16, partial). |

Women's football: the scan calls it an unproven gap. 17 active questions mention it; `../../PRODUCT-PLAN.md:81` targets 150.

### 8. Keep multiplayer private and fair

**Status: Mostly covered.**

- Friends join by code: `src/core/challenge.ts:8-24`; entry at `App.tsx:92`, `App.tsx:106`; link handling at `App.tsx:71`. Tests: `tests/challenge.test.ts:12-44`, `e2e/challenge.spec.ts:12` and `:47`.
- No free-text chat: none exists.
- No IP exposure: there is no server and no live match. Players never connect to each other (`src/core/challenge.ts:2-3`).
- No bots: none exist.
- Privacy copy: `src/i18n.ts:202` ("A challenge code contains question numbers and a score, nothing about you").
- Sharing a code needs the adult step (`App.tsx:134`); playing one does not.
- Second form of friend play: pass-and-play on one phone (`App.tsx:121`, `src/i18n.ts:67`).
- **One clear scoring rule: partial.** The rule is correct answers only (`App.tsx:107`). Speed is not scored. That is simpler than the scan asks for, and fair.
- **Fairness limit:** the friend's score is self-reported and protected only by a checksum (`src/core/challenge.ts:5`). Anyone can forge it. The code comment says this suits friendly play only.
- **Fragility:** a code stores question positions in the bank (`src/core/challenge.ts:10`, `:20`). A content update invalidates old codes; the player sees `src/i18n.ts:165`.

### 9. Fix the small interface problems early

**Status: Mostly covered.**

- Ads and buttons apart: no ads.
- No forced sign-in: there is no sign-in. `src/i18n.ts:202` ("We do not ask for a name, email, birthday or location").
- Large letters: Larger text setting, `App.tsx:63`, `App.tsx:125`; `e2e/app.spec.ts:76`. Letter board fits a 320-pixel phone: `e2e/redesign.spec.ts:25`. Small-phone layout: `e2e/visual.spec.ts:51`, `e2e/album.spec.ts:32`.
- Accessibility labels on buttons: throughout `App.tsx` (for example `:103`, `:104`, `:114`).
- **Open:** `docs/REQUIREMENTS-STATUS.md:21` (R13) marks accessibility partial: 200% native text, contrast, VoiceOver/TalkBack and touch targets are untested. Photo credits render at 10-point (`src/VisualExperience.tsx:85`).

---

## The four teen points (ages 13 to 15)

### T1. Ad content

**Status: Covered, because the app has no ads.**

- Same evidence as item 1: `package.json`, `e2e/app.spec.ts:91`, `src/i18n.ts:202`.
- The scan allows "run none in the first release". That is the current state.
- No child-directed ad setting or cap exists, because nothing would use it. `../../PRODUCT-PLAN.md:91` requires content controls and a shutdown switch if rewarded ads are ever added.

### T2. Chat and exposure

**Status: Covered.**

- No chat of any kind, no online matches, no accounts, no network traffic between players. Evidence as item 8.
- External links (question sources, credits, sharing) all pass the adult step: `App.tsx:124`, `:131`, `:134`, `:141`.
- The daily reminder is a local notification with no push token: `src/services/reminder.ts:5-21`; `tests/reminder.native.test.ts:7-30`.

### T3. Purchases: restorable, priced in pounds, with a parent prompt

**Status: Partial. Built and unit-tested; never run against a real store.**

- Restorable: `restore()`, `src/services/billing.ts:134-145`; button at `App.tsx:140`; Settings entry `src/i18n.ts:112`. An interrupted or pending payment blocks a second charge until restore resolves it: `src/services/billing.ts:106-133`. Tests: `tests/billing.native.test.ts:23`, `:32`, `:74`, `:82`, `:112`, `:125`, `:155`. Doc: `docs/PURCHASE-LIFECYCLE.md`.
- One-time only, never a subscription: `isLegendsLifetime`, `src/services/billing.ts:9-16`; `tests/billing.native.test.ts:171`.
- Parent prompt: `adultStep`, `App.tsx:97`. Buying and restoring need the adult flag (`App.tsx:100-101`), which clears when the app leaves the foreground (`App.tsx:69`). Copy: `src/i18n.ts:172-179`. Test: `e2e/app.spec.ts:67`.
- Prices in pounds: the price is the store's own localised string (`App.tsx:140`, `priceString`), so a UK account sees pounds. No price is hardcoded (`src/i18n.ts:196`; `tests/billing.native.test.ts:20`).
- **Open: the shop is closed in every build.** `src/services/billing.ts:62` needs editorial approval and `EXPO_PUBLIC_COMMERCE_READY=true`; both are false. Tests use a mocked SDK. `docs/PURCHASE-LIFECYCLE.md:9` and `docs/FINISH-AND-MONETIZE.md:23` list real sandbox purchase, refund and restore checks as still required.
- **Weak point:** the parent prompt is "type three digits in reverse and tick a box". A 13-year-old can do that. It stops accidental taps, not a determined teen. Store-level parental controls (Ask to Buy, Play purchase approval) are the real barrier and are not mentioned in the docs.

### T4. Policy for players with serious criminal convictions

**Status: Gap.**

- No document in `docs/` or the planning folder mentions convictions, criminal offences or a removal policy.
- The app ships 86 player portraits (`tests/portrait-options.test.ts:6`) and 1,380 active squad questions naming current players.
- The asset register records rights only: `likenessAndMarksAssessment` in `src/content/asset-register.json`. Conduct is not a field.
- A removal mechanism exists once a policy is decided: `retired: true` takes a question out of new rounds (`src/core/quiz.ts:67`; `tests/club-variety.test.ts:5`). The portrait file is bundled, so removal needs an app release.
