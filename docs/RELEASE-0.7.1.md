# Leoqo Football Quiz 0.7.1

Private testing build · 13 December 2026 · Android and iOS identifier `com.leoqo.footballquiz`

## What changed

The first tap starts a game. Daily Five pairs picture rounds with short football stories. The first two Quick play tiles now distinguish a photo quiz from a three-clue quiz. A player can swap the photo for a text clue, build a name from letters or ask for four answers. A correct first-clue guess earns three stars. Each further clue costs one star.

The weekly calendar shows completion, streak protection and the UTC reset. My learning holds interrupted rounds. Finishing a daily round keeps the earlier practice game available. A result shows what the player picked, the correct answer and the explanation, with a short replay of missed questions.

There are 1,761 free questions. The 40-question Legends Pack stays locked. The catalogue keeps another 1,124 records for old saves. The update adds 30 player puzzles and 18 crest questions. It also rewrites 73 finals as moments from the match. All 2,877 previous question positions and answers match the prior release. This preserves the meaning of challenge codes.

## Design decisions

| Observed need | Change | Check |
| --- | --- | --- |
| A player should recognise the photo game before scrolling | Two overlapping player photos and the album count on the first tile | A 320 px viewport test checks both loaded photos and the count |
| Multi-line answers need reliable tap targets | One answer per row on a phone, selection symbols and text feedback | 320, 390, 768, 1,024 and 1,280 px framing checks, plus large-text quiz tests |
| Match art needs a legible title | A number five shirt ties the banner to Daily Five. The background has a dark left edge | Phone, tablet and desktop visual review |
| A child may leave a round abruptly | Persist the answer and revealed clues before advancing | A cold start in the daily round and a second-game resume check |
| A wrong answer should teach something | Keep the correct option and explanation, then offer a replay | Complete, inspect and retry a five-question round |

The dark background is `#0B141B`. The main action uses `#CAFA54` with `#0A191F` lettering. Correct answers use mint, mistakes use coral, and both have distinct icons. The unit suite checks 11 foreground and background combinations at 4.5 to 1 or better. The app honours reduced motion and uses native safe areas. VoiceOver, TalkBack and physical-device text scaling remain manual checks.

I used the [Apple design reference](https://github.com/dickwu/apple-design-skill) for hierarchy, button labels, game entry and feedback. [Figma’s mobile templates](https://www.figma.com/community/mobile-apps?resource_type=files&editor_type=figma) provided navigation examples. The comparative review covered the daily game in [Football IQ](https://apps.apple.com/us/app/football-iq-daily-quiz/id6757344691), modes in [QuizBall](https://play.google.com/store/apps/details?id=com.score90.quizball), photo recognition in [FootyIQ](https://apps.apple.com/us/app/footyiq-soccer-player-quiz/id6770499911) and the variety of formats in [Football Quiz](https://play.google.com/store/apps/details?id=com.boldcat.football). Leoqo uses its own [artwork and prompt set](ARTWORK-0.7.0.md).

## Verification

| Check | Result |
| --- | --- |
| `npm run verify` | TypeScript, ESLint, 171 unit tests in 29 files, production web export, 92 browser tests passed. The browser suite runs 46 cases at each of two Chromium sizes. |
| `npm run format:check` | Passed |
| `npx expo install --check` and Expo Doctor | Dependencies current for SDK 57. All 21 checks passed. |
| `npm run bundle:native` | Two Hermes bundles, 293 asset references per platform |
| Content regeneration | Isolated regeneration matched the three generated JSON files byte for byte |
| Photography | 86 distinct local originals matched the earlier questions. All 86 loaded in the three album chapters in both browser projects. |
| [Android build](https://expo.dev/accounts/amoharroudj/projects/leoqo-football-quiz/builds/fd719313-7c06-4db6-b91c-90906b283838) | Signed internal APK. [Android 15 emulator tests](https://github.com/aharroudj1518/Leo-Foot-Quiz/actions/runs/49147436459/job/151186280142) passed, including the system Back button. |
| [iOS build](https://expo.dev/accounts/amoharroudj/projects/leoqo-football-quiz/builds/c46ce098-1503-4a2f-838d-9e8a1d4e1570) | Compiled iOS simulator app. [iPhone simulator run](https://github.com/aharroudj1518/Leo-Foot-Quiz/actions/runs/49147436459/job/151186280517) in progress. |
| iPhone preview | SDK 58 preview type check, iOS Hermes export and local Expo Go manifest and JavaScript bundle request passed. A physical iPhone still needs to open the preview. |
| `npm run check:release` | Blocked. No independent editorial approval, 2,925 question records awaiting review and 119 image references each awaiting clearance and a review date. |

The two [Maestro flows](../.maestro) exercise first launch, an answer surviving a process restart, the five-question result, revealing a second clue, switching a portrait to text and back, answering with choices and resuming. The [test branch](https://github.com/aharroudj1518/Leo-Foot-Quiz/tree/qa/leoqo-070-device-tests) adds just the workflow and these flows. The GitHub workflow runs on the standard Android and macOS runners. It reads temporary build links through GitHub Actions secrets. It does not upload the app or screenshots as workflow artifacts.

## Private installation

On Android, scan the code in `Install Leoqo on Android.html` on the PC or copy `Leoqo-0.7.1.apk` to the test phone. Keep the older app installed and choose Update to retain local scores when the signing keys match. If Android reports a signature conflict, save a progress export before making changes.

For an iPhone preview, install [Expo Go](https://apps.apple.com/gb/app/expo-go/id982107779), use the same Expo account as the PC and the same trusted Wi-Fi, then run `Start Leoqo iPhone preview.cmd` in the project’s parent folder. Scan the terminal QR with Camera. Keep the command window running during play. The isolated preview has the same app content and three TypeScript annotation adjustments for SDK 58. It runs inside Expo Go. The downloaded iOS archive is only for a Mac simulator.

Standalone iPhone builds require Apple signing. [Internal distribution](https://docs.expo.dev/build/internal-distribution/) uses a registered Apple team and provisioned devices. For testers without device registration, [TestFlight](https://developer.apple.com/testflight/) distributes an Apple-signed beta through App Store Connect.

## Public release

The owner still needs to review two [portrait decisions](research/conviction-check.md). Use the [content review procedure](CONTENT-RELEASE.md) and run the release check before a public build. The shop remains disabled. Keep purchase and adult protections in place. Test on physical phones and finish the [native acceptance checks](NATIVE-ACCEPTANCE.md) before signing store releases.

The local Vercel-ready web export is in `dist/`. The public website, default GitHub branch and stores have not received this version. The APK is for direct testing. Google Play distribution requires a release bundle and completed Play Console setup.
