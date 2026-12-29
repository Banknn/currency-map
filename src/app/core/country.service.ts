import { Injectable, signal } from '@angular/core';

/** [ไทย, อังกฤษ] */
export type Text = readonly [string, string];
/** ชื่อไทยอาจไม่มี ให้ใช้ชื่ออังกฤษแทน */
export type NameText = readonly [string | null, string];

export interface Country {
  name: Text;
  short?: Text;
  /** สกุลหลัก ไม่มีค่าเมื่อไม่มีสกุลเงิน เช่น แอนตาร์กติกา */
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
  label?: Text;
  groups?: readonly { name: Text; ids: readonly string[] }[];
}

export interface CountryData {
  countries: Readonly<Record<string, Country>>;
  currencies: Readonly<Record<string, Currency>>;
}

/** ประเทศนี้เทียบกับสกุลที่เลือกแล้วแสดงแบบไหน */
export type RateRelation = 'base' | 'rate' | 'none';

export function relationOf(
  country: Country,
  base: string,
  quotes: Readonly<Record<string, unknown>>,
): RateRelation {
  if (!country.currency) return 'none';
  if (country.currency === base) return 'base';
  return country.currency in quotes ? 'rate' : 'none';
}

/** ประเทศที่ใช้สกุลนี้เป็นสกุลหลัก */
export function usersOf(data: CountryData, currency: string): string[] {
  return Object.keys(data.countries).filter((id) => data.countries[id].currency === currency);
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
