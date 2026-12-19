import { validLineupProgress, type LineupProgress } from './lineup-progress.ts';
import { dailyDate, isUtcDate, retainDailyProgress } from './daily.ts';
export type Mode =
  | 'mixed'
  | 'mystery'
  | 'world'
  | 'clubs'
  | 'players'
  | 'rules'
  | 'legends'
  | 'portraits'
  | 'badges'
  | 'stadiums'
  | 'connections'
  | 'squads';
export type Difficulty = 'starter' | 'fan' | 'expert';
export type Question = {
  id: string;
  prompt: string;
  answer: string;
  options: string[];
  aliases?: string[];
  ambiguousAliases?: string[];
  explanation: string;
  hint: string;
  category: Exclude<Mode, 'mixed' | 'mystery'>;
  clues?: [string, string, string];
  difficulty: Difficulty;
  source: string;
  era: string;
  premium?: boolean;
  visual?: { kind: 'portrait' | 'badge' | 'stadium'; key: string; description: string };
  assetIds?: string[];
  clubConnections?: string[];
  squadCode?: string;
  clubTopic?: 'history' | 'identity' | 'grounds' | 'honours' | 'managers' | 'records' | 'players';
  factId?: string;
  retired?: boolean;
  squadClue?: { country: string; number: number; club: string; competition?: string };
};
export type Answer = {
  questionId: string;
  value: string;
  correct: boolean;
  hinted: boolean;
  cluesUsed?: number;
};
export type Session = {
  id: string;
  mode: Mode;
  difficulty: Difficulty;
  questionIds: string[];
  answers: Answer[];
  index: number;
  seed: string;
  daily: boolean;
  family: boolean;
  completed: boolean;
  revealed?: number;
  /** A friend's score on this exact question set, from a shared challenge code. */
  challenge?: { score: number };
};
export type Profile = {
  paused?: Session[];
  haptics?: boolean;
  lineupProgress?: LineupProgress;
  totals?: { rounds: number; answered: number; correct: number };
  dailyCompleted?: string[];
  /** UTC dates on which a streak freeze was used. */
  freezesUsed?: string[];
  latestDaily?: Session | null;
  version: 1;
  solved?: string[];
  seen: string[];
  mistakes: string[];
  history: Session[];
  session: Session | null;
  largeText: boolean;
  sound: boolean;
  timed: boolean;
  reminder?: boolean;
  stamina?: { count: number; regenAt: string };
  /** Redeemed a tester code: Legends and unlimited stamina, no purchase. */
  tester?: boolean;
  difficulty: Difficulty;
  reports: { questionId: string; reason: string; at: string }[];
};
export const TIMER_SECONDS = 20;
export const initialProfile = (): Profile => ({
  version: 1,
  solved: [],
  seen: [],
  mistakes: [],
  history: [],
  session: null,
  largeText: false,
  sound: false,
  timed: false,
  difficulty: 'fan',
  reports: [],
});
export function careerTotals(profile: Profile) {
  if (profile.totals) return profile.totals;
  const sessions = new Map(
    [
      ...profile.history,
      ...(profile.latestDaily ? [profile.latestDaily] : []),
      ...(profile.session?.completed ? [profile.session] : []),
    ].map((s) => [s.id, s]),
  );
  const answers = [...sessions.values()].flatMap((s) => s.answers);
  return {
    rounds: sessions.size,
    answered: answers.length,
    correct: answers.filter((a) => a.correct).length,
  };
}
export function mastery(
  profile: Profile,
  bank: Question[],
): { category: Question['category']; correct: number; total: number }[] {
  const byId = new Map(bank.map((q) => [q.id, q.category]));
  const tally = new Map<Question['category'], { correct: number; total: number }>();
  for (const a of profile.history.flatMap((h) => h.answers)) {
    const c = byId.get(a.questionId);
    if (!c) continue;
    const t = tally.get(c) ?? { correct: 0, total: 0 };
    t.total++;
    if (a.correct) t.correct++;
    tally.set(c, t);
  }
  return [...tally].map(([category, t]) => ({ category, ...t })).sort((a, b) => b.total - a.total);
}
export function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}
export function correctAnswer(q: Question, value: string) {
  return [q.answer, ...(q.aliases ?? [])].some((a) => normalize(a) === normalize(value));
}
export function needsMoreSpecificAnswer(q: Question, value: string) {
  return (q.ambiguousAliases ?? []).some((a) => normalize(a) === normalize(value));
}
export function hash(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
export function shuffled<T>(values: T[], seed: string): T[] {
  const result = [...values];
  let h = hash(seed);
  for (let i = result.length - 1; i > 0; i--) {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    const j = h % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function questionFact(q: Question): string {
  return q.factId ?? `${normalize(q.prompt)}|${normalize(q.answer)}`;
}
/** Expand seen IDs before narrowing to one competition or chapter. */
export function seenQuestionIds(bank: Question[], seen: string[]): string[] {
  const ids = new Set(seen),
    facts = new Set(bank.filter((q) => ids.has(q.id)).map(questionFact));
  return [
    ...new Set([...seen, ...bank.filter((q) => facts.has(questionFact(q))).map((q) => q.id)]),
  ];
}
export function makeSession(
  bank: Question[],
  mode: Mode,
  difficulty: Difficulty,
  seen: string[],
  seed: string,
  options: { daily?: boolean; family?: boolean; premium?: boolean; revision?: string[] } = {},
): Session {
  // The shared daily challenge must not change when a player buys a pack.
  let pool = bank.filter(
    (q) =>
      (!q.retired || !!options.revision) &&
      (!q.premium || (options.premium && !options.daily)) &&
      (mode === 'mystery' ? !!q.clues : mode === 'mixed' || q.category === mode),
  );
  if (options.revision) pool = pool.filter((q) => options.revision!.includes(q.id));
  // Themed collections expose their complete contents at every preference.
  // In particular, a paid Legends pack must not be empty for Starter/Fan buyers.
  if (
    !options.daily &&
    !options.revision &&
    !['mystery', 'portraits', 'badges', 'stadiums', 'connections', 'squads', 'legends'].includes(
      mode,
    )
  )
    pool = pool.filter((q) => q.difficulty === difficulty);
  const facts = new Set<string>();
  const ordered = shuffled(pool, seed).filter((q) => {
    if (options.revision) return true;
    const key = questionFact(q);
    if (facts.has(key)) return false;
    facts.add(key);
    return true;
  });
  const seenIds = new Set(seenQuestionIds(bank, seen));
  const unseen =
    options.daily || options.revision ? ordered : ordered.filter((q) => !seenIds.has(q.id));
  // Finish the unseen pool before offering deliberate revision. No silent repeats to pad a round.
  const candidates = unseen.length ? unseen : ordered;
  const selected = (
    mode === 'mixed' && !options.revision
      ? options.daily
        ? dailyLineup(candidates, seed)
        : interleaveTopics(candidates, seed)
      : mode === 'squads' && !options.revision
        ? interleaveClubStories(candidates)
        : candidates
  ).slice(0, options.daily || mode === 'mystery' ? 5 : 10);
  if (!selected.length)
    throw new Error('No questions at this level yet. Try a different level or topic.');
  return {
    id: seed,
    mode,
    difficulty,
    questionIds: selected.map((q) => q.id),
    answers: [],
    index: 0,
    seed,
    daily: !!options.daily,
    family: !!options.family,
    completed: false,
  };
}
// Everyone gets the same two visual puzzles, two football stories and a wildcard.
// Cycle each pool independently, so a small collection doesn't repeat on consecutive days.
function dailyLineup(items: Question[], seed: string) {
  const day = Date.parse(seed.replace(/^daily-/, '') + 'T00:00:00Z') / 86400000;
  if (!Number.isInteger(day)) return interleaveTopics(items, seed);
  const groups = new Map<Question['category'], Question[]>();
  for (const item of items) {
    if (!groups.has(item.category)) groups.set(item.category, []);
    groups.get(item.category)!.push(item);
  }
  const topics = shuffled([...groups.keys()].sort(), seed + ':topics');
  const visual = topics.filter((c) =>
    ['portraits', 'stadiums', 'badges', 'connections'].includes(c),
  );
  const story = topics.filter((c) => !visual.includes(c) && c !== 'squads');
  const order = [...new Set([visual[0], story[0], visual[1], story[1], ...topics])].filter(Boolean);
  const picks: Question[] = [];
  for (const c of order) {
    const pool = groups.get(c)!;
    const ordered = shuffled(
      pool.sort((a, b) => (a.id < b.id ? -1 : 1)),
      'calendar:' + c,
    );
    const index = ((day % ordered.length) + ordered.length) % ordered.length;
    // On a repeated answer take the topic's next question, so the day keeps its two stories.
    const pick = [...ordered.slice(index), ...ordered.slice(0, index)].find(
      (item) => !picks.some((q) => q.answer === item.answer),
    );
    if (pick) picks.push(pick);
    if (picks.length === 5) return picks;
  }
  return [...picks, ...interleaveTopics(items, seed).filter((item) => !picks.includes(item))];
}
function interleaveClubStories(questions: Question[]): Question[] {
  const groups = new Map<string, Question[]>();
  for (const q of questions) {
    const topic = q.clubTopic ?? (q.squadClue ? 'players' : 'history');
    const group = groups.get(topic) ?? [];
    group.push(q);
    groups.set(topic, group);
  }
  // Cycle through editorial topics instead of letting a large roster dominate.
  const topics = [...groups.keys()].filter((t) => t !== 'players');
  if (groups.has('players')) topics.push('players');
  const result: Question[] = [];
  let players = 0;
  while (result.length < 10) {
    let added = false;
    for (const topic of topics) {
      if (result.length === 10) break;
      if (
        topic === 'players' &&
        (players === 2 || result.at(-1)?.clubTopic === 'players' || result.at(-1)?.squadClue)
      )
        continue;
      const q = groups.get(topic)?.shift();
      if (!q) continue;
      result.push(q);
      added = true;
      if (topic === 'players') players++;
    }
    if (!added) break;
  }
  return result;
}
function interleaveTopics(questions: Question[], seed: string): Question[] {
  const groups = new Map<Question['category'], Question[]>();
  for (const question of questions) {
    const group = groups.get(question.category) ?? [];
    group.push(question);
    groups.set(question.category, group);
  }
  // Shuffle categories independently of their sizes: a large roster must not
  // crowd out grounds, photos, rules and football history in a mixed round.
  const categories = shuffled([...groups.keys()].sort(), `${seed}:topics`);
  const result: Question[] = [];
  for (let index = 0; result.length < questions.length; index++) {
    for (const category of categories) {
      const question = groups.get(category)![index];
      if (question) result.push(question);
    }
  }
  return result;
}
// Keep recent interrupted games independently of the active result. Daily games have stable IDs.
export function parkRound(profile: Profile, session: Session): Profile {
  const paused = [profile.session, ...(profile.paused ?? [])].filter(
    (s): s is Session => !!s && !s.completed && s.id !== session.id,
  );
  return { ...profile, session, paused: paused.slice(0, 5) };
}
export function revealNextClue(profile: Profile, question: Question): Profile {
  const s = profile.session;
  if (
    !s ||
    s.completed ||
    s.questionIds[s.index] !== question.id ||
    s.answers.length !== s.index ||
    !question.clues ||
    (s.revealed ?? 1) >= 3
  )
    return profile;
  return { ...profile, session: { ...s, revealed: (s.revealed ?? 1) + 1 } };
}
export function clueStars(answers: Answer[]) {
  return answers.reduce((total, a) => total + (a.correct && a.cluesUsed ? 4 - a.cluesUsed : 0), 0);
}
export const STAMINA_MAX = 5;
const STAMINA_REGEN_MINUTES = 20;

/**
 * Stamina regenerate on read from one stored (count, regenAt) anchor, not a timer.
 * Losing a stamina point while others are still regenerating keeps the existing schedule;
 * losing one from full stamina starts a fresh cycle. Several losses between ticks
 * are an accepted approximation (a single anchor, not a timestamp per loss).
 */
export function staminaState(
  stamina: Profile['stamina'],
  nowIso: string,
): { count: number; nextRegenAt: string | null } {
  if (!stamina || stamina.count >= STAMINA_MAX) return { count: STAMINA_MAX, nextRegenAt: null };
  const start = Date.parse(stamina.regenAt);
  const now = Date.parse(nowIso);
  const count = Math.max(0, Math.min(stamina.count, STAMINA_MAX));
  if (!Number.isFinite(start) || !Number.isFinite(now) || now < start)
    return { count, nextRegenAt: stamina.regenAt };
  const tickMs = STAMINA_REGEN_MINUTES * 60000;
  const ticks = Math.floor((now - start) / tickMs);
  const regained = Math.min(Math.max(ticks, 0), STAMINA_MAX - count);
  const settled = count + regained;
  const nextRegenAt =
    settled < STAMINA_MAX ? new Date(start + regained * tickMs).toISOString() : null;
  return { count: settled, nextRegenAt };
}

function loseStamina(stamina: Profile['stamina'], nowIso: string): NonNullable<Profile['stamina']> {
  const settled = staminaState(stamina, nowIso);
  return { count: Math.max(0, settled.count - 1), regenAt: settled.nextRegenAt ?? nowIso };
}

/** Applied after a rewarded ad grants a stamina point. Clears the stored state once full again. */
export function refillStamina(stamina: Profile['stamina'], nowIso: string): Profile['stamina'] {
  const settled = staminaState(stamina, nowIso);
  const count = Math.min(STAMINA_MAX, settled.count + 1);
  return count >= STAMINA_MAX ? undefined : { count, regenAt: settled.nextRegenAt ?? nowIso };
}

export function submit(
  profile: Profile,
  bank: Question[],
  value: string,
  hinted: boolean,
  nowIso: string = new Date().toISOString(),
): Profile {
  const s = profile.session;
  if (!s || s.completed || s.answers.length > s.index) return profile;
  const q = bank.find((q) => q.id === s.questionIds[s.index]);
  if (!q) throw new Error('This question is no longer available. Start a new round.');
  if (needsMoreSpecificAnswer(q, value)) return profile;
  const answer = {
    questionId: q.id,
    value,
    correct: correctAnswer(q, value),
    hinted: hinted || (s.revealed ?? 1) > 1,
    ...(q.clues ? { cluesUsed: s.revealed ?? 1 } : {}),
  };
  const mistakes = answer.correct
    ? profile.mistakes.filter((id) => id !== q.id)
    : Array.from(new Set([...profile.mistakes, q.id]));
  // The daily round and family mode never cost a stamina point: the grind loop is the
  // standard/topic/mystery rounds, not the low-friction daily habit.
  const costsStamina = !answer.correct && !s.daily && !s.family && !value.startsWith('__');
  return {
    ...profile,
    solved: Array.from(new Set([...(profile.solved ?? []), ...(answer.correct ? [q.id] : [])])),
    mistakes,
    seen: Array.from(new Set([...profile.seen, q.id])),
    stamina: costsStamina ? loseStamina(profile.stamina, nowIso) : profile.stamina,
    session: { ...s, answers: [...s.answers, answer] },
  };
}
export function advance(profile: Profile): Profile {
  const s = profile.session;
  if (!s || s.completed || s.answers.length <= s.index) return profile;
  if (s.index < s.questionIds.length - 1)
    return { ...profile, session: { ...s, index: s.index + 1, revealed: undefined } };
  const done = { ...s, completed: true };
  const previous =
    profile.history.find((h) => h.id === done.id) ??
    (profile.latestDaily?.id === done.id ? profile.latestDaily : null);
  const old = careerTotals(profile),
    totals = {
      rounds: old.rounds + (previous ? 0 : 1),
      answered: old.answered + done.answers.length - (previous?.answers.length ?? 0),
      correct:
        old.correct +
        done.answers.filter((a) => a.correct).length -
        (previous?.answers.filter((a) => a.correct).length ?? 0),
    };
  const retained = retainDailyProgress({
    ...profile,
    totals,
    session: done,
    history: [...profile.history.filter((h) => h.id !== done.id), done],
  });
  return { ...retained, history: retained.history.slice(-100) };
}
export function validateBank(bank: Question[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const q of bank) {
    if (ids.has(q.id)) errors.push(`Duplicate id: ${q.id}`);
    ids.add(q.id);
    if (q.options.length !== 4 || new Set(q.options.map(normalize)).size !== 4)
      errors.push(`Invalid options: ${q.id}`);
    if (q.options.filter((o) => correctAnswer(q, o)).length !== 1)
      errors.push(`Expected exactly one correct option: ${q.id}`);
    if ((q.ambiguousAliases ?? []).some((a) => correctAnswer(q, a)))
      errors.push(`Ambiguous alias also accepted: ${q.id}`);
    if (
      q.clues &&
      (q.clues.length !== 3 ||
        new Set(q.clues.map(normalize)).size !== 3 ||
        q.clues.some((c) => !c.trim() || normalize(c).includes(normalize(q.answer))))
    )
      errors.push('Invalid mystery clues: ' + q.id);
    if (!q.explanation || !q.hint || !q.era || !q.source.startsWith('https://'))
      errors.push(`Missing provenance: ${q.id}`);
    if (normalize(q.prompt).includes(normalize(q.answer)))
      errors.push(`Answer leaked in prompt: ${q.id}`);
  }
  return errors;
}
export function hydrate(raw: string | null, bank: Question[]): Profile {
  if (!raw) return initialProfile();
  const p: unknown = JSON.parse(raw);
  if (
    !record(p) ||
    p.version !== 1 ||
    !strings(p.seen) ||
    !strings(p.mistakes) ||
    !Array.isArray(p.history) ||
    !p.history.every((h) => validSession(h) && h.completed) ||
    !Array.isArray(p.reports) ||
    !p.reports.every(
      (r) =>
        record(r) &&
        typeof r.questionId === 'string' &&
        typeof r.reason === 'string' &&
        typeof r.at === 'string',
    ) ||
    !['starter', 'fan', 'expert'].includes(String(p.difficulty)) ||
    typeof p.largeText !== 'boolean' ||
    typeof p.sound !== 'boolean' ||
    (p.haptics !== undefined && typeof p.haptics !== 'boolean') ||
    (p.paused !== undefined &&
      (!Array.isArray(p.paused) ||
        p.paused.length > 5 ||
        !p.paused.every((s) => validSession(s) && !s.completed))) ||
    (p.timed !== undefined && typeof p.timed !== 'boolean') ||
    (p.reminder !== undefined && typeof p.reminder !== 'boolean')
  ) {
    throw new Error('Saved data could not be read. Export it before resetting.');
  }
  if (p.lineupProgress !== undefined && !validLineupProgress(p.lineupProgress))
    throw new Error('Saved lineup progress could not be read.');
  if (p.solved !== undefined && !strings(p.solved))
    throw new Error('Saved collection progress could not be read.');
  if (
    p.totals !== undefined &&
    (!record(p.totals) ||
      ![p.totals.rounds, p.totals.answered, p.totals.correct].every(
        (n) => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0,
      ) ||
      Number(p.totals.correct) > Number(p.totals.answered) ||
      Number(p.totals.rounds) > Number(p.totals.answered))
  )
    throw new Error('Saved career totals could not be read.');
  if (
    [p.dailyCompleted, p.freezesUsed].some(
      (dates) => dates !== undefined && (!strings(dates) || !dates.every(isUtcDate)),
    )
  )
    throw new Error('Saved daily progress could not be read.');
  if (
    p.stamina !== undefined &&
    (!record(p.stamina) ||
      typeof p.stamina.count !== 'number' ||
      !Number.isSafeInteger(p.stamina.count) ||
      p.stamina.count < 0 ||
      p.stamina.count > STAMINA_MAX ||
      typeof p.stamina.regenAt !== 'string')
  )
    throw new Error('Saved stamina could not be read.');
  if (p.tester !== undefined && typeof p.tester !== 'boolean')
    throw new Error('Saved tester flag could not be read.');
  if (p.latestDaily != null && (!validSession(p.latestDaily) || dailyDate(p.latestDaily) === null))
    throw new Error('Saved daily result could not be read.');
  const profile = p as unknown as Profile;
  const valid = new Set(bank.map((q) => q.id));
  if (!validSession(profile.session) || profile.session.questionIds.some((id) => !valid.has(id)))
    profile.session = null;
  if (profile.paused)
    profile.paused = profile.paused.filter(
      (s) => s.questionIds.every((id) => valid.has(id)) && s.id !== profile.session?.id,
    );
  const solved = Array.from(
    new Set([
      ...(profile.solved ?? []),
      ...profile.history.flatMap((h) =>
        h.answers.filter((a) => a.correct).map((a) => a.questionId),
      ),
      ...(profile.session?.answers.filter((a) => a.correct).map((a) => a.questionId) ?? []),
    ]),
  ).filter((id) => valid.has(id));
  return retainDailyProgress({
    ...initialProfile(),
    ...profile,
    solved,
    totals: careerTotals(profile),
  });
}
/** Reads an exported progress file. Returns null for an empty, damaged or wrong file. */
export function readProgressFile(raw: string, bank: Question[]): Profile | null {
  try {
    return raw.trim() ? hydrate(raw, bank) : null;
  } catch {
    return null;
  }
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function strings(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}
function validSession(value: unknown): value is Session {
  if (
    !record(value) ||
    typeof value.id !== 'string' ||
    typeof value.seed !== 'string' ||
    ![
      'mixed',
      'mystery',
      'world',
      'clubs',
      'players',
      'rules',
      'legends',
      'portraits',
      'badges',
      'stadiums',
      'connections',
      'squads',
    ].includes(String(value.mode)) ||
    !['starter', 'fan', 'expert'].includes(String(value.difficulty)) ||
    !strings(value.questionIds) ||
    value.questionIds.length === 0 ||
    new Set(value.questionIds).size !== value.questionIds.length ||
    !Array.isArray(value.answers) ||
    !Number.isInteger(value.index) ||
    typeof value.index !== 'number' ||
    value.index < 0 ||
    value.index >= value.questionIds.length ||
    (value.revealed !== undefined && ![1, 2, 3].includes(value.revealed as number)) ||
    typeof value.daily !== 'boolean' ||
    typeof value.family !== 'boolean' ||
    typeof value.completed !== 'boolean'
  )
    return false;
  const ids = value.questionIds;
  if (
    value.challenge !== undefined &&
    (!record(value.challenge) ||
      !Number.isInteger(value.challenge.score) ||
      Number(value.challenge.score) < 0 ||
      Number(value.challenge.score) > ids.length)
  )
    return false;
  if (
    !value.answers.every(
      (a, i) =>
        record(a) &&
        a.questionId === ids[i] &&
        typeof a.value === 'string' &&
        typeof a.correct === 'boolean' &&
        typeof a.hinted === 'boolean' &&
        (a.cluesUsed === undefined || [1, 2, 3].includes(a.cluesUsed as number)),
    )
  )
    return false;
  return value.completed
    ? value.index === ids.length - 1 && value.answers.length === ids.length
    : value.answers.length === value.index || value.answers.length === value.index + 1;
}

// Recover the club from saved question IDs, including sessions created before this fix.
export function replayClub(session: Session, bank: Question[]): string | undefined {
  if (session.mode !== 'squads' || !session.questionIds.length) return undefined;
  const byId = new Map(bank.map((q) => [q.id, q.squadCode]));
  const codes = session.questionIds.map((id) => byId.get(id));
  return codes[0] && codes.every((code) => code === codes[0]) ? codes[0] : undefined;
}
