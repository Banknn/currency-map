import { Injectable, signal } from '@angular/core';

/** [ไทย, อังกฤษ] */
export type Text = readonly [string, string];
/** ชื่อไทยอาจไม่มี ให้ใช้ชื่ออังกฤษแทน */
export type NameText = readonly [string | null, string];

export interface Country {
  name: Text;
  short?: Text;
  /** ชื่ออื่นที่คนใช้เรียก ใช้ค้นหาเท่านั้น */
  alias?: readonly string[];
  /** สกุลหลัก ไม่มีค่าเมื่อแหล่งข้อมูลไม่มีสกุลเงิน */
  currency?: string;
  /** สกุลอื่นที่ใช้ได้ตามกฎหมาย */
  also?: readonly string[];
  capital?: NameText;
  tz?: string;
  /** จริงเมื่อธนาคารผู้ออกเงินเป็นธนาคารกลางของประเทศนี้ ไม่อย่างนั้นใช้คำว่า "ผู้ออกสกุลเงิน" */
  ownBank?: boolean;
  /** [ลองจิจูด, ละติจูด] ของที่ที่ไม่มีรูปบนแผนที่ */
  point?: readonly [number, number];
}

export interface Currency {
  name: Text;
  symbol: string;
  /** ประเทศหลักของสกุล */
  home: string;
  bank?: NameText;
  /** ผู้ออกเงินที่ไม่ใช่ธนาคารกลาง เช่น ปานามา */
  notCentralBank?: true;
  /** มีเฉพาะสกุลที่ต้องแยกกลุ่มใน dialog คือ EUR และ USD */
  groups?: readonly CurrencyGroup[];
}

export interface CurrencyGroup {
  /** ไม่มีชื่อเมื่อมีกลุ่มเดียว */
  name?: Text;
  ids: readonly string[];
}

export interface CountryData {
  countries: Readonly<Record<string, Country>>;
  currencies: Readonly<Record<string, Currency>>;
}

/** ประเทศนี้เทียบกับสกุลที่เลือกแล้วแสดงแบบไหน */
export type RateRelation = 'base' | 'rate' | 'none';

export function relationOf(
  currency: string | undefined,
  base: string,
  quotes: Readonly<Record<string, unknown>>,
): RateRelation {
  if (!currency) return 'none';
  if (currency === base) return 'base';
  return currency in quotes ? 'rate' : 'none';
}

/** ประเทศที่ใช้สกุลนี้เป็นสกุลหลัก */
export function usersOf(data: CountryData, currency: string): string[] {
  return Object.keys(data.countries).filter((id) => data.countries[id].currency === currency);
}

/** รายชื่อประเทศใน dialog "ใช้สกุลนี้ใน" */
export function currencyGroups(data: CountryData, currency: string): readonly CurrencyGroup[] {
  return data.currencies[currency].groups ?? [{ ids: usersOf(data, currency) }];
}

/** ข้อความลิงก์ "ใช้สกุลนี้ใน" จำนวนนับจากรายชื่อจริงเสมอ */
export function usageLabel(data: CountryData, currency: string): Text {
  const groups = currencyGroups(data, currency);
  const total = groups.reduce((sum, g) => sum + g.ids.length, 0);
  if (currency === 'EUR') {
    const members = groups[0].ids.length;
    const others = total - members;
    return [
      `ยูโรโซน ${members} ประเทศ และอีก ${others} แห่ง`,
      `${members} eurozone countries and ${others} others`,
    ];
  }
  const home = data.countries[data.currencies[currency].home];
  const [th, en] = home.short ?? home.name;
  const others = total - 1;
  if (others < 1) return [th, en];
  return [`${th} และอีก ${others} แห่ง`, `${en} and ${others} other${others > 1 ? 's' : ''}`];
}

@Injectable({ providedIn: 'root' })
export class CountryService {
  private readonly loaded = signal<CountryData | undefined>(undefined);
  private pending?: Promise<CountryData>;

  readonly data = this.loaded.asReadonly();

  /** โหลดครั้งเดียว ถ้าล้มเหลวเรียกใหม่ได้ */
  load(): Promise<CountryData> {
    return (this.pending ??= this.fetchData().catch((error: unknown) => {
      this.pending = undefined;
      throw error;
    }));
  }

  private async fetchData(): Promise<CountryData> {
    const res = await fetch('data/countries.json');
    if (!res.ok) throw new Error(`โหลดข้อมูลประเทศไม่สำเร็จ (${res.status})`);
    const data = (await res.json()) as CountryData;
    this.loaded.set(data);
    return data;
  }
}
