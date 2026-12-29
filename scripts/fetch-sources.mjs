// ดึงข้อมูลต้นทางจากเน็ตมาเก็บเป็นไฟล์ใน scripts/sources/ เพื่อให้ build-countries.mjs
// ทำงานแบบออฟไลน์และได้ผลเหมือนเดิมทุกครั้ง รันใหม่เมื่ออยากอัปเดตข้อมูลเท่านั้น
//   npm run data:fetch
import { writeFile } from 'node:fs/promises';

const OUT = new URL('./sources/', import.meta.url);
const label = (item, name) =>
  ['en', 'th']
    .map(
      (l) => `OPTIONAL { ${item} rdfs:label ?${name}_${l} FILTER(lang(?${name}_${l}) = "${l}") }`,
    )
    .join('\n');

// ข้ามรายการที่ Wikidata ทำเครื่องหมายว่าเลิกใช้ (deprecated) ประเทศที่ยุบแล้ว และค่าที่มีวันสิ้นสุด
const QUERIES = {
  capitals: `SELECT ?a2 ?rank ?cap ?cap_en ?cap_th ?coord WHERE {
    ?c wdt:P297 ?a2. FILTER NOT EXISTS { ?c wdt:P576 [] }
    ?c p:P36 ?s. ?s ps:P36 ?cap; wikibase:rank ?rank.
    FILTER(?rank != wikibase:DeprecatedRank) FILTER NOT EXISTS { ?s pq:P582 [] }
    OPTIONAL { ?cap wdt:P625 ?coord }
    ${label('?cap', 'cap')} }`,
  centralBanks: `SELECT ?a2 ?rank ?bank ?bank_en ?bank_th WHERE {
    ?c wdt:P297 ?a2. FILTER NOT EXISTS { ?c wdt:P576 [] }
    ?c p:P1304 ?s. ?s ps:P1304 ?bank; wikibase:rank ?rank.
    FILTER(?rank != wikibase:DeprecatedRank) FILTER NOT EXISTS { ?s pq:P582 [] }
    ${label('?bank', 'bank')} }`,
  issuers: `SELECT ?code ?rank ?bank ?bank_en ?bank_th WHERE {
    ?cur wdt:P498 ?code; p:P562 ?s. ?s ps:P562 ?bank; wikibase:rank ?rank.
    FILTER(?rank != wikibase:DeprecatedRank) FILTER NOT EXISTS { ?s pq:P582 [] }
    ${label('?bank', 'bank')} }`,
  // ใช้ตรวจทานกับ CLDR เท่านั้น ไม่ได้ใช้เป็นแหล่งหลัก
  currencies: `SELECT ?a2 ?code WHERE {
    ?c wdt:P297 ?a2. FILTER NOT EXISTS { ?c wdt:P576 [] }
    ?c p:P38 ?s. ?s ps:P38 ?cur; wikibase:rank ?rank. ?cur wdt:P498 ?code.
    FILTER(?rank != wikibase:DeprecatedRank) FILTER NOT EXISTS { ?s pq:P582 [] } }`,
};

async function getJson(url, headers = {}) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'country-data-build-script/1.0', ...headers },
    signal: AbortSignal.timeout(55_000),
  });
  if (!res.ok) throw new Error(`${res.status} ${url.slice(0, 80)}`);
  return res.json();
}

async function wikidata(query) {
  const url = `https://query.wikidata.org/sparql?query=${encodeURIComponent(query)}`;
  const { results } = await getJson(url, { Accept: 'application/sparql-results+json' });
  const rows = results.bindings.map((b) =>
    Object.fromEntries(
      Object.entries(b).map(([k, { value }]) => [k, value.replace(/^http.*[/#]/, '')]),
    ),
  );
  // เรียงให้คงที่ เพื่อให้ diff ใน git อ่านง่ายเวลาอัปเดต
  return [...new Map(rows.map((r) => [JSON.stringify(r), r])).entries()].sort().map(([, r]) => r);
}

const [wd, api] = await Promise.all([
  Promise.all(Object.entries(QUERIES).map(async ([k, q]) => [k, await wikidata(q)])),
  getJson('https://api.frankfurter.dev/v2/currencies'),
]);
const fetched = new Date().toISOString().slice(0, 10);
const save = (name, data) =>
  writeFile(new URL(name, OUT), JSON.stringify({ fetched, ...data }, null, 1) + '\n');

await save('wikidata.json', { license: 'CC0-1.0', ...Object.fromEntries(wd) });
await save('frankfurter-currencies.json', {
  currencies: api.map(({ iso_code, name, type }) => ({ code: iso_code, name, type })),
});
console.log(`บันทึกแล้ว (${fetched})`, wd.map(([k, v]) => `${k} ${v.length}`).join(', '));
