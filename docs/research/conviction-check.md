# Player photo conviction check, 12 Dec 2026

Issue #8, step 1. The 86 portrait names were checked against the rule in `docs/CONTENT-RELEASE.md`: court convictions for a violent or sexual offence. Accusations, charges and acquittals do not count. **The owner decides each removal; nothing has been removed.**

This check was done from general knowledge plus a web search for each candidate. It is not a legal search. Treat "no conviction found" as "none known", not as proven.

## Convictions found

| Player | Conviction | Violent or sexual? | Source |
|---|---|---|---|
| Diego Maradona | In 1994 he fired an air rifle at journalists outside his house in Moreno, Buenos Aires. Convicted of repeated minor injuries in 2001; suspended sentence of about two years, upheld by Argentina's Supreme Court in October 2002. | Violent (injuring people) | Página12, 4 Oct 2002: https://www.pagina12.com.ar/diario/sociedad/3-11044-2002-10-04.html |
| Karim Benzema | Convicted in November 2021 of complicity in attempted blackmail over a sex tape of Mathieu Valbuena; one-year suspended sentence and a fine. He dropped his appeal. | Neither, as charged: the offence is blackmail. The owner may still judge it against the spirit of the rule. | Al Jazeera, 24 Nov 2021: https://www.aljazeera.com/news/2021/11/24/frances-benzema-gets-1-year-suspended-sentence-in-sex-tape-trial |

## Considered and not counted

- Sam Kerr: charged in 2024 with a racially aggravated offence against a police officer, acquitted in February 2025. An acquittal does not count.
- Cristiano Ronaldo, Neymar, Kylian Mbappé, Ronaldo Nazário: accusations or investigations that ended without a conviction.
- Luis Suárez, Zinedine Zidane: on-pitch incidents punished by football bodies, not courts.
- Gianluigi Buffon, Ronaldinho: convictions or cases for non-violent offences (a false diploma, a false passport).

## Owner decisions needed

1. Maradona: remove the portrait or keep it?
2. Benzema: keep (blackmail is outside the rule as written) or remove?

To remove a player, delete their portrait through the content scripts, add the name to `src/content/excluded-players.json`, and update the count in `tests/portrait-options.test.ts`.
