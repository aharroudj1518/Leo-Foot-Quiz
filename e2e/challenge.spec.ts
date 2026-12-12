import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import bank from '../src/content/questions.json';
import { correctAnswer, type Question } from '../src/core/quiz';
const session = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('leoqo.profile.v1')!).session);
async function finish(page: Page, total: number, from = 1) {
  for (let i = from; i <= total; i++) {
    await page.getByRole('button', { name: 'Skip question', exact: true }).click();
    await page
      .getByRole('button', { name: i === total ? 'See my result' : 'Next question', exact: true })
      .click();
  }
}
test('a finished round becomes a code that a friend plays and compares against', async ({
  page,
  browser,
}) => {
  test.slow(); // two full rounds in two browser contexts
  await page.goto('/');
  await page.getByRole('button', { name: 'Let’s play', exact: true }).click();
  const mine = await session(page),
    total = mine.questionIds.length,
    first = (bank as Question[]).find((q) => q.id === mine.questionIds[0])!;
  if (first.category === 'portraits')
    await page.getByRole('button', { name: 'Use answer choices', exact: true }).click();
  await page
    .getByRole('button', { name: first.options.find((o) => correctAnswer(first, o))!, exact: true })
    .click();
  await page.getByRole('button', { name: 'Next question', exact: true }).click();
  await finish(page, total, 2);
  // The code is readable on the result screen before any adult step.
  const shown = (await page
    .getByTestId('challenge-code')
    .getByLabel(/^Challenge code: /)
    .textContent())!;
  const typist = await (await browser.newContext({ baseURL: 'http://127.0.0.1:8081' })).newPage();
  await typist.goto('/');
  await typist.getByRole('textbox', { name: 'Challenge code' }).fill(shown);
  await typist.getByRole('button', { name: 'Play challenge', exact: true }).click();
  await expect(typist.getByText('FRIEND CHALLENGE', { exact: true })).toBeVisible();
  expect((await session(typist)).questionIds).toEqual(mine.questionIds);
  await typist.context().close();
  await page.getByRole('button', { name: 'Challenge a friend', exact: true }).click();
  const instruction = await page.getByText(/Enter these digits in reverse order:/).textContent();
  const digits = instruction!.match(/\d{3}/)![0];
  await page
    .getByRole('textbox', { name: 'Digits in reverse order' })
    .fill(digits.split('').reverse().join(''));
  await page.getByRole('checkbox').click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  const message = await readFile(await (await download).path(), 'utf8');
  expect(message).toContain(`I scored 1/${total}`);
  const code = message.match(/Challenge code: (\S+)/)![1];
  expect(code).toBe(shown);
  expect(message).toContain('https://leo-foot-quiz.vercel.app/?c=' + code);

  const friend = await (await browser.newContext({ baseURL: 'http://127.0.0.1:8081' })).newPage();
  await friend.goto('/?c=' + code);
  await expect(
    friend.getByText('Your friend’s challenge is ready. Tap Play challenge to start.', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(friend.getByRole('textbox', { name: 'Challenge code' })).toHaveValue(code);
  await friend.getByRole('button', { name: 'Play challenge', exact: true }).click();
  await expect(friend.getByText('FRIEND CHALLENGE', { exact: true })).toBeVisible();
  expect((await session(friend)).questionIds).toEqual(mine.questionIds);
  await finish(friend, total);
  const result = friend.getByTestId('challenge-result');
  await expect(result.getByText('Your friend', { exact: true })).toBeVisible();
  await expect(result.getByText('1', { exact: true })).toBeVisible();
  await expect(result.getByText('0', { exact: true })).toBeVisible();
  await expect(result.getByText('Your friend takes it. Rematch?', { exact: true })).toBeVisible();
  await friend.reload();
  await friend.getByRole('tab', { name: 'My learning', exact: true }).click();
  await expect(friend.getByText('Friend challenge', { exact: true })).toBeVisible();
  await friend.context().close();
});
test('a wrong code is refused without touching saved progress, and the web build offers no reminder switch', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Play today’s five', exact: true }).click();
  await page.getByRole('button', { name: 'Skip question', exact: true }).click();
  await page.getByRole('button', { name: 'Leoqo home', exact: true }).click();
  const saved = await page.evaluate(() => localStorage.getItem('leoqo.profile.v1'));
  await expect(page.getByRole('button', { name: 'Play challenge', exact: true })).toBeDisabled();
  await page.getByRole('textbox', { name: 'Challenge code' }).fill('1-abc-def-zzz');
  await page.getByRole('button', { name: 'Play challenge', exact: true }).click();
  await expect(
    page.getByText('That code doesn’t match this version of Leoqo. Check it and try again.', {
      exact: true,
    }),
  ).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('leoqo.profile.v1'))).toBe(saved);
  await page.getByRole('tab', { name: 'Settings', exact: true }).click();
  await expect(page.getByRole('switch', { name: 'Larger text' })).toBeVisible();
  await expect(page.getByRole('switch', { name: 'Daily reminder' })).toHaveCount(0);
});
