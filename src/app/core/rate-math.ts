/** การคำนวณเรตทั้งหมด เป็น pure function ไม่รู้จัก API หรือหน้าจอ */

export interface RateRow {
  date: string;
  quote: string;
  /** จำนวนสกุล quote ที่ได้จาก 1 หน่วยของสกุลหลัก */
  rate: number;
}

/** เรตล่าสุดของสกุลหนึ่ง และเรตของวันก่อนหน้าที่มีข้อมูล */
export interface Quote {
  date: string;
  rate: number;
  prevDate?: string;
  prevRate?: number;
}

export type RateTable = Readonly<Record<string, Quote>>;

/** รวมเรตหลายวันเป็นตารางเดียว แต่ละสกุลใช้วันล่าสุดของตัวเอง เพราะ API ให้คนละวันกันได้ */
export function buildRateTable(rows: readonly RateRow[], allowed: ReadonlySet<string>): RateTable {
  const table: Record<string, Quote> = {};
  const sorted = rows
    .filter((r) => allowed.has(r.quote) && Number.isFinite(r.rate) && r.rate > 0)
    .sort((a, b) => a.date.localeCompare(b.date));
  for (const { quote, date, rate } of sorted) {
    const last = table[quote];
    if (!last) table[quote] = { date, rate };
    else if (last.date === date) table[quote] = { ...last, rate };
    else table[quote] = { date, rate, prevDate: last.date, prevRate: last.rate };
  }
  return table;
}

/** วันล่าสุดในชุดข้อมูล ใช้แสดงที่ส่วนหัว */
export function latestDate(table: RateTable): string | undefined {
  return Object.values(table).reduce<string | undefined>(
    (max, q) => (max === undefined || q.date > max ? q.date : max),
    undefined,
  );
}

export const convert = (amount: number, rate: number): number => amount * rate;

/** เรตกลับด้าน: 1 หน่วยของสกุลปลายทางเป็นเงินสกุลหลักเท่าไร */
export const invert = (rate: number): number => 1 / rate;

/** % เปลี่ยนแปลงจากวันก่อนหน้า ค่าบวกแปลว่าสกุลหลักแลกเงินปลายทางได้มากขึ้น */
export function changePercent(quote: Quote): number | undefined {
  return quote.prevRate === undefined ? undefined : (quote.rate / quote.prevRate - 1) * 100;
}

/** เลื่อนวันที่แบบ YYYY-MM-DD โดยคิดเป็น UTC เพื่อไม่ให้เขตเวลาของเครื่องมีผล */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * ใช้คำว่า "จากเมื่อวาน" ได้หรือไม่ ต้องเป็นวันติดกันจริง และเรตต้องไม่เก่ากว่าเมื่อวาน
 * ไม่อย่างนั้นเรตวันศุกร์ที่ดูวันอาทิตย์จะบอกว่า "จากเมื่อวาน" ทั้งที่เทียบกับวันพฤหัส
 */
export function isSinceYesterday(quote: Quote, today: string): boolean {
  return quote.prevDate === addDays(quote.date, -1) && quote.date >= addDays(today, -1);
}

/** หน่วยที่ทำให้อ่านง่าย เช่น "บาท ต่อ 100 เยน" */
export function displayUnit(rate: number): 1 | 100 | 1000 {
  const price = invert(rate);
  if (price < 0.1) return 1000;
  return price < 1 ? 100 : 1;
}

/** ราคาของ displayUnit หน่วย เป็นเงินสกุลหลัก */
export const unitPrice = (rate: number): number => displayUnit(rate) * invert(rate);

/** จำนวนเงินเริ่มต้นตาม demo */
const START_AMOUNTS: Readonly<Record<string, number>> = {
  THB: 10_000,
  JPY: 50_000,
  KRW: 500_000,
  USD: 1000,
  GBP: 1000,
  EUR: 1000,
};

/** สกุลอื่นใช้เลขกลมที่มีค่าราว 300 ดอลลาร์ จะได้ไม่เริ่มที่ 1,000 เรียลอิหร่านซึ่งแทบไม่มีค่า */
export function startAmount(currency: string, usdRate: number | undefined): number {
  if (START_AMOUNTS[currency]) return START_AMOUNTS[currency];
  if (!usdRate) return 1000;
  const raw = 300 / usdRate;
  const power = 10 ** Math.floor(Math.log10(raw));
  const lead = raw / power;
  return (lead < 2.2 ? 1 : lead < 7 ? 5 : 10) * power;
}
