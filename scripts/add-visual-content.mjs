import fs from 'node:fs';
const dir = new URL('../src/content/', import.meta.url);
const portraits = JSON.parse(
  fs.readFileSync(new URL('../assets/players/manifest.json', import.meta.url), 'utf8'),
);
const credits = [
  ...JSON.parse(
    fs
      .readFileSync(new URL('../assets/visual/credits.json', import.meta.url), 'utf8')
      .replace(/^\uFEFF/, ''),
  ),
  ...portraits,
];
const grounds = JSON.parse(
  fs.readFileSync(new URL('../assets/stadiums/manifest.json', import.meta.url), 'utf8'),
).filter((p) => p.visualReview);
credits.push(...grounds);
const additions = [];
const playerAliases = JSON.parse(fs.readFileSync(new URL('player-aliases.json', dir), 'utf8'));
const normalized = (value) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
function add(key, kind, category, answer, others, description, hint, explanation, source) {
  additions.push({
    id: `visual-${key}`,
    prompt:
      kind === 'portrait'
        ? 'Who is this player?'
        : kind === 'badge'
          ? 'Which club uses this crest?'
          : 'Which stadium is this?',
    answer,
    options: [answer, ...others],
    explanation,
    hint,
    category,
    difficulty: 'fan',
    source,
    era:
      kind === 'portrait'
        ? 'Player gallery · archive portraits'
        : kind === 'badge'
          ? 'Club crests'
          : 'Stadium tour · visual edition',
    premium: false,
    visual: { kind, key, description },
    assetIds: [key],
  });
}
const players = [
  [
    'messi',
    'Lionel Messi',
    'Argentina',
    'Short-haired, bearded player wearing Argentina’s light blue and white stripes.',
  ],
  [
    'ronaldo',
    'Cristiano Ronaldo',
    'Portugal',
    'Short dark-haired player wearing Portugal’s red shirt.',
  ],
  [
    'mbappe',
    'Kylian Mbappé',
    'France',
    'Young player with close-cropped hair wearing France’s dark blue shirt.',
  ],
  [
    'salah',
    'Mohamed Salah',
    'Egypt',
    'Curly-haired, bearded player wearing a dark Egypt training top.',
  ],
  ['haaland', 'Erling Haaland', 'Norway', 'Fair-haired player with long hair pulled back.'],
];
for (const p of portraits) {
  if (!p.visualReview || !p.description) throw new Error(`Portrait needs visual review: ${p.id}`);
  players.push([p.id, p.name, p.country, p.description]);
}
fs.writeFileSync(
  new URL('../src/playerImages.ts', import.meta.url),
  `import type {ImageSourcePropType} from 'react-native';\n// Generated from the reviewed portrait manifest by add-visual-content.mjs.\nexport const playerImages: Record<string,ImageSourcePropType> = {\n${portraits.map((p) => `${JSON.stringify(p.id)}:require('../assets/players/${p.id}.jpg'),`).join('\n')}\n};\n`,
);
const collectionOf = (key) => portraits.find((p) => p.id === key)?.collection ?? 'stars';
for (const [index, [key, name, country, description]] of players.entries()) {
  const candidates = players.filter(
    (p) => p[1] !== name && collectionOf(p[0]) === collectionOf(key),
  );
  const alternatives = Array.from(
    { length: 3 },
    (_, i) => candidates[(index + i) % candidates.length][1],
  );
  add(
    key,
    'portrait',
    'portraits',
    name,
    alternatives,
    description,
    `International team: ${country}.`,
    `${name} has represented ${country}. This archive portrait is a visual identity question, not a current-club claim.`,
    credits.find((c) => c.id === key).source,
  );
}
// A shared surname prompts clarification instead of awarding or deducting a point.
const aliasOwners = new Map();
for (const q of additions) {
  for (const name of [q.answer, ...(playerAliases[q.visual.key] ?? [])]) {
    const key = normalized(name);
    const owners = aliasOwners.get(key) ?? new Set();
    owners.add(q.id);
    aliasOwners.set(key, owners);
  }
}
for (const q of additions) {
  const aliases = playerAliases[q.visual.key] ?? [];
  q.aliases = aliases.filter((name) => aliasOwners.get(normalized(name)).size === 1);
  const ambiguous = aliases.filter((name) => aliasOwners.get(normalized(name)).size > 1);
  if (ambiguous.length) q.ambiguousAliases = ambiguous;
}

const clubs = [
  [
    'arsenal',
    'Arsenal',
    'Red shield with a gold cannon and the club name.',
    'North London · The Gunners',
    'The cannon and red colours point to Arsenal, known as the Gunners.',
    'https://www.arsenal.com/history',
  ],
  [
    'madrid',
    'Real Madrid',
    'Circular blue-and-white monogram topped by a royal crown.',
    'Spanish capital · Los Blancos',
    'White, a crown and the Spanish capital point to Real Madrid.',
    'https://www.realmadrid.com/en-US/the-club/history',
  ],
  [
    'city',
    'Manchester City',
    'Round sky-blue crest containing a sailing ship and red rose.',
    'Manchester · The sky-blue side',
    'The ship and sky-blue colours point to Manchester City.',
    'https://www.mancity.com/club/manchester-city-history',
  ],
  [
    'milan',
    'AC Milan',
    'Oval crest with red-and-black stripes and the red cross of Milan.',
    'Milan · The Rossoneri',
    'Red and black are the colours behind AC Milan’s Rossoneri nickname.',
    'https://www.acmilan.com/en/club/history',
  ],
  [
    'juventus',
    'Juventus',
    'A minimal black, double-stroke J-shaped club emblem.',
    'Turin · The Bianconeri',
    'Black and white and the city of Turin point to Juventus.',
    'https://www.juventus.com/en/club/history/',
  ],
  [
    'barcelona',
    'FC Barcelona',
    'Shield combining the St George cross, Catalan stripes, a football and blue-and-garnet stripes.',
    'Catalonia · The Blaugrana',
    'Blue and garnet are the colours behind Barcelona’s Blaugrana nickname.',
    'https://www.fcbarcelona.com/en/club/history',
  ],
];
// Rotate alternatives through the whole collection rather than repeating its first three entries.
const alternativesFor = (roster, index) =>
  [1, 2, 3].map((offset) => roster[(index + offset) % roster.length][1]);
