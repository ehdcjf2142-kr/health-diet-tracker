import { PNG } from 'pngjs';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = resolve(__dirname, '..', 'public');

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

function setPixel(png, x, y, r, g, b, a = 255) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) return;
  const idx = (png.width * y + x) << 2;
  png.data[idx] = r;
  png.data[idx + 1] = g;
  png.data[idx + 2] = b;
  png.data[idx + 3] = a;
}

function clearTransparent(png) {
  for (let i = 0; i < png.data.length; i += 4) {
    png.data[i] = 0;
    png.data[i + 1] = 0;
    png.data[i + 2] = 0;
    png.data[i + 3] = 0;
  }
}

function isInsideRoundedRect(x, y, w, h, radius) {
  if (x < 0 || y < 0 || x >= w || y >= h) return false;
  const dx = Math.min(x, w - 1 - x);
  const dy = Math.min(y, h - 1 - y);
  if (dx < radius && dy < radius) {
    const rx = radius - dx;
    const ry = radius - dy;
    return rx * rx + ry * ry <= radius * radius;
  }
  return true;
}

function fillBackground(png, { rounded = true, color1, color2 }) {
  const c1 = hexToRgb(color1);
  const c2 = hexToRgb(color2);
  const w = png.width;
  const h = png.height;
  const radius = rounded ? Math.round(w * 0.22) : 0;
  clearTransparent(png);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (rounded && !isInsideRoundedRect(x, y, w, h, radius)) continue;
      const t = (x + y) / (w + h);
      const r = Math.round(c1.r * (1 - t) + c2.r * t);
      const g = Math.round(c1.g * (1 - t) + c2.g * t);
      const b = Math.round(c1.b * (1 - t) + c2.b * t);
      setPixel(png, x, y, r, g, b);
    }
  }
}

function fillCircle(png, cx, cy, radius, color) {
  const { r, g, b } = color;
  const r2 = radius * radius;
  for (let y = -radius - 1; y <= radius + 1; y++) {
    for (let x = -radius - 1; x <= radius + 1; x++) {
      if (x * x + y * y <= r2) setPixel(png, cx + x, cy + y, r, g, b);
    }
  }
}

function fillRect(png, x0, y0, w, h, color) {
  const { r, g, b } = color;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      setPixel(png, x0 + x, y0 + y, r, g, b);
    }
  }
}

function fillEllipse(png, cx, cy, rx, ry, color) {
  const { r, g, b } = color;
  for (let y = -ry; y <= ry; y++) {
    for (let x = -rx; x <= rx; x++) {
      if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) {
        setPixel(png, cx + x, cy + y, r, g, b);
      }
    }
  }
}

function drawAppContent(png) {
  const W = png.width;
  const s = W / 512;

  const white = hexToRgb('#ffffff');
  const yellow = hexToRgb('#fbbf24');
  const orange = hexToRgb('#f59e0b');
  const stemColor = hexToRgb('#16a34a');

  const plateCx = W * 0.5;
  const plateCy = W * 0.58;
  fillCircle(png, plateCx, plateCy, W * 0.26, white);

  fillCircle(png, plateCx, plateCy, W * 0.18, yellow);
  fillCircle(png, plateCx + 8 * s, plateCy + 6 * s, W * 0.16, orange);
  fillCircle(png, plateCx, plateCy, W * 0.16, yellow);

  fillRect(
    png,
    Math.round(plateCx - 3 * s),
    Math.round(plateCy - W * 0.22),
    Math.round(6 * s),
    Math.round(20 * s),
    stemColor
  );
  fillEllipse(
    png,
    plateCx + 14 * s,
    plateCy - W * 0.21,
    Math.round(14 * s),
    Math.round(8 * s),
    stemColor
  );

  const forkX = W * 0.28;
  const forkTopY = W * 0.18;
  const forkProngLen = W * 0.12;
  const forkStemLen = W * 0.18;
  const prongW = Math.round(8 * s);
  for (const dx of [-22, -7, 8, 23]) {
    fillRect(
      png,
      Math.round(forkX + dx * s),
      Math.round(forkTopY),
      prongW,
      Math.round(forkProngLen),
      white
    );
  }
  fillRect(
    png,
    Math.round(forkX - 22 * s),
    Math.round(forkTopY + forkProngLen - 2 * s),
    Math.round(58 * s),
    Math.round(10 * s),
    white
  );
  fillRect(
    png,
    Math.round(forkX - 5 * s),
    Math.round(forkTopY + forkProngLen),
    Math.round(10 * s),
    Math.round(forkStemLen),
    white
  );

  const spoonCx = W * 0.72;
  const spoonCy = W * 0.22;
  fillEllipse(
    png,
    spoonCx,
    spoonCy,
    Math.round(28 * s),
    Math.round(38 * s),
    white
  );
  fillRect(
    png,
    Math.round(spoonCx - 5 * s),
    Math.round(spoonCy + 32 * s),
    Math.round(10 * s),
    Math.round(70 * s),
    white
  );
}

function makeAppIcon(size, { rounded = true } = {}) {
  const png = new PNG({ width: size, height: size, colorType: 6 });
  fillBackground(png, { rounded, color1: '#34d399', color2: '#059669' });
  drawAppContent(png);
  return png;
}

function savePng(png, filename) {
  const buf = PNG.sync.write(png);
  const path = resolve(PUBLIC_DIR, filename);
  writeFileSync(path, buf);
  console.log(`generated ${filename} (${png.width}x${png.height})`);
}

mkdirSync(PUBLIC_DIR, { recursive: true });

savePng(makeAppIcon(64), 'pwa-64x64.png');
savePng(makeAppIcon(192), 'pwa-192x192.png');
savePng(makeAppIcon(512), 'pwa-512x512.png');
savePng(makeAppIcon(180), 'apple-touch-icon.png');
savePng(makeAppIcon(512, { rounded: false }), 'maskable-icon-512x512.png');
savePng(makeAppIcon(64), 'favicon.png');

console.log('All icons generated.');
