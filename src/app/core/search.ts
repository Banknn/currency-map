import { CountryData, NameText } from './country.service';

const LIMIT = 50;

/** สกุลยอดนิยมตามบรีฟ ใช้ทั้งตัวเลือกสกุลและรายการเริ่มต้นของช่องค้นหา */
export const POPULAR = 'USD EUR JPY GBP CNY KRW SGD HKD TWD AUD'.split(' ');

/** ตัดตัวพิมพ์และเครื่องหมายบนอักษรละตินออก (é → e) แต่ไม่แตะสระและวรรณยุกต์ไทย */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
    .replace(/[’ʻ]/g, "'")
    .trim();
}

/** ค่ายิ่งน้อยยิ่งตรง ชื่อประเทศที่ขึ้นต้นด้วยคำค้นมาก่อนการจับคู่ด้วยสกุลเงินเสมอ */
function score(data: CountryData, id: string, query: string): number {
  const { name, short = [], alias = [], currency } = data.countries[id];
  const names = [...name, ...short, ...alias].map(normalize);
  if (names.some((n) => n === query)) return 0;
  if (names.some((n) => n.startsWith(query))) return 1;
  if (currency) {
    const { name: currencyName, home } = data.currencies[currency];
    const other = home === id ? 0 : 1; // ประเทศหลักของสกุลมาก่อนประเทศที่ใช้ร่วม
    if (currency.toLowerCase() === query) return 2 + other;
    if (names.some((n) => n.includes(query))) return 4;
    if (currency.toLowerCase().startsWith(query)) return 5 + other;
    const words = currencyName.map(normalize);
    if (words.some((n) => n.startsWith(query))) return 7 + other;
    if (words.some((n) => n.includes(query))) return 9 + other;
  }
  return names.some((n) => n.includes(query)) ? 4 : Infinity;
}

/**
 * ค้นได้ทั้งชื่อไทย อังกฤษ ชื่อสกุล และรหัสสกุล ไม่ว่าเว็บเปิดภาษาอะไรอยู่
 * คำค้นว่างให้ประเทศหลักของสกุลยอดนิยม
 */
export function searchCountries(
  data: CountryData,
  text: string,
  lang: 'th' | 'en',
  pick: (name: NameText) => string,
): string[] {
  const query = normalize(text);
  if (!query) return POPULAR.map((code) => data.currencies[code]?.home).filter(Boolean);
  return Object.keys(data.countries)
    .map((id) => ({ id, rank: score(data, id, query), label: pick(data.countries[id].name) }))
    .filter((hit) => hit.rank < Infinity)
    .sort((a, b) => a.rank - b.rank || a.label.localeCompare(b.label, lang))
    .slice(0, LIMIT)
    .map((hit) => hit.id);
}
