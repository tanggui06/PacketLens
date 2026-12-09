import { expect, test, type Locator, type Page } from '@playwright/test';

const VIEWPORTS = [
  { width: 1920, height: 1080 },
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

async function hasPageVerticalOverflow(page: Page) {
  return page.evaluate(
    () => document.documentElement.scrollHeight > document.documentElement.clientHeight + 1,
  );
}

async function visiblePacketRows(page: Page) {
  const scroll = await box(page.getByTestId('packet-table-scroll'));
  const rows = page.getByTestId('packet-row');
  let visible = 0;

  for (let index = 0; index < (await rows.count()); index += 1) {
    const row = await rows.nth(index).boundingBox();
    if (row && row.y >= scroll.y - 1 && row.y + row.height <= scroll.y + scroll.height + 1) {
      visible += 1;
    }
  }

  return visible;
}

for (const viewport of VIEWPORTS) {
  test(`workbench layout at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/protocol/dns');

    if (viewport.width < 768) {
      await expect(page.getByTestId('catalog')).toBeHidden();
      await expect(page.getByTestId('catalog-trigger')).toBeVisible();
    } else {
      await expect(page.getByTestId('catalog')).toBeVisible();
    }
    await expect(page.getByTestId('canvas-panel')).toBeVisible();
    await expect(page.getByTestId('context-rail')).toBeVisible();
    await expect(page.getByTestId('packet-flow')).toBeVisible();
    expect(await hasPageOverflow(page)).toBe(false);

    const catalog = viewport.width >= 768 ? await box(page.getByTestId('catalog')) : null;
    const canvas = await box(page.getByTestId('canvas-panel'));
    const rail = await box(page.getByTestId('context-rail'));
    const packets = await box(page.getByTestId('packet-flow'));

    if (viewport.width >= 1280) {
      expect(catalog!.width).toBeGreaterThanOrEqual(280);
      expect(catalog!.width).toBeLessThanOrEqual(320);
      expect(rail.width).toBeGreaterThanOrEqual(320);
      expect(rail.width).toBeLessThanOrEqual(360);
      expect(Math.abs(rail.height - canvas.height)).toBeLessThanOrEqual(2);
      expect(packets.height).toBeGreaterThanOrEqual(300);
      expect(packets.height).toBeLessThanOrEqual(400);
      expect(Math.abs(packets.x - canvas.x)).toBeLessThanOrEqual(2);
      expect(Math.abs(packets.x + packets.width - (rail.x + rail.width))).toBeLessThanOrEqual(2);
      expect(await hasPageVerticalOverflow(page)).toBe(false);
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
    await page.evaluate(() => window.scrollTo(0, 0));
    const pageScrollY = await page.evaluate(() => window.scrollY);
    await expect(page.getByTestId('timeline-time')).toContainText('5.00 s / 5.00 s', {
      timeout: 12000,
    });
    await expect(page.getByTestId('packet-row')).toHaveCount(8, { timeout: 12000 });
    expect(await page.evaluate(() => window.scrollY)).toBe(pageScrollY);

    const currentRow = page.locator('[data-testid="packet-row"][data-state="current"]');
    await expect(currentRow).toHaveCount(1);
    const currentRowBox = await box(currentRow);
    const tableScrollBox = await box(page.getByTestId('packet-table-scroll'));
    expect(currentRowBox.y + currentRowBox.height).toBeLessThanOrEqual(
      tableScrollBox.y + tableScrollBox.height + 1,
    );

    if (viewport.width >= 1920) {
      expect(await visiblePacketRows(page)).toBeGreaterThanOrEqual(7);
    } else if (viewport.width >= 1280) {
      expect(await visiblePacketRows(page)).toBeGreaterThanOrEqual(5);
    }

    await page.getByTestId('view-sequence').click();
    await expect(page.getByTestId('sequence-view')).toBeVisible();
    expect(await hasPageOverflow(page)).toBe(false);
    if (viewport.width >= 1280) {
      expect(await hasPageVerticalOverflow(page)).toBe(false);
    }

    if (viewport.width < 768) {
      await page.getByTestId('catalog-trigger').click();
    }
    await page.getByTestId('step-button').nth(2).click();
    await page.getByTestId('packet-row').last().click();
    await expect(page.getByTestId('canvas-panel').getByTestId('inspector')).toBeVisible();
    await expect(page.getByTestId('context-rail').getByTestId('inspector')).toHaveCount(0);
    expect(await hasPageOverflow(page)).toBe(false);
    if (viewport.width >= 1280) {
      expect(await hasPageVerticalOverflow(page)).toBe(false);
    }
  });
}
