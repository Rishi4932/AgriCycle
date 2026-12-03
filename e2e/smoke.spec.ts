import { expect, test } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';

const routes = ['/', '/story', '/metrics', '/explore', '/advisor', '/impact', '/architecture', '/scale', '/case-study', '/missing-route'];

test('all product routes render and the browser console stays clean', async ({ page }) => {
  const errors: string[] = [];
  let currentRoute = '';
  page.on('console', message => { if (message.type() === 'error') errors.push(`${currentRoute}: ${message.text()}`); });
  await page.route('https://*.tile.openstreetmap.org/**', route => route.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l9sAAAAASUVORK5CYII=', 'base64') }));
  for (const route of routes) {
    currentRoute = route;
    await page.goto(route);
    await expect(page.locator('main').first()).toBeVisible();
    await expect(page.locator('h1').first()).toBeVisible({ timeout: 15_000 });
  }
  await page.goto('/story');
  await page.locator('.story-chapter').nth(1).scrollIntoViewIfNeeded();
  await expect(page.getByRole('navigation', { name: 'Project roadmap' }).getByRole('link', { name: 'Tell the story' })).toHaveAttribute('aria-current', 'step');
  expect(errors).toEqual([]);
});

test('language, theme and command palette controls work', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch language' }).click();
  await expect(page.getByRole('heading', { name: /फसल के अवशेष/ })).toBeVisible();
  await page.getByRole('button', { name: 'Use light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog', { name: 'AgriCycle खोजें' })).toBeVisible();
});

test('the home residue CTA opens a working advisor', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('link', { name: 'Start with your residue' }).click();
  await expect(page.getByRole('heading', { name: 'Find a better route for your residue' })).toBeVisible();
  await expect(page.getByLabel('Residue').locator('option')).toHaveCount(4);
  await page.getByRole('button', { name: 'Analyze residue' }).click();
  await expect(page.getByRole('heading', { name: /practical pathway/i }).first()).toBeVisible({ timeout: 15_000 });
  expect(errors).toEqual([]);
});

for (const crop of [
  { name: 'Rice', heading: /practical pathway/i },
  { name: 'Wheat', heading: /practical pathway/i },
  { name: 'Maize', heading: /practical pathway/i },
]) {
  test(`advisor returns ranked choices for ${crop.name}`, async ({ page }) => {
    await page.goto('/advisor');
    await page.getByLabel('Crop').fill(crop.name);
    await page.getByRole('button', { name: 'Analyze residue' }).click();
    await expect(page.getByRole('heading', { name: crop.heading }).first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole('button', { name: /why this rank/i }).first()).toBeVisible();
  });
}

test('advisor falls back to the worker when the API is unavailable', async ({ page }) => {
  await page.route('**/api/recommend', route => route.abort('failed'));
  await page.goto('/advisor');
  await page.getByRole('button', { name: 'Analyze residue' }).click();
  await expect(page.getByText('Offline mode').first()).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('heading', { name: /practical pathway/i }).first()).toBeVisible({ timeout: 15_000 });
});

test('capture portfolio screenshots and check mobile width', async ({ page }) => {
  await mkdir('docs/screenshots', { recursive: true });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.living-loop canvas')).toBeVisible({ timeout: 15_000 });
  await page.evaluate(() => { document.getAnimations().forEach(animation => animation.finish()); return new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))); });
  await page.screenshot({ path: 'docs/screenshots/home-desktop.png' });
  await page.goto('/advisor');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/advisor-desktop.png' });
  await page.goto('/impact');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/impact-desktop.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.living-loop canvas')).toBeVisible({ timeout: 15_000 });
  await page.evaluate(() => { document.getAnimations().forEach(animation => animation.finish()); return new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))); });
  const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(pageWidth).toBeLessThanOrEqual(390);
  await page.screenshot({ path: 'docs/screenshots/home-mobile.png' });
});

test('the home story CTA opens the data story', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'See the story' }).click();
  await expect(page).toHaveURL(/\/story$/);
  await expect(page.getByRole('heading', { name: 'A field of leftovers is also a field of choices.' })).toBeVisible();
  await expect(page.locator('.story-chapter')).toHaveCount(5);
});

test('journey and advisor steps use labels without numeric badges', async ({ page }) => {
  await page.goto('/');
  const journeyLabels = await page.getByRole('navigation', { name: 'Project roadmap' }).getByRole('link').allTextContents();
  expect(journeyLabels.every(label => !/^\s*\d/.test(label))).toBe(true);
  await page.goto('/advisor');
  const stepMarkers = await page.locator('.wizard-step > span').allTextContents();
  expect(stepMarkers.every(marker => !/^\s*\d/.test(marker))).toBe(true);
  await expect(page.getByText('Farmer input', { exact: true })).toBeVisible();
});

test('action plan export downloads a readable PDF', async ({ page }) => {
  await page.goto('/advisor');
  await page.getByRole('button', { name: 'Analyze residue' }).click();
  await expect(page.getByRole('heading', { name: /practical pathway/i }).first()).toBeVisible();
  await page.getByRole('button', { name: /use this pathway/i }).first().click();
  const downloadReady = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export action plan' }).click();
  const download = await downloadReady;
  const filePath = await download.path();
  expect(filePath).toBeTruthy();
  const pdfBytes = await readFile(filePath!);
  const pdfContents = pdfBytes.toString('latin1');
  const signature = pdfBytes.subarray(0, 5).toString('ascii');
  expect(signature).toBe('%PDF-');
  expect(pdfBytes.byteLength).toBeGreaterThan(2500);
  expect(pdfContents).toContain('Biochar');
  expect(pdfContents.match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
});

test('advisor compares a shortlist side by side', async ({ page }) => {
  await page.goto('/advisor');
  await page.getByRole('button', { name: 'Analyze residue' }).click();
  await expect(page.getByRole('heading', { name: /practical pathway/i }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Compare pathway' }).first().click();
  await page.getByRole('button', { name: 'Compare pathway' }).first().click();
  await expect(page.getByRole('heading', { name: 'Side-by-side pathway fit' })).toBeVisible();
  await expect(page.locator('.comparison-section thead th')).toHaveCount(3);
  await page.getByRole('button', { name: /remove .* from comparison/i }).first().click();
  await expect(page.getByRole('heading', { name: 'Side-by-side pathway fit' })).toHaveCount(0);
});

test('reselecting Integrate AI does not leave the recovery screen', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/advisor');
  for (let attempt = 0; attempt < 2; attempt += 1) {
    await page.getByRole('navigation', { name: 'Project roadmap' }).getByRole('link', { name: 'Integrate AI' }).click();
    await expect(page.getByRole('heading', { name: 'Find a better route for your residue' })).toBeVisible();
    await expect(page.getByText('That view could not load.')).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});