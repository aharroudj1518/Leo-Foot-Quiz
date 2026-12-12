import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
const saved = (page: Page) => page.evaluate(() => localStorage.getItem('leoqo.profile.v1'));
async function passAdultStep(page: Page) {
  const instruction = await page.getByText(/Enter these digits in reverse order:/).textContent();
  await page
    .getByRole('textbox', { name: 'Digits in reverse order' })
    .fill(instruction!.match(/\d{3}/)![0].split('').reverse().join(''));
  await page.getByRole('checkbox').click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
}
test('exported progress comes back after a reset, and a wrong file changes nothing', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Play today’s five', exact: true }).click();
  for (let i = 1; i <= 5; i++) {
    await page.getByRole('button', { name: 'Skip question', exact: true }).click();
    await page
      .getByRole('button', { name: i === 5 ? 'See my result' : 'Next question', exact: true })
      .click();
  }
  await page.getByRole('button', { name: 'Back to the clubhouse', exact: true }).click();
  await page.getByRole('tab', { name: 'Settings', exact: true }).click();
  await page.getByRole('button', { name: 'Export my progress', exact: true }).click();
  const download = page.waitForEvent('download');
  await passAdultStep(page);
  const exported = await readFile(await (await download).path(), 'utf8');

  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole('tab', { name: 'Settings', exact: true }).click();
  await page.getByRole('button', { name: 'Import my progress', exact: true }).click();
  await passAdultStep(page);
  const before = await saved(page);
  const box = page.getByRole('textbox', { name: 'Progress file text' });
  const replace = page.getByRole('button', { name: 'Replace my progress', exact: true });
  await box.fill('[{"questionId":"x","reason":"y","at":"z"}]');
  await expect(
    page.getByText('This is not a Leoqo progress file. Nothing was changed.', { exact: true }),
  ).toBeVisible();
  await expect(replace).toBeDisabled();
  expect(await saved(page)).toBe(before);

  await box.fill(exported);
  await expect(
    page.getByText('Rounds played in the file: 1. On this device: 0.', { exact: true }),
  ).toBeVisible();
  await replace.click();
  await expect(page.getByText('Progress imported.', { exact: true })).toBeVisible();
  const restored = JSON.parse((await saved(page))!);
  expect(restored.totals.rounds).toBe(1);
  expect(restored.dailyCompleted).toHaveLength(1);
  await page.reload();
  await expect(page.getByRole('button', { name: 'See today’s result', exact: true })).toBeVisible();
});
