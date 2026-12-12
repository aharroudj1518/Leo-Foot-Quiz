import { hash, type Difficulty, type Question, type Session } from './quiz.ts';
// ponytail: serverless friend challenge. The code carries the question set and a self-reported
// score; there is no account or server, so it suits friendly play only. Ranked play needs a backend.
export type Challenge = { ids: string[]; score: number; code: string };
const check = (ids: string[], score: number) =>
  (hash(ids.join('|') + '#' + score) % 46656).toString(36);
const playable = (q: Question | undefined): q is Question => !!q && !q.premium && !q.retired;
/** A completed solo practice round becomes a code; daily, family and paid-pack rounds do not. */
export function challengeCode(session: Session, bank: Question[]): string | null {
  if (!session.completed || session.daily || session.family) return null;
  const index = new Map(bank.map((q, i) => [q.id, i]));
  if (!session.questionIds.every((id) => playable(bank[index.get(id) ?? -1]))) return null;
  const score = session.answers.filter((a) => a.correct).length;
  return [score, ...session.questionIds.map((id) => index.get(id)!)]
    .map((n) => n.toString(36))
    .concat(check(session.questionIds, score))
    .join('-');
}
/** Accepts a bare code or a shared link. Null when malformed or made with a different question bank. */
export function readChallenge(input: string, bank: Question[]): Challenge | null {
  const code = (/[?&]c=([0-9a-z-]+)/i.exec(input)?.[1] ?? input).trim().toLowerCase();
  if (!/^[0-9a-z]{1,4}(-[0-9a-z]{1,4}){2,11}$/.test(code)) return null;
  const parts = code.split('-'),
    sum = parts.pop()!,
    [score, ...indexes] = parts.map((p) => parseInt(p, 36));
  const questions = indexes.map((i) => bank[i]);
  if (
    !questions.every(playable) ||
    new Set(indexes).size !== indexes.length ||
    score > indexes.length
  )
    return null;
  const ids = questions.map((q) => q.id);
  return check(ids, score) === sum ? { ids, score, code } : null;
}
export function challengeSession(challenge: Challenge, difficulty: Difficulty): Session {
  const seed = 'challenge-' + challenge.code;
  return {
    id: seed,
    mode: 'mixed',
    difficulty,
    questionIds: challenge.ids,
    answers: [],
    index: 0,
    seed,
    daily: false,
    family: false,
    completed: false,
    challenge: { score: challenge.score },
  };
}
