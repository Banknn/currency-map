// รวมข้อความ license ของทุกอย่างที่อยู่ในเว็บจริงเป็น public/licences.txt
// รันใหม่เมื่อเพิ่มหรืออัปเดต package: npm run licences
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const PACKAGES = [
  // โค้ดที่ถูกรวมเข้า bundle ตรวจเทียบกับ dist/currency-map/3rdpartylicenses.txt ได้
  '@angular/core',
  '@angular/common',
  '@angular/platform-browser',
  'rxjs',
  'd3-array',
  'd3-color',
  'd3-dispatch',
  'd3-drag',
  'd3-ease',
  'd3-geo',
  'd3-interpolate',
  'd3-selection',
  'd3-timer',
  'd3-transition',
  'd3-zoom',
  'topojson-client',
  '@fontsource/anuphan',
  // ข้อมูลที่ใช้สร้าง countries.json และ world.json
  'cldr-core',
  'countries-and-timezones',
  'i18n-iso-countries',
  'world-atlas',
];

const sections = PACKAGES.map((name) => {
  const dir = `node_modules/${name}`;
  const { version, license } = JSON.parse(readFileSync(`${dir}/package.json`, 'utf8'));
  const file = readdirSync(dir).find((f) => /^licen[cs]e/i.test(f));
  if (!file) throw new Error(`${name} ไม่มีไฟล์ license`);
  return `${name} ${version} (${license})\n\n${readFileSync(`${dir}/${file}`, 'utf8').trim()}\n`;
});

const intro = `Third-party licences

Map data: Natural Earth, public domain, https://www.naturalearthdata.com
Capitals and central banks: Wikidata, CC0, https://www.wikidata.org
Exchange rates: Frankfurter, https://frankfurter.dev
`;
writeFileSync('public/licences.txt', [intro, ...sections].join(`\n${'-'.repeat(72)}\n\n`));
console.log(`${sections.length} รายการ`);
