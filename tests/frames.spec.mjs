import { expect, test } from '@playwright/test';

test('휠과 포인터를 움직일 때 원본 캔버스에서 카메라와 꽃이 반응해야 한다', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, '__GE', {
      configurable: true,
      set(engine) {
        const Valley = engine.et();
        class ObservedValley extends Valley {
          constructor(...args) {
            super(...args);
            window.testValley = this;
          }
        }
        Object.defineProperty(window, '__GE', { value: { ...engine, et: () => ObservedValley } });
      },
    });
  });
  await page.goto('/');
  await expect(page.locator('#ui.on')).toBeVisible();
  const canvas = page.locator('#valley canvas');
  await expect(canvas).toHaveCount(1);
  await expect(canvas).toHaveAttribute('data-engine', 'three.js r154');
  expect(await page.evaluate(() => {
    const valley = window.testValley;
    const { gl, camera, clock } = valley.valleyScene.scene.__r3f.root.getState();
    return gl === valley.renderer && camera === valley.valleyScene.camera && clock.elapsedTime > 0;
  })).toBe(true);

  await page.locator('#go').hover();
  await expect.poll(() => page.evaluate(() => window.testValley.valleyScene.uniforms.uDispersalProgress.value))
    .toBeGreaterThan(0.8);
  await page.mouse.move(120, 210);
  await expect.poll(() => page.evaluate(() => window.testValley.valleyScene.uniforms.uDispersalProgress.value))
    .toBeLessThan(0.2);
  const progress = await page.evaluate(() => window.testValley.valleyScene.cameraAnimationProgress);
  for (let notch = 0; notch < 16; notch++) await page.mouse.wheel(0, -120);
  // Reverse input must overcome forward drift, including at the loop boundary.
  await expect.poll(() => page.evaluate((start) => {
    const current = window.testValley.valleyScene.cameraAnimationProgress;
    return (current - start + 1.5) % 1 - 0.5;
  }, progress)).toBeLessThan(-0.002);
});
