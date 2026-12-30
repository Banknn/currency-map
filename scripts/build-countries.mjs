// สร้าง public/data/world.json, public/data/countries.json และ docs/data-review.md
// จาก package ที่ติดตั้งไว้และไฟล์ใน scripts/sources/ ไม่ต้องต่อเน็ต
//   npm run data:build
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as O from './overrides.mjs';

const require = createRequire(import.meta.url);
const iso = require('i18n-iso-countries');
const { getCountry } = require('countries-and-timezones');
const { currencyData } = require('cldr-core/supplemental/currencyData.json').supplemental;
const world = structuredClone(require('world-atlas/countries-50m.json'));
const source = (f) => JSON.parse(readFileSync(new URL(`./sources/${f}`, import.meta.url)));
const wikidata = source('wikidata.json');
const api = source('frankfurter-currencies.json');

const asOf = wikidata.fetched;
const problems = [];
const review = { capital: [], capitalTh: [], tz: [], bank: [], currency: [], longitude: [] };

// ---------- แผนที่: ใช้รหัส alpha-2 ทั้งเว็บ และเก็บรูปทุกประเทศไว้ครบ ----------
world.objects.countries.geometries = world.objects.countries.geometries.filter(
  (g) => !O.OFF_MAP.includes(iso.numericToAlpha2(g.id)),
);
const onMap = new Set();
for (const g of world.objects.countries.geometries) {
  const id = g.properties.name === 'Kosovo' ? 'XK' : g.id && iso.numericToAlpha2(g.id);
  if (g.id && !id) problems.push(`แปลงรหัสแผนที่ ${g.id} ไม่ได้`);
  delete g.id;
  if (id) {
    g.id = id;
    delete g.properties;
    onMap.add(id);
  }
}
delete world.objects.land;

// ---------- สกุลเงินของแต่ละประเทศ ----------
const usable = new Set(api.currencies.filter((c) => c.type === 'currency').map((c) => c.code));
const legalTender = (id) =>
  (currencyData.region[id] ?? [])
    .flatMap((entry) => Object.entries(entry))
    .filter(([, v]) => !v._to && v._tender !== 'false' && (!v._from || v._from <= asOf))
    .map(([code]) => code);

// ---------- เมืองหลวงและเขตเวลา ----------
const best = (rows) => {
  const preferred = rows.filter((r) => r.rank === 'PreferredRank');
  return preferred.length ? preferred : rows;
};
const uniqueBy = (rows, key) => [...new Map(rows.map((r) => [r[key], r])).values()];

function capitalOf(id) {
  if (O.HIDE_CAPITAL[id]) return undefined;
  let found = uniqueBy(best(wikidata.capitals.filter((r) => r.a2 === id)), 'cap');
  if (O.CAPITALS[id]) found = found.filter((r) => r.cap_en === O.CAPITALS[id][0]);
  if (found.length > 1) problems.push(`${id} มีเมืองหลวงหลายเมือง: ${found.map((r) => r.cap_en)}`);
  if (O.CAPITALS[id] && !found.length) problems.push(`${id} ไม่พบเมืองหลวงที่เลือกไว้`);
  // ไม่มีชื่ออังกฤษ ก็แสดงในหน้าอังกฤษไม่ได้ จึงถือว่าไม่มีข้อมูล
  return found[0]?.cap_en ? found[0] : undefined;
}
const coordOf = (cap) => cap?.coord?.match(/-?\d+(\.\d+)?/g)?.map((n) => Number((+n).toFixed(3)));

const offsetAt = (tz, date) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longOffset' })
    .formatToParts(date)
    .find((p) => p.type === 'timeZoneName').value;
const year = asOf.slice(0, 4);
const yearPattern = (tz) =>
  [1, 4, 7, 10].map((m) => offsetAt(tz, new Date(Date.UTC(year, m - 1, 15)))).join();
const plain = (s) =>
  s
    .normalize('NFD')
    .replace(/[^a-z]/gi, '')
    .toLowerCase();

function timeZoneOf(id, cap) {
  if (O.TIME_ZONES[id]) return O.TIME_ZONES[id][0];
  const zones = getCountry(id)?.timezones ?? [];
  if (cap?.cap_en) {
    const match = zones.find((z) => plain(z.split('/').at(-1)) === plain(cap.cap_en));
    if (match) return match;
  }
  // ถ้าทุกเขตของประเทศตรงกันทั้งปี เลือกเขตไหนก็ได้เวลาเดียวกัน
  if (zones.length && new Set(zones.map(yearPattern)).size === 1) return zones[0];
  if (zones.length && cap) problems.push(`${id} มีหลายเขตเวลา ต้องระบุใน TIME_ZONES`);
  return undefined;
}

