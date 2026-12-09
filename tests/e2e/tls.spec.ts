import { expect, test } from '@playwright/test';

test('TLS 1.3 vertical slice: hello, encrypted handshake, and opaque records', async ({ page }) => {
  await page.goto('/protocol/tls');

  await expect(page.getByTestId('protocol-title')).toHaveText('TLS');
  await expect(page.getByTestId('step-button')).toHaveCount(6);
  await expect(page.getByTestId('packet-row')).toHaveCount(0);

  await page.getByTestId('timeline-play').click();
  await expect(page.getByTestId('timeline-time')).toContainText('6.00 s / 6.00 s', {
    timeout: 12000,
  });
  await expect(page.getByTestId('packet-row')).toHaveCount(6);
  await expect(page.getByText('已完成')).toBeVisible();

  await page.getByTestId('step-button').nth(3).click();
  await expect(page.getByTestId('timeline-time')).toContainText('3.00 s / 6.00 s');
  await expect(page.getByTestId('packet-row')).toHaveCount(3);

  await page.getByTestId('packet-row').first().click();
  await expect(page.getByRole('tab', { name: 'Handshake' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await page.getByText('服务器名称').click();
  await expect(page.getByTestId('field-detail')).toBeVisible();
  await expect(page.getByTestId('field-detail')).toContainText('bitOffset');

  await page.getByTestId('inspector').getByRole('button', { name: '关闭' }).click();
  await page.getByTestId('step-button').nth(3).click();
  await page.getByTestId('packet-row').nth(2).click();
  await expect(page.getByRole('tab', { name: 'TLS Record' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await page.getByRole('tab', { name: 'Encrypted handshake' }).click();
  await expect(page.locator('[data-testid="inspector"] li')).toHaveCount(0);
});
