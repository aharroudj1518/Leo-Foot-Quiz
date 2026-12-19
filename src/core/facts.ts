import { shuffled, normalize, type Question } from './quiz.ts';

/** One scraped European Cup / Champions League final. Facts only, no prose from the source. */
export type FinalFact = { season: string; winner: string; runnerUp: string; score: string };

export function finalsToQuestions(finals: FinalFact[], source: string): Question[] {
  const pool = [...new Set(finals.flatMap((f) => [f.winner, f.runnerUp]))];
  return finals.map((f) => {
    const id = `cl-final-${f.season.slice(0, 4)}-${f.season.slice(5, 7)}`;
    const others = shuffled(
      pool.filter(
        (n) => normalize(n) !== normalize(f.winner) && normalize(n) !== normalize(f.runnerUp),
      ),
      id,
    ).slice(0, 3);
    const [a, b] = f.score.split('–');
    const draw = a === b;
    return {
      id,
      prompt: `Which club won the ${f.season} European Cup final?`,
      answer: f.winner,
      options: shuffled([f.winner, ...others], id + ':options'),
      explanation: draw
        ? `${f.winner} beat ${f.runnerUp} on penalties after a ${f.score} draw in the ${f.season} final.`
        : `${f.winner} beat ${f.runnerUp} ${f.score} in the ${f.season} final.`,
      hint: `The losing finalist was ${f.runnerUp}.`,
      category: 'clubs',
      difficulty: 'expert',
      source,
      era: f.season.slice(0, 4),
      premium: false,
      aliases: [],
    };
  });
}

/** Same shape for World Cup finals; `season` is the tournament year. */
export function worldCupToQuestions(finals: FinalFact[], source: string): Question[] {
  const pool = [...new Set(finals.flatMap((f) => [f.winner, f.runnerUp]))];
  return finals.map((f) => {
    const id = `wc-final-${f.season}`;
    const [a, b] = f.score.split('–');
    const others = shuffled(
      pool.filter(
        (n) => normalize(n) !== normalize(f.winner) && normalize(n) !== normalize(f.runnerUp),
      ),
      id,
    ).slice(0, 3);
    return {
      id,
      prompt: `Which nation won the ${f.season} World Cup final?`,
      answer: f.winner,
      options: shuffled([f.winner, ...others], id + ':options'),
      explanation:
        a === b
          ? `${f.winner} beat ${f.runnerUp} on penalties after a ${f.score} draw in the ${f.season} final.`
          : `${f.winner} beat ${f.runnerUp} ${f.score} in the ${f.season} final.`,
      hint: `The losing finalist was ${f.runnerUp}.`,
      category: 'world',
      difficulty: 'fan',
      source,
      era: f.season,
      premium: false,
      aliases: [],
    };
  });
}
