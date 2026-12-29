import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { CountryService, RateRelation, relationOf } from './country.service';
import { unitPrice, displayUnit } from './rate-math';
import { RatesService } from './rates.service';
import { formatNumber } from '../shared/format';

/** สิ่งที่ผู้ใช้เลือกอยู่ และค่าที่คำนวณต่อจากนั้น */
@Injectable({ providedIn: 'root' })
export class AppState {
  private readonly countryService = inject(CountryService);
  private readonly rates = inject(RatesService);

  readonly data = this.countryService.data;
  readonly base = signal('THB');
  /** ประเทศที่เลือก ไม่ใช่สกุล เพราะหลายประเทศใช้สกุลเดียวกัน */
  readonly selected = signal<string | null>(null);

  readonly snapshot = computed(() => {
    const state = this.rates.state();
    return state.status === 'ready' ? state.snapshot : undefined;
  });

  constructor() {
    effect(() => {
      const base = this.base();
      untracked(() => void this.rates.load(base));
    });
  }

  loadCountries(): Promise<unknown> {
    return this.countryService.load();
  }

  retryRates(): void {
    void this.rates.load(this.base());
  }

  relation(id: string): RateRelation {
    const country = this.data()?.countries[id];
    if (!country) return 'none';
    // ระหว่างรอเรต ให้สีแผนที่เหมือนมีเรตไว้ก่อน จะได้ไม่กะพริบตอนเปลี่ยนสกุล
    const waiting = this.rates.state().status === 'loading';
    const quotes = waiting ? (this.data()?.currencies ?? {}) : (this.snapshot()?.table ?? {});
    return relationOf(country, this.base(), quotes);
  }

  /** เช่น "$1 = ฿34.07" หรือ "¥100 = ฿20.93" ไม่มีค่าเมื่อไม่มีเรต */
  rateText(currency: string): string | undefined {
    const data = this.data();
    const rate = this.snapshot()?.table[currency]?.rate;
    if (!data || !rate) return undefined;
    return `${money(data.currencies[currency].symbol, displayUnit(rate))} = ${money(
      data.currencies[this.base()].symbol,
      unitPrice(rate),
    )}`;
  }
}

/** สัญลักษณ์ที่เป็นตัวอักษร เช่น SGD ต้องเว้นวรรคก่อนตัวเลข */
function money(symbol: string, value: number): string {
  return `${symbol}${/[a-z.]$/i.test(symbol) ? '\u00a0' : ''}${formatNumber(value)}`;
}
