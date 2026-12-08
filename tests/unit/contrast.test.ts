import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const css = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');

type Theme = 'light' | 'dark';

function themeBlock(theme: Theme) {
  const start = theme === 'light' ? css.indexOf(':root') : css.indexOf("[data-theme='dark']");
  const end = theme === 'light' ? css.indexOf("[data-theme='dark']") : css.length;
  expect(start).toBeGreaterThanOrEqual(0);
  return css.slice(start, end);
}

function token(theme: Theme, name: string) {
  const match = themeBlock(theme).match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  expect(match, `missing token --${name} in ${theme}`).not.toBeNull();
  return match![1];
}

function luminance(hex: string) {
  const channels = hex
    .slice(1)
    .match(/../g)!
    .map((value) => Number.parseInt(value, 16) / 255)
    .map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return channels[0]! * 0.2126 + channels[1]! * 0.7152 + channels[2]! * 0.0722;
}

function ratio(foreground: string, background: string) {
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

const TEXT_PAIRS = [
  ['text', 'bg'],
  ['text', 'surface'],
  ['text-muted', 'bg'],
  ['text-muted', 'surface'],
  ['text', 'surface-2'],
  ['text-muted', 'surface-2'],
  ['text', 'selected-bg'],
  ['text-muted', 'selected-bg'],
  ['accent', 'bg'],
  ['accent', 'surface'],
  ['success', 'surface'],
  ['data-blue', 'surface'],
  ['data-green', 'surface'],
  ['data-amber', 'surface'],
  ['data-violet', 'surface'],
] as const;

const NON_TEXT_PAIRS = [
  ['link-wired', 'surface'],
  ['link-wireless', 'surface'],
  ['link-logical', 'surface'],
  ['link-active', 'surface'],
  ['border-strong', 'surface'],
  ['border-strong', 'surface-2'],
  ['border-strong', 'selected-bg'],
] as const;

for (const theme of ['light', 'dark'] as const) {
  describe(`${theme} theme contrast`, () => {
    it('keeps text and semantic colors at 4.5:1 or better', () => {
      for (const [foreground, background] of TEXT_PAIRS) {
        const value = ratio(token(theme, foreground), token(theme, background));
        expect(value, `${theme} --${foreground} on --${background}`).toBeGreaterThanOrEqual(4.5);
      }
    });

    it('keeps device edges, links, and control borders at 3:1 or better', () => {
      for (const [foreground, background] of NON_TEXT_PAIRS) {
        const value = ratio(token(theme, foreground), token(theme, background));
        expect(value, `${theme} --${foreground} on --${background}`).toBeGreaterThanOrEqual(3);
      }
    });
  });
}
