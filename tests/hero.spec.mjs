import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const standalone = pathToFileURL(resolve('dist/flower-road.html')).href;

test('계곡에 진입할 때 외부 요청 없이 인트로와 음향 전환이 동작해야 한다', async ({ page, baseURL }) => {
  const external = [];
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== new URL(baseURL).origin) {
      external.push(request.url());
    }
  });
  await page.goto('/');
  await expect(page.locator('#valley canvas')).toBeVisible();
  await expect(page.locator('#loader')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('#ui')).toHaveCSS('opacity', '1');
  await expect(page).toHaveTitle('Flower Road');
  await expect(page.getByRole('heading', { level: 1, name: 'Flower Road', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Flower Road', exact: true })).toHaveText('Flower Road');
  await expect(page.getByRole('link', { name: 'Journal' })).toBeVisible();
  const files = await page.evaluate(() =>
    performance.getEntriesByType('resource').map(entry => new URL(entry.name).pathname)
  );
  expect(files).toEqual(expect.arrayContaining(['/valley/engine.js', '/valley/camera-path07.glb']));

  const sound = page.getByRole('button', { name: 'Ambient sound' });
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => page.evaluate(() => {
    const { audioManager } = window.__GE.Y()();
    return audioManager.audioContext.state === 'running' &&
      audioManager.backgroundAudio.isPlaying && audioManager.currentVolume > 0;
  })).toBe(true);
  const cutoff = () => page.evaluate(() => window.__GE.Y()().audioManager.lowPassFilter.frequency.value);
  await page.getByRole('link', { name: 'See our work' }).hover();
  await expect.poll(cutoff).toBeLessThan(6000);
  await page.mouse.move(80, 250);
  await expect.poll(cutoff).toBeGreaterThan(17000);
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => page.evaluate(() => window.__GE.Y()().audioManager.backgroundAudio.isPlaying)).toBe(false);
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});

test('단일 HTML을 오프라인 휴대폰에서 열 때 전체 화면과 로컬 글꼴이 표시되어야 한다', async ({ browser }) => {
  const context = await browser.newContext({
    offline: true, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const dependencies = [];
    page.on('request', (request) => {
      if (/^(https?|file):/.test(request.url()) && request.url() !== standalone) dependencies.push(request.url());
    });
    await page.goto(standalone);
    await expect(page.locator('#ui')).toHaveCSS('opacity', '1');
    await expect(page.locator('#notice')).toBeEmpty();
    await expect(page.getByRole('link', { name: 'Let’s talk' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Journal' })).toBeHidden();
    await expect(page.locator('.corner')).toHaveCSS('bottom', '30px');
    const canvas = page.locator('#valley canvas');
    expect(await canvas.boundingBox()).toEqual({ x: 0, y: 0, width: 390, height: 844 });
    expect(await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].filter(face => face.status === 'loaded').map(face => face.family).sort();
    })).toEqual(['Antonio', 'Manrope']);
    await page.getByRole('button', { name: 'Ambient sound' }).tap();
    await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'true');
    expect(dependencies).toEqual([]);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('엔진을 불러오지 못할 때 로더가 닫히고 안내를 읽을 수 있어야 한다', async ({ page }) => {
  await page.route('**/valley/engine.js', route => route.abort());
  await page.goto('/');
  await expect(page.locator('#notice')).toContainText('The valley could not open.');
  await expect(page.locator('#ui')).toHaveCSS('opacity', '1');
  await expect(page.locator('#loader')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('#sound')).toBeDisabled();
});