for (const [index, [key, name, description, hint, explanation, source]] of clubs.entries())
  add(
    key,
    'badge',
    'badges',
    name,
    alternativesFor(clubs, index),
    description,
    hint,
    `${explanation} This is the club’s actual crest.`,
    source,
  );
const stadiums = [
  [
    'wembley',
    'Wembley Stadium',
    'A large stadium with a single illuminated arch above the roof.',
    'London · Look at the great arch.',
    'The arch is the defining feature of Wembley Stadium in London. This image is an illustrative interpretation.',
    'https://www.wembleystadium.com/',
  ],
  [
    'allianz',
    'Allianz Arena',
    'A rounded stadium exterior made of illuminated inflatable-looking panels.',
    'Munich · A luminous outer shell.',
    'The Allianz Arena in Munich is known for its illuminated exterior panels.',
    credits.find((c) => c.id === 'allianz').source,
  ],
  [
    'maracana',
    'Maracanã',
    'A huge oval stadium viewed from above, with a continuous ring of roof and seating.',
    'Rio de Janeiro · A Brazilian landmark.',
    'The Maracanã is a landmark football stadium in Rio de Janeiro.',
    credits.find((c) => c.id === 'maracana').source,
  ],
];
for (const p of grounds)
  stadiums.push([
    p.id,
    p.name,
    p.description,
    `Location: ${p.country}.`,
    `${p.name} is in ${p.country}. This archive photograph does not claim to show its current condition.`,
    p.source,
  ]);
for (const [index, [key, name, description, hint, explanation, source]] of stadiums.entries())
  add(
    key,
    'stadium',
    'stadiums',
    name,
    alternativesFor(stadiums, index),
    description,
    hint,
    explanation,
    source,
  );
fs.writeFileSync(new URL('visual-questions.json', dir), JSON.stringify(additions, null, 2) + '\n');
const existing = JSON.parse(fs.readFileSync(new URL('questions.json', dir), 'utf8'));
const replacements = new Map(additions.map((q) => [q.id, q]));
const bank = existing.flatMap((q) =>
  q.id.startsWith('visual-')
    ? replacements.has(q.id)
      ? [replacements.get(q.id)]
      : q.retired
        ? [q]
        : []
    : [q],
);
const existingIds = new Set(existing.map((q) => q.id));
bank.push(...additions.filter((q) => !existingIds.has(q.id)));
fs.writeFileSync(new URL('questions.json', dir), JSON.stringify(bank, null, 2) + '\n');
const editorial = JSON.parse(fs.readFileSync(new URL('editorial-status.json', dir), 'utf8'));
editorial.questions = bank.length;
editorial.independentEditorialApproval = false;
editorial.contentUpdatedTo = new Date().toISOString().slice(0, 10);
fs.writeFileSync(new URL('editorial-status.json', dir), JSON.stringify(editorial, null, 2) + '\n');
const crests = JSON.parse(
  fs.readFileSync(new URL('../assets/crests/manifest.json', import.meta.url), 'utf8'),
);
const register = JSON.parse(fs.readFileSync(new URL('asset-register.json', dir), 'utf8'));
register.assets = register.assets.filter((a) => !additions.some((q) => q.assetIds.includes(a.id)));
for (const q of additions) {
  const credit = credits.find((c) => c.id === q.visual.key);
  const crest = q.visual.kind === 'badge' ? crests.find((c) => c.name === q.answer) : undefined;
  if (crest) {
    register.assets.push({
      id: q.visual.key,
      status: 'review-required',
      creator: crest.name,
      licenseEvidence: crest.source,
      platforms: ['ios', 'android'],
      commercialUse: false,
      likenessAndMarksAssessment: 'Authentic club mark; public-release assessment pending.',
      referenceImageAssessment: `Unmodified PNG; SHA-256 ${crest.sha256}`,
    });
    continue;
  }
  register.assets.push({
    id: q.visual.key,
    status: 'review-required',
    creator: credit?.creator ?? 'Original Leoqo preview artwork',
    licenseEvidence: credit
      ? `${credit.license}: ${credit.source}`
      : 'Original generated stadium art or code-drawn badge puzzle; see docs/VISUAL-REDESIGN.md',
    platforms: ['ios', 'android'],
    commercialUse: false,
    likenessAndMarksAssessment: 'Public-release assessment pending.',
    referenceImageAssessment: credit
      ? 'Commons licence recorded; unchanged source file or Commons thumbnail.'
      : 'No reference image supplied.',
  });
}
fs.writeFileSync(new URL('asset-register.json', dir), JSON.stringify(register, null, 2) + '\n');
console.log(`Added ${additions.length} visual questions; ${bank.length} total.`);
