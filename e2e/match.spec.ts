import { test, expect } from '@playwright/test';
import data from '../src/content/questions.json';
import { type Profile } from '../src/core/quiz';
test('a clue and the price survive a second game, then a full round is reviewed and retried', async ({
  page,
}) => {
  const profile = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('leoqo.profile.v1')!) as Profile);
  const press = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await page.goto('/');
  await page.getByTestId('game-mystery').click();
  const original = (await profile()).session!;
  const q = data.find((q) => q.id === original.questionIds[0])!;
  await expect(page.getByText(q.clues![0], { exact: true })).toBeVisible();
  await expect(page.getByText(q.clues![1], { exact: true })).toHaveCount(0);
  await press('Reveal another clue for one star');
  await press('Save and leave round');
  await page.getByTestId('daily-play').click();
  await page.getByTestId('option-1').click();
  await press('Save and leave round');
  await page.reload();
  await page.getByRole('tab', { name: 'My learning' }).click();
  await press('Resume Who am I? · 0/5');
  await expect(page.getByText(q.clues![1], { exact: true })).toBeVisible();
  await press(q.answer);
  await expect(page.getByText('2 / 3 STARS')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Next question' })).toBeInViewport();
  await press('Next question');
  for (let i = 1; i < 5; i++) {
    await press('Skip question');
    await press(i === 4 ? 'See my result' : 'Next question');
  }
  await expect(page.getByText('2 / 15 stars', { exact: true })).toBeVisible();
  await press('Review this round');
  await expect(page.getByText(q.explanation, { exact: true })).toBeVisible();
  await press('Retry 4 missed questions');
  const saved = await profile();
  expect(saved.session!.questionIds.sort()).toEqual(original.questionIds.slice(1).sort());
  expect(saved.paused?.[0]?.answers.length).toBe(1);
  await press('Save and leave round');
  await page.getByTestId('daily-play').click();
  await expect(page.getByTestId('answer-feedback')).toBeVisible();
});
test('small phone has one-tap games, full-width answers and a reachable result action', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByTestId('daily-play')).toBeInViewport();
  await expect(page.getByTestId('game-mystery')).toBeInViewport();
  await page.getByTestId('game-badges').click();
  const answers = page.locator('[data-testid^="option-"]');
  await expect(answers).toHaveCount(4);
  const widths = await answers.evaluateAll((nodes) =>
    nodes.map((n) => n.getBoundingClientRect().width),
  );
  expect(widths.every((w) => w >= 285)).toBe(true);
  await answers.first().click();
  await expect(page.getByRole('button', { name: 'Next question' })).toBeInViewport({ ratio: 1 });
  await expect(page.getByTestId('answer-feedback')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
