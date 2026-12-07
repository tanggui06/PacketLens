/* global Image, document */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

const DEVICES = [
  ['router', '路由器.png'],
  ['switch', '交换机.png'],
  ['access-point', '无线接入点.png'],
  ['cloud', '云.png'],
  ['server', '通用服务器.png'],
  ['dns-server', 'DNS服务器.png'],
  ['proxy', '代理服务器.png'],
  ['firewall', '防火墙.png'],
  ['vpn-gateway', 'VPN网关.png'],
  ['mobile', '手机.png'],
];

const REGIONS = {
  normal: { x: 100, y: 250, width: 560 },
  source: { x: 740, y: 250, width: 480 },
  target: { x: 1320, y: 250, width: 580 },
};

const TALL_TYPES = new Set(['server', 'dns-server', 'proxy']);

const outDir = resolve('public/devices');
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();

for (const [type, filename] of DEVICES) {
  const source = `data:image/png;base64,${readFileSync(resolve('docs/material', filename)).toString('base64')}`;

  for (const [state, baseRegion] of Object.entries(REGIONS)) {
    const region = {
      ...baseRegion,
      height: TALL_TYPES.has(type) ? 690 : 620,
    };
    const dataUrl = await page.evaluate(
      async ({ src, region }) => {
        const image = new Image();
        image.src = src;
        await image.decode();

        const canvas = document.createElement('canvas');
        canvas.width = region.width;
        canvas.height = region.height;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        if (!context) throw new Error('No canvas context');
        context.drawImage(
          image,
          region.x,
          region.y,
          region.width,
          region.height,
          0,
          0,
          region.width,
          region.height,
        );

        const imageData = context.getImageData(0, 0, region.width, region.height);
        const { data, width, height } = imageData;
        const transparent = new Uint8Array(width * height);
        const stack = [];
        const isBackground = (index) => {
          const offset = index * 4;
          const r = data[offset];
          const g = data[offset + 1];
          const b = data[offset + 2];
          return r > 228 && g > 228 && b > 228 && Math.max(r, g, b) - Math.min(r, g, b) < 18;
        };

        for (let x = 0; x < width; x += 1) {
          stack.push(x, (height - 1) * width + x);
        }
        for (let y = 0; y < height; y += 1) {
          stack.push(y * width, y * width + width - 1);
        }

        while (stack.length > 0) {
          const index = stack.pop();
          if (transparent[index] || !isBackground(index)) continue;
          transparent[index] = 1;
          const x = index % width;
          const y = Math.floor(index / width);
          if (x > 0) stack.push(index - 1);
          if (x < width - 1) stack.push(index + 1);
          if (y > 0) stack.push(index - width);
          if (y < height - 1) stack.push(index + width);
        }

        for (let index = 0; index < width * height; index += 1) {
          if (transparent[index]) data[index * 4 + 3] = 0;
        }

        const visited = new Uint8Array(width * height);
        const components = [];
        for (let start = 0; start < width * height; start += 1) {
          if (visited[start] || transparent[start]) continue;
          const stack = [start];
          const pixels = [];
          let minX = width;
          let minY = height;
          let maxX = -1;
          let maxY = -1;
          visited[start] = 1;

          while (stack.length > 0) {
            const index = stack.pop();
            pixels.push(index);
            const x = index % width;
            const y = Math.floor(index / width);
            minX = Math.min(minX, x);
            minY = Math.min(minY, y);
            maxX = Math.max(maxX, x);
            maxY = Math.max(maxY, y);
            const neighbors = [
              x > 0 ? index - 1 : -1,
              x < width - 1 ? index + 1 : -1,
              y > 0 ? index - width : -1,
              y < height - 1 ? index + width : -1,
            ];
            for (const neighbor of neighbors) {
              if (neighbor >= 0 && !visited[neighbor] && !transparent[neighbor]) {
                visited[neighbor] = 1;
                stack.push(neighbor);
              }
            }
          }
          components.push({ pixels, area: pixels.length, minX, minY, maxX, maxY });
        }

        if (components.length === 0) throw new Error('Empty crop');
        components.sort((a, b) => b.area - a.area);
        const main = components[0];
        const kept = new Uint8Array(width * height);

        for (const component of components) {
          const nearMain =
            component.minX <= main.maxX + 12 &&
            component.maxX >= main.minX - 12 &&
            component.minY <= main.maxY + 12 &&
            component.maxY >= main.minY - 12;
          const belowLabel = component.minY > main.maxY - 18;
          const aboveLabel = component.maxY < main.minY + 18;
          if (
            component === main ||
            component.area > 500 ||
            (component.area > 15 && nearMain && !belowLabel && !aboveLabel)
          ) {
            for (const index of component.pixels) kept[index] = 1;
          }
        }

        let minX = width;
        let minY = height;
        let maxX = -1;
        let maxY = -1;
        for (let index = 0; index < width * height; index += 1) {
          if (!kept[index]) {
            data[index * 4 + 3] = 0;
            continue;
          }
          const x = index % width;
          const y = Math.floor(index / width);
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        }
        if (maxX < 0) throw new Error('Empty crop');
        context.putImageData(imageData, 0, 0);

        const pad = 14;
        const cropX = Math.max(0, minX - pad);
        const cropY = Math.max(0, minY - pad);
        const cropW = Math.min(width - cropX, maxX - minX + 1 + pad * 2);
        const cropH = Math.min(height - cropY, maxY - minY + 1 + pad * 2);
        const scale = Math.min(1, 256 / Math.max(cropW, cropH));
        const output = document.createElement('canvas');
        output.width = Math.round(cropW * scale);
        output.height = Math.round(cropH * scale);
        const outputContext = output.getContext('2d');
        if (!outputContext) throw new Error('No output context');
        outputContext.drawImage(
          canvas,
          cropX,
          cropY,
          cropW,
          cropH,
          0,
          0,
          output.width,
          output.height,
        );
        return output.toDataURL('image/webp', 0.92);
      },
      { src: source, region },
    );

    const suffix = state === 'normal' ? '' : `-${state}`;
    writeFileSync(
      resolve(outDir, `${type}${suffix}.webp`),
      Buffer.from(dataUrl.split(',')[1], 'base64'),
    );
  }

  console.log(`imported ${type}`);
}

copyFileSync(resolve('docs/material/个人电脑.svg'), resolve(outDir, 'client.svg'));
console.log('imported client');

await browser.close();
