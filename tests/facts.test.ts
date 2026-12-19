import { describe, it, expect } from 'vitest';
import { validateBank } from '../src/core/quiz';
import { finalsToQuestions, worldCupToQuestions, type FinalFact } from '../src/core/facts';

const src = 'https://en.wikipedia.org/wiki/List_of_European_Cup_and_UEFA_Champions_League_finals';
const finals: FinalFact[] = [
  { season: '1955–56', winner: 'Real Madrid', runnerUp: 'Reims', score: '4–3' },
  { season: '1956–57', winner: 'Real Madrid', runnerUp: 'Fiorentina', score: '2–0' },
  { season: '1960–61', winner: 'Benfica', runnerUp: 'Barcelona', score: '3–2' },
  { season: '1968–69', winner: 'Milan', runnerUp: 'Ajax', score: '4–1' },
  { season: '1971–72', winner: 'Ajax', runnerUp: 'Inter Milan', score: '2–0' },
  { season: '1983–84', winner: 'Liverpool', runnerUp: 'Roma', score: '1–1' },
];

describe('finalsToQuestions', () => {
  const qs = finalsToQuestions(finals, src);
  it('turns each final into a question that passes the bank rules', () => {
    expect(qs).toHaveLength(finals.length);
    expect(validateBank(qs)).toEqual([]);
  });
  it('asks for the winner, cites the source and stays unreviewed', () => {
    const q = qs.find((x) => x.id === 'cl-final-1960-61')!;
    expect(q.answer).toBe('Benfica');
    expect(q.options).toContain('Benfica');
    expect(q.prompt).not.toContain('Benfica');
    expect(q.prompt).toContain('1960–61');
    expect(q.source).toBe(src);
  });
  it('describes a drawn score as a shoot-out win', () => {
    const q = qs.find((x) => x.id === 'cl-final-1983-84')!;
    expect(q.explanation).toBe(
      'Liverpool beat Roma on penalties after a 1–1 draw in the 1983–84 final.',
    );
  });
  it('is deterministic', () => {
    expect(finalsToQuestions(finals, src)).toEqual(qs);
  });
});

describe('worldCupToQuestions', () => {
  const wc = [
    { season: '1930', winner: 'Uruguay', runnerUp: 'Argentina', score: '4–2' },
    { season: '1950', winner: 'Uruguay', runnerUp: 'Brazil', score: '2–1' },
    { season: '1966', winner: 'England', runnerUp: 'West Germany', score: '4–2' },
    { season: '1994', winner: 'Brazil', runnerUp: 'Italy', score: '0–0' },
    { season: '2010', winner: 'Spain', runnerUp: 'Netherlands', score: '1–0' },
  ];
  const qs = worldCupToQuestions(wc, 'https://en.wikipedia.org/wiki/List_of_FIFA_World_Cup_finals');
  it('passes the bank rules and asks for the winner of that year', () => {
    expect(validateBank(qs)).toEqual([]);
    const q = qs.find((x) => x.id === 'wc-final-1966')!;
    expect(q.answer).toBe('England');
    expect(q.prompt).toContain('1966');
    expect(q.category).toBe('world');
  });
  it('explains a goalless final as a shoot-out', () => {
    expect(qs.find((x) => x.id === 'wc-final-1994')!.explanation).toBe(
      'Brazil beat Italy on penalties after a 0–0 draw in the 1994 final.',
    );
  });
});
