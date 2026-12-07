import { describe, expect, it } from 'vitest';
import en from '../../src/i18n/locales/en.json';
import zh from '../../src/i18n/locales/zh.json';

function collectKeys(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) {
    return [prefix];
  }

  return Object.entries(value).flatMap(([key, child]) => {
    const nextPrefix = prefix ? `${prefix}.${key}` : key;
    return collectKeys(child, nextPrefix);
  });
}

describe('i18n resources', () => {
  it('has the same translation keys in zh and en', () => {
    expect(collectKeys(zh).sort()).toEqual(collectKeys(en).sort());
  });

  it('does not contain empty translation values', () => {
    for (const language of [zh, en]) {
      for (const key of collectKeys(language)) {
        const value = key.split('.').reduce<unknown>((current, part) => {
          if (typeof current !== 'object' || current === null) {
            return undefined;
          }
          return (current as Record<string, unknown>)[part];
        }, language);

        expect(typeof value, key).toBe('string');
        expect(String(value).trim(), key).not.toBe('');
      }
    }
  });
});