// ---------- ประเทศ ----------
const intl = (type) =>
  ['th', 'en'].map((l) => new Intl.DisplayNames(l, { type, fallback: 'none' }));
const regionNames = intl('region');
const currencyNames = intl('currency');
const pair = (names, code) => names.map((n) => n.of(code));
/** CLDR ขึ้นต้นชื่อหน่วยด้วยตัวใหญ่ แต่ภาษาอังกฤษทั่วไปเขียน "Swiss franc" */
const currencyPair = (code) => {
  const [th, en] = pair(currencyNames, code);
  return [th, en?.replace(/(?<= )(New Shekel|Convertible Mark|[^ ]+)$/, (w) => w.toLowerCase())];
};

const countries = {};
for (const id of [...onMap, ...O.POINT_ONLY].sort()) {
  const name = O.COUNTRY_NAMES[id] ?? pair(regionNames, id);
  if (name.some((n) => !n)) problems.push(`${id} ไม่มีชื่อ`);
  const c = { name };
  if (O.SHORT_NAMES[id]) c.short = O.SHORT_NAMES[id];
  if (O.ALIASES[id]) c.alias = O.ALIASES[id];

  const tender = legalTender(id);
  const primary = O.PRIMARY[id]?.[0] ?? tender[0];
  if (tender.length > 1 && !O.PRIMARY[id]) problems.push(`${id} มีหลายสกุล: ${tender}`);
  if (primary && !tender.includes(primary)) problems.push(`${id} ไม่ได้ใช้ ${primary} ใน CLDR`);
  if (primary) c.currency = primary;
  if (tender.length > 1) c.also = tender.filter((t) => t !== primary);
  if (!primary) review.currency.push(`${name[0]} (${id}): CLDR ไม่มีสกุลเงิน`);

  const cap = capitalOf(id);
  const coord = coordOf(cap);
  if (cap) {
    c.capital = [O.CAPITAL_THAI[id] ?? cap.cap_th ?? null, cap.cap_en];
    if (!c.capital[0]) review.capitalTh.push(`${name[0]}: ${cap.cap_en}`);
  } else if (!O.HIDE_CAPITAL[id]) review.capital.push(name[0]);

  const tz = timeZoneOf(id, cap);
  if (tz) {
    c.tz = tz;
    // เวลากับลองจิจูดควรใกล้กัน ถ้าห่างเกิน 2 ชั่วโมงให้คนดูอีกที
    const [, sign, h, m] = offsetAt(tz, new Date(Date.UTC(year, 0, 15))).match(
      /([+-])(\d+):(\d+)/,
    ) ?? [0, '+', 0, 0];
    const hours = (sign === '-' ? -1 : 1) * (+h + m / 60);
    if (coord && Math.abs(hours - coord[0] / 15) > 2 && Math.abs(hours - coord[0] / 15) < 22)
      review.longitude.push(`${name[0]}: ${tz} (${sign}${h}:${m}) เมืองหลวงอยู่ลองจิจูด ${coord[0]}`);
  } else review.tz.push(name[0]);

  if (O.POINT_ONLY.includes(id)) {
    if (!coord) problems.push(`${id} ไม่มีพิกัด`);
    c.point = coord;
  }
  countries[id] = c;
}

// ---------- สกุลเงิน: เฉพาะที่ API มีเรตและจับคู่กับประเทศหรือดินแดนได้ ----------
const usersOf = (code) => Object.keys(countries).filter((id) => countries[id].currency === code);
const alsoUsersOf = (code) =>
  Object.keys(countries).filter((id) => countries[id].also?.includes(code));
const matched = [...usable].filter((c) => usersOf(c).length || alsoUsersOf(c).length).sort();
const unmatched = [...usable].filter((c) => !matched.includes(c)).sort();
for (const c of unmatched) if (!O.UNMATCHED[c]) problems.push(`${c} จับคู่ไม่ได้ และยังไม่มีเหตุผล`);
for (const c of Object.keys(O.UNMATCHED))
  if (!unmatched.includes(c)) problems.push(`${c} อยู่ใน UNMATCHED แต่จับคู่ได้แล้ว`);

const symbolOf = (code) =>
  new Intl.NumberFormat('en', { style: 'currency', currency: code })
    .formatToParts(0)
    .find((p) => p.type === 'currency').value;

