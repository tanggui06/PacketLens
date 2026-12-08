import { expect, test } from '@playwright/test';

test('theme switching updates tokens and survives reload', async ({ page }) => {
  await page.goto('/protocol/dns');

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  const lightBackground = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  );

  await page.getByTestId('theme-toggle').click();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByTestId('theme-toggle')).toHaveText('浅色');
  const darkBackground = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(darkBackground).not.toBe(lightBackground);

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByTestId('theme-toggle')).toHaveText('浅色');
});

test('language switching updates copy, html lang, and survives reload', async ({ page }) => {
  await page.goto('/protocol/dns');

  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.getByTestId('protocol-overview')).toContainText('协议概览');

  await page.getByTestId('language-en').click();

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByTestId('protocol-overview')).toContainText('Protocol overview');
  await expect(page.getByTestId('catalog')).toContainText('Internet protocols');
  expect(await page.locator('body').innerText()).not.toContain('workspace.');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByTestId('protocol-overview')).toContainText('Protocol overview');

  await page.getByTestId('language-zh').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.getByTestId('protocol-overview')).toContainText('协议概览');
});
