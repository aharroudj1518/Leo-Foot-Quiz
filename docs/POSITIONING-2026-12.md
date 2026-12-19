# Positioning vs Football IQ and Golazo (19 Dec 2026)

Evidence: the two XAPKs unpacked and read (manifests, bundled JS, strings, assets) on 1 Dec and again 19 Dec. REA cannot open APK archives on this Windows host, and Golazo's logic is Hermes bytecode, so its column is inferred from strings and config. No revenue or install data was seen.

| | Football IQ | Golazo | Leoqo today |
|---|---|---|---|
| Hook | 5-clue player guess, lives, daily | Draft XI and simulate, energy | Visual quiz, collection, daily five |
| Money | AdMob + one-time remove-ads | Subs + energy + 3 ad networks | Shop closed; AppLovin and hearts built, inert |
| Social | Async duels, leaderboards | Rooms, duels, referrals | Challenge code only |
| Languages | 1 | 19 | 1 |
| Tracking | Firebase | PostHog, Adjust, Firebase | None |
| Size | 21 MB | 71 MB | 104 MB universal APK |

## Where Leoqo can win

1. **The safe football quiz for a child of 10 to 12.** Neither competitor can claim it: both ship heavy tracking and ad stacks. Leoqo has no accounts, no analytics and works offline. Keep this, and make the ads child-safe (see decision 1).
2. **Real, licensed photos, stadiums, laws of the game.** Only Leoqo has a licence trail per image.
3. **Depth of verified content.** 2,925 records plus the scraped feed below. Review is the bottleneck, not volume.

## Gaps, ranked

1. Content review (owner, blocks store release).
2. Duels or a leaderboard: needs a backend and conflicts with "no accounts". Cheapest option: share a challenge code and compare scores in chat, already built.
3. Download size: ship an AAB (Play splits per ABI, about 30 to 35 MB on arm64).
4. Languages: UI strings are already in one `en` table; add one language at a time.

## Decisions needed from the owner

1. Ads for a child audience: AppLovin must run child-directed (no personalised ads, no ATT prompt) or ads are dropped in favour of a one-time remove-ads or Legends purchase. Play Families and the Apple Kids category both restrict ad SDKs.
2. Hearts: keep them (competitors use lives or energy) or drop them for a child-first product.

## Content pipeline (new)

Scrapling scrapes facts only, with a descriptive user agent and one request per page. `scripts/scrape-finals.py` writes `src/content/sources/european-cup-finals.json` (70 finals, CC BY-SA, source URL kept). `scripts/stage-finals.mjs` turns it into 70 questions in `src/content/staging/`, which pass `validateBank` and are unreviewed. They are not in the live bank until reviewed. Do not copy article prose or paid-site data.
