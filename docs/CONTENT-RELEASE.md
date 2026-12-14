# Content and image release workflow

`npm run check:release` checks the question bank, editorial approval, a per-question review ledger and declared image clearance. The production EAS profile invokes it through `eas-build-post-install`; other existing profiles remain development/validation builds. Run this command explicitly for any other public distribution path. This is a content check, not complete store release approval.

The 0.7.1 catalogue contains 1,761 free questions and 40 locked Legends questions. The bank also retains 1,124 retired records to support earlier saves. The production check covers all 2,925 records. Only record reviews that took place, with the real reviewer and the exact content they saw.

Run `node scripts/add-matchday.mjs` after the existing import scripts to apply the finals, three-clue player puzzles and crest updates. Preserve the existing record order. Challenge codes encode question positions.

## Question review

1. An editor verifies the exact cited source, factual scope/date, original wording, accepted aliases, options, explanation, difficulty and hint. Fix vague or broken links.
2. A different reviewer confirms that exact final question. Record the real author and reviewer identities, `status: approved`, `verifiedAt` and `reviewBy` in `src/content/review-ledger.json`, under `questions[questionId]`.
3. Record `contentSha256` from the exported `contentHash(question)` function in `scripts/release-content.mjs`. It uses canonical JSON and SHA-256; editing a reviewed question requires a new review hash. Never regenerate hashes automatically for already-approved records.
4. Set the bank-level `independentEditorialApproval` flag only after actual editorial completion. Keep the question count accurate.
5. Run `npm run check:release`. Resolve all issues before using the production profile. Re-check before each public release; review dates can expire without code changes.

The original roadmap's 1,000-question target and regional/women's coverage goals remain separate editorial acceptance requirements. This validator does not claim to enforce factual truth, legal permission, coverage or content quantity by itself.

## Images

All 119 visual questions declare an asset ID. They cover 86 portraits, 24 club badges and nine stadiums. Check the in-app credits and [asset register](../src/content/asset-register.json) for the creator and source of each asset. The portrait records list six public domain sources and 80 Creative Commons sources. The public-release assessment remains open for every declared image. The current [menu artwork](ARTWORK-0.7.0.md) has separate provenance. Keep competitor screenshots out of the app.

For future visual questions, declare `assetIds` on each question and register those IDs in `src/content/asset-register.json`. Required fields are `id`, `status`, `creator`, `reviewer`, `licenseEvidence`, `territories`, `commercialUse`, `platforms` (both `ios` and `android`), `likenessAndMarksAssessment`, `referenceImageAssessment` and `expiresAt`. These must describe actual evidence; a filled string is not legal clearance. Match territories against the selected launch countries during the release review. Recheck perpetual licenses periodically by choosing a review date for `expiresAt`.

Original generic shirts, pitch diagrams, flags/position clues and fictional mascots can support the visual style without copying a footballer's portrait. Commissioned cartoons of identifiable players still need a jurisdiction-appropriate likeness/mark assessment and suitable rights in reference imagery. Keep a complete text-clue alternative.

The register has 215 entries, including club crests outside the visual questions. The automated checks cover the 119 question references. Include the other uses of crests, app icons, interface artwork, audio and store screenshots in the manual release inventory.

## Technical requirements

Use Node 22.18+ for the script's native TypeScript loading (local verification used Node 22.20). No secrets or remote requests are involved. `tests/release-content.test.mjs` covers changed content, self-review, invalid/expired dates, missing images and platform/commercial clearance. Existing game-bank tests validate options and answer shape.

Expo hook reference: https://docs.expo.dev/build-reference/npm-hooks/

## Content refresh schedule

Squads and current-season facts are refreshed in the first week of September and the first week of February, and after a World Cup or European Championship.

Settings shows "Content updated to <date>". The date is `contentUpdatedTo` in `src/content/editorial-status.json`. The content scripts (`build-content.py`, `add-visual-content.mjs`, `add-connections.mjs`, `import-club-season.mjs`) set it to the day they run; do not type it in UI code.

## Reviewing questions

`node scripts/review-queue.mjs` prints the next 30 questions to review, hand-written questions first (every category except squads), Starter, then Fan, then Expert. `node scripts/review-queue.mjs 2` prints sitting 2.

For each question, open the source, check the fact, the wording and that it suits a reader aged 10 to 12, then record the result under your own name:

```
node scripts/review-queue.mjs approve starter-world-host-2022 --reviewer "Your name"
node scripts/review-queue.mjs reject starter-rules-bleeding --reviewer "Your name" --note "Wording unclear"
```

This writes `review-ledger.json` with the content hash, so an edited question shows up for review again. Fix rejected questions in the content scripts and review them again.

## Player photo rule

No player convicted of a violent or sexual offence appears as a photo. Court convictions only: accusations, charges and acquittals do not count. The owner decides each removal. A removed photo is deleted, not swapped for another player.

Check every new portrait before adding it. Add an excluded player's name to `players` in `src/content/excluded-players.json`; `tests/content-rules.test.ts` then fails while that name is still a photo or an answer anywhere in the bank. The check of the 86 portraits from 12 Dec 2026 is in `docs/research/conviction-check.md`.