const currencies = {};
const drafts = [];
/** ชื่อธนาคารที่ไม่ได้ผ่านรายการร่างให้เจ้าของตรวจ */
const otherBanks = [];
for (const code of matched) {
  const users = usersOf(code);
  const home = O.HOME[code] ?? (users.length === 1 ? users[0] : alsoUsersOf(code)[0]);
  if (users.length > 1 && !O.HOME[code]) problems.push(`${code} ใช้ ${users.length} ที่ ต้องระบุ HOME`);
  const name = O.CURRENCIES[code]?.name ?? currencyPair(code);
  if (name.some((n) => !n)) problems.push(`${code} ไม่มีชื่อ`);
  const cur = { name, symbol: O.CURRENCIES[code]?.symbol ?? symbolOf(code), home };

  const banks = uniqueBy(best(wikidata.issuers.filter((r) => r.code === code)), 'bank');
  const homeBanks = uniqueBy(best(wikidata.centralBanks.filter((r) => r.a2 === home)), 'bank');
  if (banks.length > 1) problems.push(`${code} มีผู้ออกหลายราย: ${banks.map((b) => b.bank_en)}`);
  const bank = banks[0] ?? homeBanks[0];
  if (O.HIDE_BANK[code]) review.bank.push(`${code}: ${O.HIDE_BANK[code]} จึงซ่อนแถวนี้`);
  else if (O.BANKS[code]) {
    cur.bank = O.BANKS[code];
    otherBanks.push([code, ...cur.bank, 'demo']);
  } else if (bank) {
    const found = O.SKIP_WIKIDATA_THAI.includes(code) ? undefined : bank.bank_th;
    const draft = O.BANK_THAI[code] ?? `ธนาคารกลาง${countries[home].name[0]}`;
    if (!found && !/^[ก-๙ ]+( \([A-Za-z]+\))?$/.test(draft))
      problems.push(`${code} ชื่อธนาคารแปลก: ${draft}`);
    if (found && O.BANK_THAI[code]) problems.push(`${code} มีชื่อไทยใน Wikidata แล้ว`);
    cur.bank = [found ?? draft, O.BANK_ENGLISH[code] ?? bank.bank_en];
    if (found) otherBanks.push([code, ...cur.bank, 'Wikidata']);
    else drafts.push([code, ...cur.bank]);
  } else review.bank.push(`${name[0]} (${code}): ไม่มีข้อมูล จึงซ่อนแถวนี้`);
  if (banks[0] && homeBanks[0] && banks[0].bank !== homeBanks[0].bank && !O.BANKS[code])
    review.bank.push(
      `${code}: ผู้ออก "${banks[0].bank_en}" แต่ธนาคารกลางของ ${home} คือ "${homeBanks[0].bank_en}"`,
    );

  if (O.NOT_CENTRAL_BANK.includes(code)) cur.notCentralBank = true;
  if (O.GROUPS[code]) cur.groups = O.GROUPS[code].groups;
  currencies[code] = cur;
}

// หน้าประเทศใช้คำว่า "ธนาคารกลาง" เฉพาะเจ้าของสกุลหรือสมาชิกสหภาพการเงิน นอกนั้นเป็น "ผู้ออกสกุลเงิน"
for (const [id, c] of Object.entries(countries)) {
  const code = c.currency;
  if (!code || currencies[code]?.notCentralBank) continue;
  if (currencies[code]?.home === id || O.UNION_BANK.includes(code)) c.ownBank = true;
}

// ---------- ตรวจทาน ----------
for (const [id, c] of Object.entries(countries))
  if (c.currency && !currencies[c.currency])
    review.currency.push(`${c.name[0]} (${id}): ${c.currency} ไม่มีเรต`);
for (const [code, { groups }] of Object.entries(O.GROUPS)) {
  const listed = groups.flatMap((g) => g.ids);
  for (const id of listed)
    if (countries[id]?.currency !== code) problems.push(`${id} อยู่ในกลุ่ม ${code} แต่ข้อมูลไม่ตรง`);
  for (const id of usersOf(code))
    if (!listed.includes(id)) problems.push(`${id} ใช้ ${code} แต่ไม่อยู่ในกลุ่มไหน`);
}
const mismatch = Object.entries(countries).flatMap(([id, c]) => {
  const wd = [...new Set(wikidata.currencies.filter((r) => r.a2 === id).map((r) => r.code))];
  return wd.length && c.currency && !wd.includes(c.currency)
    ? [`${c.name[0]} (${id}): เราใช้ ${c.currency} (CLDR) แต่ Wikidata บอก ${wd.join(', ')}`]
    : [];
});

if (problems.length) {
  console.error(`หยุด: ข้อมูลมีปัญหา ${problems.length} จุด\n- ${problems.join('\n- ')}`);
  process.exit(1);
}

// ---------- เขียนไฟล์ ----------
const root = new URL('../', import.meta.url);
mkdirSync(new URL('public/data/', root), { recursive: true });
mkdirSync(new URL('docs/', root), { recursive: true });
writeFileSync(new URL('public/data/world.json', root), JSON.stringify(world));
writeFileSync(
  new URL('public/data/countries.json', root),
  JSON.stringify({ currencies, countries }),
);

