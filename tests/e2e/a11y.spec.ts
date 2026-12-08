import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

test.describe.configure({ timeout: 60_000 });

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];

async function expectNoViolations(page: Page, label: string) {
  const results = await new AxeBuilder({ page })
    .withTags(TAGS)
    .options({ rules: { 'target-size': { enabled: true } } })
    .analyze();

  expect(
    results.violations,
    `${label}: ${JSON.stringify(
      results.violations.map((violation) => ({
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
  await expectNoViolations(page, 'home');

  await page.goto('/protocol/dns');
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');
  await expectNoViolations(page, 'dns overview');

  await page.getByTestId('step-button').nth(2).click();
  await expect(page.getByTestId('step-detail')).toBeVisible();
  await expectNoViolations(page, 'dns step detail');

  await page.getByTestId('packet-row').last().click();
  await expect(page.getByTestId('inspector')).toBeVisible();
  await expectNoViolations(page, 'packet inspector');
  await page.getByTestId('inspector').getByRole('button', { name: '关闭' }).click();

  await page.getByTestId('search-trigger').click();
  await expect(page.getByTestId('command-palette')).toBeVisible();
  await expectNoViolations(page, 'command palette');
  await page.keyboard.press('Escape');

  await page.keyboard.press('?');
  await expect(page.getByTestId('shortcuts-dialog')).toBeVisible();
  await expectNoViolations(page, 'shortcut help');
  await page.keyboard.press('Escape');

  await page.getByTestId('theme-toggle').click();
  await expectNoViolations(page, 'dark theme');
  await page.getByTestId('theme-toggle').click();
});

test('mobile drawer passes axe checks', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/protocol/dns');
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');
  await expectNoViolations(page, 'mobile workspace');

  await page.getByTestId('catalog-trigger').click();
  await expect(page.getByTestId('catalog-drawer')).toBeVisible();
  await expectNoViolations(page, 'mobile catalog drawer');
});

test('sequence view, focus mode, and 320px workspace pass axe checks', async ({ page }) => {
  await page.goto('/protocol/tcp');
  await expect(page.getByTestId('protocol-title')).toHaveText('TCP');

  await page.getByTestId('view-sequence').click();
  await expect(page.getByTestId('sequence-view')).toBeVisible();
  await expectNoViolations(page, 'sequence view');

  await page.getByTestId('view-topology').click();
  await page.getByTestId('focus-toggle').click();
  await expectNoViolations(page, 'focus mode');
  await page.getByTestId('focus-toggle').click();

  await page.setViewportSize({ width: 320, height: 800 });
  await expectNoViolations(page, '320px workspace');
});

test('mobile inspector, palette, and help pass axe checks', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/protocol/dns');
  await expect(page.getByTestId('protocol-title')).toHaveText('DNS');

  await page.getByTestId('catalog-trigger').click();
  await page.getByTestId('step-button').nth(2).click();
  await expect(page.getByTestId('step-detail')).toBeVisible();
  await page.getByTestId('packet-row').last().click();
  await expect(page.getByTestId('inspector')).toBeVisible();
  await expectNoViolations(page, 'mobile inspector');

  await page.keyboard.press('Control+k');
  await expect(page.getByTestId('command-palette')).toBeVisible();
  await expectNoViolations(page, 'mobile palette over inspector');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('command-palette')).toBeHidden();
  await expect(page.getByTestId('inspector')).toBeVisible();

  await page.getByTestId('inspector').getByRole('button', { name: '关闭' }).click();
  await expect(page.getByTestId('inspector')).toBeHidden();
  await page.getByTestId('shortcuts-trigger').click();
  await expect(page.getByTestId('shortcuts-dialog')).toBeVisible();
  await expectNoViolations(page, 'mobile shortcut help');
});
