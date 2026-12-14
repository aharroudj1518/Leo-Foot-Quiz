import { test, expect } from '@playwright/test';

// Chromebooks and iPhones install the web build, so the manifest and icons must ship with it.
test('the web build is installable', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/manifest.json');
  const manifest = await (await request.get('/manifest.json')).json();
  expect(manifest.display).toBe('standalone');
  const icons = [
    ...manifest.icons.map((icon: { src: string }) => icon.src),
    (await page.locator('link[rel="apple-touch-icon"]').getAttribute('href'))!,
  ];
  expect(icons).toHaveLength(3);
  for (const src of icons) {
    expect((await request.get(src)).headers()['content-type']).toBe('image/png');
  }
});
