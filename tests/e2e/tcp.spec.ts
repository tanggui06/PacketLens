import { expect, test } from '@playwright/test';

test('TCP vertical slice: handshake, loss/SACK, retransmission, and close', async ({ page }) => {
  await page.goto('/protocol/tcp');

  await expect(page.getByTestId('protocol-title')).toHaveText('TCP');
  await expect(page.getByTestId('step-button')).toHaveCount(6);
  await expect(page.getByTestId('packet-row')).toHaveCount(0);

  await page.getByTestId('timeline-play').click();
  await expect(page.getByTestId('timeline-time')).toContainText('9.00 s / 9.00 s', {
    timeout: 12000,
  });
  await expect(page.getByTestId('packet-row')).toHaveCount(14);
  await expect(page.getByText('已完成')).toBeVisible();
  await expect(page.getByTestId('packet-row').nth(5)).toContainText('丢失');
  await expect(page.getByTestId('packet-row').nth(8)).toContainText('重传');

  await page.getByTestId('step-button').nth(3).click();
  await expect(page.getByTestId('timeline-time')).toContainText('5.00 s / 9.00 s');
  await expect(page.getByTestId('packet-row')).toHaveCount(7);

  await page.getByTestId('packet-row').last().click();
  await expect(page.getByTestId('inspector')).toBeVisible();
  await expect(page.getByRole('tab', { name: 'TCP' })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', { name: 'TCP' }).click();
  await page.getByText('序列号').click();
  await expect(page.getByTestId('field-detail')).toBeVisible();
  await expect(page.getByTestId('field-detail')).toContainText('bitOffset');

  await page.reload();
  await expect(page.getByTestId('timeline-time')).toContainText('5.00 s / 9.00 s');
  await expect(page.getByTestId('step-button').nth(3)).toHaveAttribute('aria-current', 'step');
});
