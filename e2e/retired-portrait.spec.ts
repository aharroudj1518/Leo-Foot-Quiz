import { test, expect } from '@playwright/test';
import bank from '../src/content/questions.json';
import { initialProfile, makeSession, type Question } from '../src/core/quiz';

// Retired portraits have no photo any more. A round saved before that must still be playable.
test('a saved round with a deleted portrait shows the text clue instead', async ({ page }) => {
  const question = (bank as Question[]).find((q) => q.id === 'visual-bonmati')!;
  const profile = initialProfile();
  profile.session = makeSession([question], 'portraits', 'fan', [], 'deleted-portrait', {
    revision: [question.id],
  });
  expect(profile.session.questionIds).toEqual([question.id]);
  await page.addInitScript(
    (p) => localStorage.setItem('leoqo.profile.v1', JSON.stringify(p)),
    profile,
  );
  await page.goto('/');
  await page.getByRole('button', { name: /Continue your round/ }).click();
  const clue = page.getByTestId('visual-question');
  await expect(clue.getByText(question.visual!.description, { exact: true })).toBeVisible();
  await expect(clue.locator('img')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Use text clue' })).toHaveCount(0);
});
