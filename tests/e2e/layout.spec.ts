import { expect, test, type Locator, type Page } from '@playwright/test';

const VIEWPORTS = [
  { width: 1280, height: 800 },
  { width: 768, height: 900 },
  { width: 390, height: 844 },
  { width: 360, height: 800 },
];

async function box(locator: Locator) {
  const result = await locator.boundingBox();
  expect(result).not.toBeNull();
  return result!;
}

async function hasPageOverflow(page: Page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
}

for (const viewport of VIEWPORTS) {
  test(`workbench layout at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/protocol/dns');

    await expect(page.getByTestId('catalog')).toBeVisible();
    await expect(page.getByTestId('canvas-panel')).toBeVisible();
    await expect(page.getByTestId('context-rail')).toBeVisible();
    await expect(page.getByTestId('packet-flow')).toBeVisible();
    expect(await hasPageOverflow(page)).toBe(false);

    const catalog = await box(page.getByTestId('catalog'));
    const canvas = await box(page.getByTestId('canvas-panel'));
    const rail = await box(page.getByTestId('context-rail'));
    const packets = await box(page.getByTestId('packet-flow'));

    if (viewport.width >= 1280) {
      expect(catalog.width).toBeGreaterThanOrEqual(280);
      expect(catalog.width).toBeLessThanOrEqual(320);
      expect(rail.width).toBeGreaterThanOrEqual(320);
      expect(rail.width).toBeLessThanOrEqual(360);
      expect(packets.height).toBeGreaterThanOrEqual(220);
      expect(packets.height).toBeLessThanOrEqual(260);
      expect(Math.abs(packets.x - canvas.x)).toBeLessThanOrEqual(2);
      expect(Math.abs(packets.x + packets.width - (rail.x + rail.width))).toBeLessThanOrEqual(2);
    }

    if (viewport.width >= 768 && viewport.width < 1280) {
      expect(rail.x).toBeGreaterThan(canvas.x + canvas.width - 2);
      expect(packets.y).toBeGreaterThan(canvas.y + canvas.height);
    }

    if (viewport.width < 768) {
      expect(rail.y).toBeGreaterThan(canvas.y);
      expect(packets.y).toBeGreaterThan(rail.y);
    }

    await page.getByTestId('timeline-play').click();
    await expect(page.getByTestId('timeline-time')).toContainText('100 ms');
    await expect(page.getByTestId('packet-row')).toHaveCount(8);

    await page.getByTestId('view-sequence').click();
    await expect(page.getByText('时序图')).toBeVisible();
    expect(await hasPageOverflow(page)).toBe(false);

    await page.getByTestId('step-button').nth(2).click();
    await page.getByTestId('packet-row').last().click();
    await expect(page.getByTestId('inspector')).toBeVisible();
    expect(await hasPageOverflow(page)).toBe(false);
  });
}
