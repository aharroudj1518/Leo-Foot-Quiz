import { test, expect } from '@playwright/test';
import bank from '../src/content/questions.json';
const portraitCount = bank.filter((q) => q.category === 'portraits' && !q.retired).length;

test('player images load, text alternatives work, and the complete visual round persists', async ({
  page,
}) => {
  test.setTimeout(60000); // Ten full names require substantially more taps than the original five.
  await page.goto('/');
  await page
    .getByRole('button', {
      name: `Guess the player, ${portraitCount} photo questions`,
      exact: true,
    })
    .click();
  await expect(page.getByTestId('visual-question')).toBeVisible();
  const photo = page.getByTestId('visual-question').locator('img').first();
  await expect(photo).toHaveJSProperty('complete', true);
  expect(await photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(100);
  const bounds = await page.getByTestId('visual-question').evaluate((el) => {
    const frame = el.getBoundingClientRect(),
      rendered = el.querySelector('img')!.getBoundingClientRect();
    return {
      overflowWidth: rendered.width - frame.width,
      overflowHeight: rendered.height - frame.height,
    };
  }); // Measure in one animation frame, since the reveal scales the parent.
  expect(bounds.overflowWidth).toBeLessThanOrEqual(1);
  expect(bounds.overflowHeight).toBeLessThanOrEqual(1);
  await page.getByRole('button', { name: 'Use text clue', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Show visual clue', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Show visual clue', exact: true }).click();
  for (let i = 0; i < 10; i++) {
    const id = await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('leoqo.profile.v1')!).session;
      return s.questionIds[s.index];
    });
    const question = bank.find((q) => q.id === id)!;
    const name = question.answer
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z]/g, '');
    for (const letter of name) {
      await page
        .getByRole('button', { name: new RegExp('^Letter ' + letter + ', tile ') })
        .and(page.locator(':enabled'))
        .first()
        .click();
    }
    await page.getByRole('button', { name: 'Shuffle letters', exact: true }).click();
    await page.getByRole('button', { name: 'Check name', exact: true }).click();
    await expect(page.getByText('NAILED IT', { exact: true })).toBeVisible();
    await page
      .getByRole('button', { name: i === 9 ? 'See my result' : 'Next question', exact: true })
      .click();
  }
  await expect(page.getByText('PERFECT SCORE!', { exact: true })).toBeVisible();
  await expect(page.getByLabel('10 of 10 correct', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Leoqo home', exact: true }).click();
  await expect(
    page.getByRole('button', { name: `Player album, 10 of ${portraitCount} solved`, exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('button', { name: `Player album, 10 of ${portraitCount} solved`, exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem('leoqo.profile.v1')!)
        .history.at(-1)
        .answers.every((a: any) => a.correct),
    ),
  ).toBe(true);
});

test('badge and stadium rounds open and survive a reload', async ({ page }, testInfo) => {
  for (const label of ['Guess the badge, 24 club puzzles', 'Stadium tour, 9 visual questions']) {
    await page.goto('/');
    await page.getByRole('button', { name: label, exact: true }).click();
    await expect(page.getByTestId('visual-question')).toBeVisible();
    if (label.startsWith('Guess the badge')) {
      const crest = page.getByTestId('visual-question').locator('img').first();
      await expect(crest).toHaveJSProperty('complete', true);
      expect(await crest.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(40);
      await page.screenshot({ path: `.expo/real-crest-${testInfo.project.name}.png` });
    }
    await page.getByRole('button', { name: 'Skip question', exact: true }).click();
    await page.reload();
    await page.getByRole('button', { name: /Continue your round/ }).click();
    await expect(page.getByText('ONE TO REMEMBER', { exact: true })).toBeVisible();
  }
});

test('visual home and answer grid fit a small phone with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/');
  const preview = page.getByTestId('player-preview');
  await expect(preview).toBeInViewport({ ratio: 1 });
  await expect(preview.locator('img')).toHaveCount(2);
  await expect
    .poll(() =>
      preview
        .locator('img')
        .evaluateAll((images) =>
          images.every((img) => (img as HTMLImageElement).naturalWidth > 100),
        ),
    )
    .toBe(true);
  await expect(page.getByText(portraitCount + ' photos', { exact: true })).toBeInViewport({
    ratio: 1,
  });
  await expect(
    page.getByRole('button', { name: 'Guess the badge, 24 club puzzles', exact: true }),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page
    .getByRole('button', {
      name: `Guess the player, ${portraitCount} photo questions`,
      exact: true,
    })
    .click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('portrait cards and Daily Five art stay inside the intended framing at each breakpoint', async ({
  page,
}) => {
  await page.goto('/');
  for (const width of [320, 390, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 950 });
    const photos = page.getByTestId('player-preview').locator('img');
    await expect(photos).toHaveCount(2);
    for (const image of await photos.all()) {
      const box = await image.boundingBox();
      expect(box!.width).toBeGreaterThan(30);
      expect(box!.width).toBeLessThan(box!.height);
    }
    const banner = page.getByTestId('daily-play');
    const frame = await banner.boundingBox();
    const image = await banner.locator('img').first().boundingBox();
    expect(image!.width).toBeGreaterThanOrEqual(frame!.width - 1);
    expect(image!.width).toBeLessThan(frame!.width * 1.23);
    expect(Math.abs(image!.height - frame!.height)).toBeLessThan(2);
    expect(Math.abs(image!.x + image!.width - frame!.x - frame!.width)).toBeLessThan(2);
  }
});
