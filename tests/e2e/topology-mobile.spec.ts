import { expect, test } from '@playwright/test';

test('uses a compact, readable topology at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/protocol/dns');
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');

  const svg = page.getByTestId('topology-svg');
  await expect(svg).toHaveAttribute('data-layout', 'compact');
  await expect(svg).toHaveAttribute('viewBox', '0 0 360 654');

  const box = await svg.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeLessThanOrEqual(520);

  const scale = box!.width / 360;
  const fontSize = await svg
    .locator('text')
    .first()
    .evaluate((element) => {
      return Number.parseFloat(window.getComputedStyle(element).fontSize);
    });
  expect(fontSize * scale).toBeGreaterThanOrEqual(10);

  const leaves = ['resolver', 'root', 'tld', 'authoritative'];
  const positions = await page.evaluate((ids) => {
    return ids.map((id) => {
      const node = document.querySelector(`[data-node-id="${id}"]`);
      return node?.getAttribute('transform') ?? '';
    });
  }, leaves);
  expect(new Set(positions).size).toBe(4);
  expect(positions.filter((position) => position.includes('110 ')).length).toBe(2);
  expect(positions.filter((position) => position.includes('250 ')).length).toBe(2);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('keeps the desktop topology at 1280px', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/protocol/dns');
  await expect(page.getByTestId('topology-svg')).toHaveAttribute('data-layout', 'desktop');
  await expect(page.getByTestId('topology-svg')).toHaveAttribute('viewBox', '0 0 660 400');
});

test('uses the compact topology on the 768px workspace', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto('/protocol/tcp');
  await expect(page.getByTestId('protocol-title')).toHaveText('TCP');

  const svg = page.getByTestId('topology-svg');
  await expect(svg).toHaveAttribute('data-layout', 'compact');
  await expect(svg).toHaveAttribute('viewBox', '0 0 360 528');

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
