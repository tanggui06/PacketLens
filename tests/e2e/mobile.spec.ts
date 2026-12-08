import { expect, test } from '@playwright/test';

test('mobile catalog drawer and full-screen packet inspector', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/protocol/dns');

  const catalog = page.getByTestId('catalog');
  const trigger = page.getByTestId('catalog-trigger');
  const drawer = page.getByTestId('catalog-drawer');

  await expect(catalog).toBeHidden();
  await expect(trigger).toBeVisible();

  await trigger.click();
  await expect(drawer).toBeVisible();
  await expect(drawer).toHaveAttribute('aria-modal', 'true');
  await expect(page.getByTestId('catalog-close')).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');

  await page.getByTestId('drawer-backdrop').click({ position: { x: 380, y: 320 } });
  await expect(drawer).toBeHidden();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('');

  await trigger.click();
  await page.getByTestId('step-button').nth(2).click();
  await expect(drawer).toBeHidden();
  await expect(page.getByTestId('step-detail')).toBeVisible();
  await expect(trigger).toBeFocused();

  const row = page.getByTestId('packet-row').last();
  await row.click();

  const panel = page.getByTestId('inspector-panel');
  await expect(panel).toBeVisible();
  await expect(page.getByTestId('inspector')).toHaveAttribute('aria-modal', 'true');

  const panelBox = await panel.boundingBox();
  expect(panelBox).not.toBeNull();
  expect(panelBox!.width).toBeGreaterThanOrEqual(389);
  expect(panelBox!.height).toBeGreaterThanOrEqual(843);
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');

  await page.keyboard.press('Escape');
  await expect(page.getByTestId('inspector')).toHaveCount(0);
  await expect(row).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
});
