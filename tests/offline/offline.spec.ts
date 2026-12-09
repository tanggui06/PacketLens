import { expect, test } from '@playwright/test';

const PROTOCOLS = [
  ['dns', 'DNS'],
  ['tcp', 'TCP'],
  ['tls', 'TLS'],
  ['http1', 'HTTP/1.1'],
  ['http2', 'HTTP/2'],
  ['http3', 'HTTP/3'],
] as const;

test('offline reload serves all protocols and completes the DNS loop', async ({
  page,
  context,
}) => {
  await page.goto('/protocol/dns');
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', /manifest/);

  await page.waitForFunction(async () => {
    if (!('serviceWorker' in navigator)) return false;
    const registration = await navigator.serviceWorker.ready;
    return Boolean(registration.active);
  });

  if (!(await page.evaluate(() => Boolean(navigator.serviceWorker.controller)))) {
    await page.reload();
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  }

  await context.setOffline(true);
  await page.reload();

  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');
  await expect(page.getByTestId('offline-badge')).toBeVisible();

  await page.getByTestId('timeline-play').click();
  await expect(page.getByTestId('timeline-time')).toContainText('5.00 s / 5.00 s', {
    timeout: 12000,
  });
  await expect(page.getByTestId('packet-row')).toHaveCount(8);

  for (const [id, title] of PROTOCOLS) {
    await page.goto(`/protocol/${id}`);
    await expect(page.getByTestId('protocol-title')).toHaveText(title);
  }

  await page.goto('/protocol/dns');
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');
  await page.keyboard.press('Control+K');
  await expect(page.getByTestId('command-palette')).toBeVisible();
  await page.getByTestId('command-input').fill('tls');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/protocol\/tls$/);
  await expect(page.getByTestId('protocol-title')).toHaveText('TLS');
});
