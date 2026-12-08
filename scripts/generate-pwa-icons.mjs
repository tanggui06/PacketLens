import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const OUTPUTS = [
  { source: 'public/icons/icon.svg', target: 'public/icons/icon-192.png', size: 192 },
  { source: 'public/icons/icon.svg', target: 'public/icons/icon-512.png', size: 512 },
  { source: 'public/icons/maskable.svg', target: 'public/icons/maskable-512.png', size: 512 },
  {
    source: 'public/icons/maskable.svg',
    target: 'public/icons/apple-touch-icon.png',
    size: 180,
  },
];

const browser = await chromium.launch({ channel: 'chrome' });

try {
  for (const output of OUTPUTS) {
    const svg = await readFile(output.source, 'utf8');
    const page = await browser.newPage({
      viewport: { width: output.size, height: output.size },
    });
    await page.setContent(
      `<!doctype html><style>html,body{margin:0;width:100%;height:100%}svg{display:block;width:100%;height:100%}</style>${svg}`,
    );
    const png = await page.screenshot();
    await writeFile(output.target, png);
    await page.close();
    console.log(`generated ${output.target} (${output.size}px)`);
  }
} finally {
  await browser.close();
}
