import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { width: 320, height: 800 },
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 640, height: 450 },
  { width: 768, height: 900 },
  { width: 1280, height: 800 },
];

for (const viewport of VIEWPORTS) {
  test(`reflows without page overflow at ${viewport.width}x${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/protocol/dns');
    await expect(page.getByTestId('protocol-title')).toHaveText('DNS');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    await expect(page.getByTestId('search-trigger')).toBeVisible();
    await expect(page.getByTestId('shortcuts-trigger')).toBeVisible();
    await expect(page.getByTestId('theme-toggle')).toBeVisible();
  });
}
