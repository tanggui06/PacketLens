import { expect, test } from '@playwright/test';

test('HTTP/2 vertical slice: preface, two streams, DATA, and GOAWAY', async ({ page }) => {
  await page.goto('/protocol/http2');

  await expect(page.getByTestId('protocol-title')).toHaveText('HTTP/2');
  await expect(page.getByTestId('step-button')).toHaveCount(6);
  await expect(page.getByTestId('packet-row')).toHaveCount(0);

  await page.getByTestId('timeline-play').click();
  await expect(page.getByTestId('timeline-time')).toContainText('120 ms / 120 ms', {
    timeout: 5000,
  });
  await expect(page.getByTestId('packet-row')).toHaveCount(7);
  await expect(page.getByText('已完成')).toBeVisible();

  await page.getByTestId('step-button').nth(4).click();
  await expect(page.getByTestId('timeline-time')).toContainText('80 ms / 120 ms');
  await expect(page.getByTestId('packet-row')).toHaveCount(5);

  await page.getByTestId('packet-row').nth(4).click();
  await expect(page.getByTestId('inspector').getByText('Hello stream 1')).toBeVisible();
  await page.getByRole('tab', { name: 'HTTP/2 HEADERS' }).click();
  await page.getByTestId('inspector').getByText('流 ID').click();
  await expect(page.getByTestId('field-detail')).toBeVisible();

  await page.getByTestId('inspector').getByRole('button', { name: '关闭' }).click();
  await page.getByTestId('step-button').nth(2).click();
  await page.getByTestId('packet-row').nth(2).click();
  await expect(page.getByRole('tab', { name: 'HTTP/2 HEADERS' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await page.getByRole('tab', { name: 'HPACK block' }).click();
  await expect(page.locator('[data-testid="inspector"] li')).toHaveCount(0);
});
