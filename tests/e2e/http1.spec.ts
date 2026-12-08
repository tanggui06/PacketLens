import { expect, test } from '@playwright/test';

test('HTTP/1.1 vertical slice: request, response, and close', async ({ page }) => {
  await page.goto('/protocol/http1');

  await expect(page.getByTestId('protocol-title')).toHaveText('HTTP/1.1');
  await expect(page.getByTestId('step-button')).toHaveCount(4);
  await expect(page.getByTestId('packet-row')).toHaveCount(0);

  await page.getByTestId('timeline-play').click();
  await expect(page.getByTestId('timeline-time')).toContainText('100 ms / 100 ms', {
    timeout: 5000,
  });
  await expect(page.getByTestId('packet-row')).toHaveCount(7);
  await expect(page.getByText('已完成')).toBeVisible();

  await page.getByTestId('step-button').nth(2).click();
  await expect(page.getByTestId('timeline-time')).toContainText('50 ms / 100 ms');
  await expect(page.getByTestId('packet-row')).toHaveCount(4);

  await page.getByTestId('packet-row').last().click();
  await expect(page.getByRole('tab', { name: 'HTTP/1.1' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await page.getByTestId('inspector').getByText('请求行').click();
  await expect(page.getByTestId('field-detail')).toBeVisible();

  await page.getByTestId('inspector').getByRole('button', { name: '关闭' }).click();
  await page.getByTestId('step-button').nth(3).click();
  await page.getByTestId('packet-row').nth(4).click();
  await page
    .getByTestId('inspector')
    .getByRole('button', { name: /Content-Length/ })
    .click();
  await expect(page.getByTestId('field-detail')).toBeVisible();
  await expect(page.getByTestId('field-detail')).toContainText('42');
});
