/**
 * Одноразовый скрипт генерации иконок PWA из фирменного логотипа.
 *
 * Рисует SVG (зелёный квадрат со скруглением + буква «m») и через sharp
 * сохраняет PNG нужных размеров в public/icons. Запуск:
 *   node scripts/generate-icons.mjs
 *
 * Требует devDependency `sharp`. После генерации sharp можно удалить.
 */
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, '..', 'public', 'icons');
mkdirSync(outDir, { recursive: true });

/** Цвета фирменного стиля (совпадают с _variables.scss). */
const PRIMARY = '#2e9e5b';
const PRIMARY_DARK = '#1f7a44';

/**
 * Строит SVG логотипа.
 * @param {number} size  размер холста
 * @param {number} padding доля отступа (0 — квадрат на всю площадь, как для maskable)
 * @param {boolean} rounded скруглённые ли углы
 */
function logoSvg(size, padding = 0, rounded = true) {
  const inner = size * (1 - padding * 2);
  const offset = size * padding;
  const radius = rounded ? inner * 0.22 : 0;
  const fontSize = inner * 0.6;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect x="${offset}" y="${offset}" width="${inner}" height="${inner}" rx="${radius}" ry="${radius}" fill="${PRIMARY}"/>
  <text x="${size / 2}" y="${size / 2}" font-family="Arial, Helvetica, sans-serif" font-weight="800"
        font-size="${fontSize}" fill="#ffffff" text-anchor="middle" dominant-baseline="central">m</text>
</svg>`;
}

/** Набор иконок: имя файла -> параметры рендера. */
const targets = [
  { file: 'icon-192.png', size: 192, padding: 0, rounded: true },
  { file: 'icon-512.png', size: 512, padding: 0, rounded: true },
  // maskable — с полями, чтобы Android не обрезал логотип по краям
  { file: 'maskable-192.png', size: 192, padding: 0.12, rounded: false },
  { file: 'maskable-512.png', size: 512, padding: 0.12, rounded: false },
  // apple-touch-icon — iOS сам скругляет
  { file: 'apple-touch-icon.png', size: 180, padding: 0, rounded: false },
  // favicon
  { file: 'favicon-32.png', size: 32, padding: 0, rounded: true },
];

for (const { file, size, padding, rounded } of targets) {
  const svg = Buffer.from(logoSvg(size, padding, rounded));
  await sharp(svg).png().toFile(join(outDir, file));
  console.log(`сгенерировано: public/icons/${file}`);
}

// favicon.ico-совместимый PNG кладём и в корень public как favicon.ico (32px png)
const faviconSvg = Buffer.from(logoSvg(32, 0, true));
await sharp(faviconSvg).png().toFile(join(__dirname, '..', 'public', 'favicon.ico'));
console.log('сгенерировано: public/favicon.ico');

console.log('Готово.');
