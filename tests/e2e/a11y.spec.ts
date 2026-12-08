import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function expectNoCriticalViolations(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const critical = results.violations.filter(
    (violation) => violation.impact === 'critical' || violation.impact === 'serious',
  );

  expect(
    critical,
    `${label}: ${JSON.stringify(
      critical.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        help: violation.help,
        nodes: violation.nodes.map((node) => node.target),
      })),
      null,
      2,
    )}`,
  ).toEqual([]);
}

test('core pages and overlays pass axe checks', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expectNoCriticalViolations(page, 'home');

  await page.goto('/protocol/dns');
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');
  await expectNoCriticalViolations(page, 'dns overview');

  await page.getByTestId('step-button').nth(2).click();
  await expect(page.getByTestId('step-detail')).toBeVisible();
  await expectNoCriticalViolations(page, 'dns step detail');

  await page.getByTestId('packet-row').last().click();
  await expect(page.getByTestId('inspector')).toBeVisible();
  await expectNoCriticalViolations(page, 'packet inspector');
  await page.getByTestId('inspector').getByRole('button', { name: '关闭' }).click();

  await page.getByTestId('search-trigger').click();
  await expect(page.getByTestId('command-palette')).toBeVisible();
  await expectNoCriticalViolations(page, 'command palette');
  await page.keyboard.press('Escape');

  await page.keyboard.press('?');
  await expect(page.getByTestId('shortcuts-dialog')).toBeVisible();
  await expectNoCriticalViolations(page, 'shortcut help');
  await page.keyboard.press('Escape');

  await page.getByTestId('theme-toggle').click();
  await expectNoCriticalViolations(page, 'dark theme');
  await page.getByTestId('theme-toggle').click();
});

test('mobile drawer passes axe checks', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/protocol/dns');
  await expectNoCriticalViolations(page, 'mobile workspace');

  await page.getByTestId('catalog-trigger').click();
  await expect(page.getByTestId('catalog-drawer')).toBeVisible();
  await expectNoCriticalViolations(page, 'mobile catalog drawer');
});