const n = (id) => countries[id].name[0];
const list = (items) => (items.length ? items.map((x) => `- ${x}`).join('\n') : '- ไม่มี');
const byType = (t) => api.currencies.filter((c) => c.type === t).map((c) => c.code);
const table = (head, rows) =>
  [
    `| ${head.join(' | ')} |`,
    `|${'---|'.repeat(head.length)}`,
    ...rows.map((r) => `| ${r.join(' | ')} |`),
  ].join('\n');
writeFileSync(
  new URL('docs/data-review.md', root),
  `# รายการข้อมูลที่ต้องตรวจ

ไฟล์นี้สร้างจาก \`npm run data:build\` อย่าแก้ตรงนี้ ให้แก้ที่ \`scripts/overrides.mjs\`

ข้อมูลต้นทางดึงเมื่อ ${asOf} มี ${Object.keys(countries).length} ประเทศและดินแดน ${matched.length} สกุลเงิน

## สกุลที่ตัดออก

**จับคู่กับประเทศหรือดินแดนไม่ได้ (${unmatched.length})**

${list(unmatched.map((c) => `**${c}** ${O.UNMATCHED[c]}`))}

**คริปโต (${byType('crypto').length}):** ${byType('crypto').join(', ')}

**โลหะ (${byType('metal').length}):** ${byType('metal').join(', ')}

## จุดที่เลือกแทนแหล่งข้อมูล

**ประเทศที่มีหลายสกุล**

${list(Object.entries(O.PRIMARY).map(([id, [code, why]]) => `${n(id)}: สกุลหลัก ${code} สกุลอื่น ${countries[id].also.join(', ')} (${why})`))}

**เมืองหลวงที่มีหลายคำตอบ**

${list(Object.entries(O.CAPITALS).map(([id, [cap, why]]) => `${n(id)}: ${countries[id].capital[0] ?? cap} (${why})`))}

**ไม่แสดงเมืองหลวง** (แถวเวลายังอยู่ ใช้คำว่า "เวลาท้องถิ่น")

${list(Object.entries(O.HIDE_CAPITAL).map(([id, why]) => `${n(id)}: ${why}`))}

**เจ้าของยืนยันแล้ว**

${list(Object.entries(O.CONFIRMED).map(([id, why]) => `${n(id)}: ${why}`))}

**เขตเวลาที่ระบุเอง**

${list(Object.entries(O.TIME_ZONES).map(([id, [tz, why]]) => `${n(id)}: ${tz} (${why})`))}

**แสดงเป็นจุด เพราะไม่มีรูปในแผนที่:** ${O.POINT_ONLY.map(n).join(', ')}

## ข้อมูลที่ขาด

**ไม่มีเมืองหลวง หรือไม่มีชื่ออังกฤษ (ซ่อนแถว):** ${review.capital.join(', ') || 'ไม่มี'}

**ไม่มีเขตเวลา (ซ่อนแถว):** ${review.tz.join(', ') || 'ไม่มี'}

**เมืองหลวงที่ไม่มีชื่อไทย (ใช้ชื่ออังกฤษ):** ${review.capitalTh.join(', ') || 'ไม่มี'}

**สกุลเงินหรือเรต**

${list(review.currency)}

**ธนาคารกลางหรือผู้ออกเงิน**

${list(review.bank)}

## ชื่อไทยของธนาคารกลาง

แก้ชื่อที่ \`BANK_THAI\` ใน \`scripts/overrides.mjs\`

**เจ้าของตรวจแล้ว (${drafts.length})**

${table(['สกุล', 'ไทย', 'อังกฤษ'], drafts)}

**ไม่เคยอยู่ในรายการตรวจ (${otherBanks.length})** ชื่อมาจาก demo หรือ Wikidata โดยตรง

${table(['สกุล', 'ไทย', 'อังกฤษ', 'ที่มา'], otherBanks)}

## น่าสงสัย ควรดูอีกที

**ข้อมูลที่อาจเปลี่ยน**

${list(Object.entries(O.WATCH).map(([id, why]) => `${n(id)}: ${why}`))}

**CLDR กับ Wikidata ไม่ตรงกัน**

${list(mismatch)}

**เวลาห่างจากลองจิจูดของเมืองหลวงเกิน 2 ชั่วโมง** (อาจถูกต้อง เพราะบางประเทศเลือกเขตเวลาเอง)

${list(review.longitude)}
`,
);
console.log(
  `${Object.keys(countries).length} ประเทศและดินแดน, ${matched.length} สกุล, ตัดออก ${unmatched.length}`,
);
