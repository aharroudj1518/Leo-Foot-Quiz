import { test, expect, type Page } from '@playwright/test';
import { initialProfile, type Profile } from '../src/core/quiz';

async function openWith(page: Page, patch: Partial<Profile>) {
  const profile = { ...initialProfile(), ...patch };
  await page.addInitScript((p) => {
    if (!localStorage.getItem('leoqo.profile.v1'))
      localStorage.setItem('leoqo.profile.v1', JSON.stringify(p));
  }, profile);
  await page.goto('/');
}
const noStamina = { count: 0, regenAt: new Date().toISOString() };
const practice = (page: Page) =>
  page.getByRole('button', { name: /^Know the game, \d+ questions/ });

test('with no stamina a practice round waits and offers no ad', async ({ page }) => {
  await openWith(page, { stamina: noStamina });
  await page.getByRole('button', { name: 'Starter difficulty', exact: true }).click();
  await practice(page).click();
  await expect(page.getByText('No stamina left for now.')).toBeVisible();
  await expect(page.getByText(/Next stamina in \d+ min/)).toBeVisible();
  await expect(page.getByRole('button', { name: /ad/i })).toHaveCount(0);
});

test('a tester has unlimited stamina', async ({ page }) => {
  await openWith(page, { stamina: noStamina, tester: true });
  await page.getByRole('button', { name: 'Starter difficulty', exact: true }).click();
  await practice(page).click();
  await expect(page.getByRole('button', { name: 'Skip question', exact: true })).toBeVisible();
});

test('a wrong tester code is refused', async ({ page }) => {
  await openWith(page, {});
  await page.getByRole('tab', { name: 'Settings', exact: true }).click();
  await page.getByRole('textbox', { name: 'Tester code', exact: true }).fill('LEO-0000-0000');
  await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  await expect(page.getByText('That code is not valid.')).toBeVisible();
});
