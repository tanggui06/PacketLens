import { expect, test } from '@playwright/test';

test('HTTP/3 vertical slice: QUIC Initial, 1-RTT, and opaque payloads', async ({ page }) => {
  await page.goto('/protocol/http3');

  await expect(page.getByTestId('protocol-title')).toHaveText('HTTP/3');
  await expect(page.getByTestId('step-button')).toHaveCount(6);
  await expect(page.getByTestId('packet-row')).toHaveCount(0);

  await page.getByTestId('timeline-play').click();
  await expect(page.getByTestId('timeline-time')).toContainText('6.00 s / 6.00 s', {
    timeout: 12000,
  });
  await expect(page.getByTestId('packet-row')).toHaveCount(7);
  await expect(page.getByText('已完成')).toBeVisible();

  await page.getByTestId('step-button').nth(4).click();
  await expect(page.getByTestId('timeline-time')).toContainText('4.00 s / 6.00 s');
  await expect(page.getByTestId('packet-row')).toHaveCount(5);
  await expect(page.getByTestId('packet-row').nth(4)).toContainText('QPACK');

  await page.getByTestId('packet-row').nth(4).click();
  await expect(page.getByRole('tab', { name: 'QUIC Packet' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await page.getByRole('tab', { name: 'Encrypted 1-RTT payload' }).click();
  await expect(page.locator('[data-testid="inspector"] li')).toHaveCount(0);

  await page.getByTestId('inspector').getByRole('button', { name: '关闭' }).click();
  await page.getByTestId('step-button').nth(0).click();
  await expect(page.getByTestId('timeline-time')).toContainText('0 ms / 6.00 s');
});
