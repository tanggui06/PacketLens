import { expect, test, type Page } from '@playwright/test';

async function seek(page: Page, timeMs: number) {
  await page.getByRole('slider').evaluate((element, value) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    setter?.call(element, String(value));
    element.dispatchEvent(new Event('input', { bubbles: true }));
  }, timeMs);
}

async function linkDashes(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('line[data-edge-id]')].map((line) => ({
      edgeId: line.getAttribute('data-edge-id'),
      dash: getComputedStyle(line).strokeDasharray,
    })),
  );
}

async function ballGeometry(page: Page) {
  return page.evaluate(() => {
    const ball = document.querySelector('[data-testid="in-flight-ball"]');
    const line = document.querySelector('line[data-active="true"][data-edge-id]');
    if (!ball || !line) return null;

    const match = ball.getAttribute('transform')?.match(/translate\(([-\d.]+) ([-\d.]+)\)/);
    if (!match) return null;

    const point = { x: Number(match[1]), y: Number(match[2]) };
    const start = {
      x: Number(line.getAttribute('x1')),
      y: Number(line.getAttribute('y1')),
    };
    const end = {
      x: Number(line.getAttribute('x2')),
      y: Number(line.getAttribute('y2')),
    };
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const lengthSquared = dx * dx + dy * dy;
    const t = Math.max(
      0,
      Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared),
    );
    const distance = Math.hypot(point.x - (start.x + dx * t), point.y - (start.y + dy * t));

    return {
      edgeId: line.getAttribute('data-edge-id'),
      distance,
      activeLines: document.querySelectorAll('line[data-active="true"][data-edge-id]').length,
      transform: ball.getAttribute('transform'),
    };
  });
}

test('keeps idle links dashed and only the passing segment solid', async ({ page }) => {
  await page.goto('/protocol/dns');
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');
  await page.getByTestId('step-button').nth(0).click();
  await expect(page.getByTestId('step-detail')).toBeVisible();

  const idle = await linkDashes(page);
  expect(idle.length).toBeGreaterThan(0);
  expect(idle.filter((line) => line.dash === 'none')).toEqual([]);

  await seek(page, 100);
  const solid = (await linkDashes(page))
    .filter((line) => line.dash === 'none')
    .map((line) => line.edgeId);
  expect(solid).toEqual(['link-client-router:forward']);
});

test('the ball follows the rendered forward directional line', async ({ page }) => {
  await page.goto('/protocol/dns');
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');
  await seek(page, 100);

  const geometry = await ballGeometry(page);
  expect(geometry).not.toBeNull();
  expect(geometry!.edgeId).toBe('link-client-router:forward');
  expect(geometry!.distance).toBeLessThan(0.75);
  expect(geometry!.activeLines).toBe(1);
});

test('keeps the traversed path faint and only the current direction bright', async ({ page }) => {
  await page.goto('/protocol/dns');
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');
  await seek(page, 300);

  const edges = await page.evaluate(() => {
    const active = [...document.querySelectorAll('line[data-active="true"][data-edge-id]')].map(
      (line) => line.getAttribute('data-edge-id'),
    );
    const traversed = [
      ...document.querySelectorAll('line[data-traversed="true"][data-edge-id]'),
    ].map((line) => line.getAttribute('data-edge-id'));
    return { active, traversed };
  });

  expect(edges.active).toEqual(['link-router-internet:forward']);
  expect(edges.traversed).toContain('link-client-router:forward');
  expect(edges.active.some((edge) => edge?.endsWith(':backward'))).toBe(false);
});

test('a response uses the opposite directional line', async ({ page }) => {
  await page.goto('/protocol/dns');
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');
  await seek(page, 4300);

  const geometry = await ballGeometry(page);
  expect(geometry).not.toBeNull();
  expect(geometry!.edgeId).toBe('link-internet-resolver:backward');
  expect(geometry!.distance).toBeLessThan(0.75);
  expect(geometry!.activeLines).toBe(1);
});

test('single step animates travel, arrival bounce, and restores the line', async ({ page }) => {
  await page.goto('/protocol/dns');
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');

  await page.getByTestId('timeline-single-step').click();
  await expect(page.getByTestId('in-flight-ball')).toBeVisible();
  const first = (await ballGeometry(page))!.transform;
  await page.waitForTimeout(150);
  const second = (await ballGeometry(page))!.transform;
  expect(second).not.toBe(first);

  await expect(page.getByTestId('timeline-time')).toContainText('600 ms / 5.00 s', {
    timeout: 12000,
  });
  await expect(page.locator('[data-node-id="resolver"] [data-bounce="resolver"]')).toHaveCount(1);
  await expect(page.locator('line[data-active="true"][data-edge-id]')).toHaveCount(0);

  await expect(page.getByTestId('timeline-play')).toHaveText('播放', { timeout: 3000 });
});

test('pause freezes the ball and resume continues it', async ({ page }) => {
  await page.goto('/protocol/dns');
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');

  await page.getByTestId('timeline-play').click();
  await page.waitForTimeout(250);
  await page.getByTestId('timeline-play').click();
  const paused = (await ballGeometry(page))!.transform;

  await page.waitForTimeout(200);
  expect((await ballGeometry(page))!.transform).toBe(paused);
  await expect(page.getByTestId('timeline-play')).toHaveText('播放');

  await page.getByTestId('timeline-play').click();
  await page.waitForTimeout(200);
  expect((await ballGeometry(page))!.transform).not.toBe(paused);
});

test('reset and protocol switches leave no transfer residue', async ({ page }) => {
  await page.goto('/protocol/dns');
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');
  await page.getByTestId('timeline-single-step').click();
  await page.waitForTimeout(150);

  await page.getByTestId('timeline-reset').click();
  await expect(page.getByTestId('in-flight-ball')).toHaveCount(0);
  await expect(page.locator('[data-bounce]')).toHaveCount(0);

  await page.goto('/protocol/tls');
  await expect(page.getByTestId('protocol-title')).toHaveText('TLS');
  await expect(page.getByTestId('in-flight-ball')).toHaveCount(0);
  await expect(page.locator('[data-bounce]')).toHaveCount(0);
});
