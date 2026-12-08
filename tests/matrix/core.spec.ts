import { expect, test } from '@playwright/test';

test('core learning loop across the browser matrix', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('home-start').click();
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');

  await page.getByTestId('timeline-play').click();
  await expect(page.getByTestId('timeline-time')).toContainText('5.00 s / 5.00 s', {
    timeout: 12000,
  });
  await expect(page.getByTestId('packet-row')).toHaveCount(8);

  await page.getByTestId('step-button').nth(2).click();
  await expect(page.getByTestId('timeline-time')).toContainText('1.10 s / 5.00 s');
  await page.getByTestId('packet-row').last().click();
  await expect(page.getByTestId('inspector')).toBeVisible();
  await page.getByRole('tab', { name: /DNS/ }).click();
  await page.getByText('事务 ID').click();
  await expect(page.getByTestId('field-detail')).toBeVisible();
  await page.getByTestId('inspector').getByRole('button', { name: '关闭' }).click();

  await page.getByTestId('search-trigger').click();
  await page.getByTestId('command-input').fill('tls');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('protocol-title')).toHaveText('TLS');

  await page.getByTestId('theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
});
