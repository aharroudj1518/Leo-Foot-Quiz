import { describe, it, expect } from 'vitest';
import { matchTesterCode } from '../src/core/tester';
import { hydrate, initialProfile } from '../src/core/quiz';

describe('matchTesterCode', () => {
  const codes = 'LEO-7K2M-Q9XD, LEO-4HTR-2WNB';
  it('accepts a listed code ignoring case, spaces and dashes', () => {
    expect(matchTesterCode('leo 7k2m q9xd', codes)).toBe(true);
    expect(matchTesterCode('LEO4HTR2WNB', codes)).toBe(true);
  });
  it('rejects wrong, partial and empty input', () => {
    expect(matchTesterCode('LEO-7K2M', codes)).toBe(false);
    expect(matchTesterCode('', codes)).toBe(false);
  });
  it('is inert when no codes are configured', () => {
    expect(matchTesterCode('LEO-7K2M-Q9XD', undefined)).toBe(false);
    expect(matchTesterCode('', '')).toBe(false);
  });
});

describe('tester flag in a saved profile', () => {
  it('survives a reload', () => {
    const p = { ...initialProfile(), tester: true };
    expect(hydrate(JSON.stringify(p), []).tester).toBe(true);
  });
  it('rejects a non-boolean flag', () => {
    const p = { ...initialProfile(), tester: 'yes' };
    expect(() => hydrate(JSON.stringify(p), [])).toThrow();
  });
});
