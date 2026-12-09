import { expect, test } from '@playwright/test';

test('HTTP/1.1 vertical slice: DNS, TCP, request/response, and render', async ({ page }) => {
  await page.goto('/protocol/http1');

  await expect(page.getByTestId('protocol-title')).toHaveText('HTTP/1.1');
  await expect(page.getByTestId('step-button')).toHaveCount(5);
  await expect(page.getByTestId('packet-row')).toHaveCount(0);

  await page.getByTestId('timeline-play').click();
  await expect(page.getByTestId('timeline-time')).toContainText('5.00 s / 5.00 s', {
    timeout: 12000,
  });
  await expect(page.getByTestId('packet-row')).toHaveCount(7);
  await expect(page.getByText('已完成')).toBeVisible();

  await page.getByTestId('packet-row').filter({ hasText: 'GET / HTTP/1.1' }).click();
  await expect(page.getByRole('tab', { name: 'HTTP/1.1' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await page.getByTestId('inspector').getByText('请求行').click();
  await expect(page.getByTestId('field-detail')).toBeVisible();

  await page.getByTestId('inspector').getByRole('button', { name: '关闭' }).click();
  await page.getByTestId('step-button').nth(4).click();
  await page.getByTestId('packet-row').filter({ hasText: '200 OK' }).click();
  await page
    .getByTestId('inspector')
    .getByRole('button', { name: /Content-Length/ })
    .click();
  await expect(page.getByTestId('field-detail')).toBeVisible();
  await expect(page.getByTestId('field-detail')).toContainText('42');

  await page.getByTestId('inspector').getByRole('button', { name: '关闭' }).click();
  await page.getByTestId('step-button').nth(2).click();
  await expect(page.getByTestId('timeline-time')).toContainText('1.80 s / 5.00 s');
  await expect(page.getByTestId('packet-row')).toHaveCount(2);
});
