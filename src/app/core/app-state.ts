import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { formatInput, formatNumber, formatRate, parseAmount } from '../shared/format';
import { CountryService, RateRelation, relationOf } from './country.service';
import { I18nService } from './i18n.service';
import { displayUnit, startAmount, unitPrice } from './rate-math';
import { RatesService } from './rates.service';

/** สิ่งที่ผู้ใช้เลือกอยู่ และค่าที่คำนวณต่อจากนั้น */
@Injectable({ providedIn: 'root' })
export class AppState {
  private readonly countryService = inject(CountryService);
  private readonly rates = inject(RatesService);
  private readonly i18n = inject(I18nService);

  readonly data = this.countryService.data;
  readonly base = signal('THB');

  private readonly selection = signal<{ id: string; currency?: string } | null>(null);
  /** ประเทศที่เลือก ไม่ใช่สกุล เพราะหลายประเทศใช้สกุลเดียวกัน */
  readonly selected = computed(() => this.selection()?.id ?? null);

  readonly snapshot = computed(() => {
    const state = this.rates.state();
    return state.status === 'ready' ? state.snapshot : undefined;
  });
  readonly ratesStatus = computed(() => this.rates.state().status);

  /** จำนวนเงินที่พิมพ์ใช้ได้กับสกุลที่พิมพ์ไว้เท่านั้น เปลี่ยนสกุลแล้วเริ่มที่เลขที่เหมาะกับสกุลใหม่ */
  private readonly typed = signal<{ base: string; text: string } | null>(null);
  readonly amountText = computed(() => {
    const base = this.base();
    const typed = this.typed();
    if (typed?.base === base) return typed.text;
    return formatInput(startAmount(base, this.snapshot()?.table['USD']?.rate));
  });
  readonly amount = computed(() => parseAmount(this.amountText()));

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

  /** currency ระบุเมื่อต้องการดูสกุลอื่นของประเทศที่มีหลายสกุล เช่น บัลบัวของปานามา */
  select(id: string | null, currency?: string): void {
    this.selection.set(id ? { id, currency } : null);
  }

  setAmount(text: string): void {
    this.typed.set({ base: this.base(), text });
  }

  /**
   * สกุลที่ใช้แสดงประเทศนี้ ปกติคือสกุลหลัก
   * ถ้าประเทศเป็นเจ้าของสกุลที่เลือกอยู่ให้ใช้สกุลนั้น เช่น เลือกบัลบัวแล้วปานามาต้องเป็นสีขาว
   */
  currencyOf(id: string): string | undefined {
    const selection = this.selection();
    if (selection?.id === id && selection.currency) return selection.currency;
    const data = this.data();
    const base = this.base();
    return data?.currencies[base]?.home === id ? base : data?.countries[id]?.currency;
  }

  relation(id: string): RateRelation {
    // ระหว่างรอเรต ให้สีแผนที่เหมือนมีเรตไว้ก่อน จะได้ไม่กะพริบตอนเปลี่ยนสกุล
    const waiting = this.ratesStatus() === 'loading';
    const quotes = waiting ? (this.data()?.currencies ?? {}) : (this.snapshot()?.table ?? {});
    return relationOf(this.currencyOf(id), this.base(), quotes);
  }

  /** ชื่อหน่วยเงินในประโยค: ไทยใช้ชื่อ (เยน) อังกฤษใช้รหัส (JPY) */
  unitName(currency: string): string {
    const name = this.data()?.currencies[currency]?.name[0];
    return this.i18n.lang() === 'th' && name ? name : currency;
  }

  /** เช่น "$1 = ฿34.07" หรือ "¥100 = ฿20.93" ไม่มีค่าเมื่อไม่มีเรต */
  rateText(currency: string): string | undefined {
    const data = this.data();
    const rate = this.snapshot()?.table[currency]?.rate;
    if (!data || !rate) return undefined;
    return `${money(data.currencies[currency].symbol, formatNumber(displayUnit(rate)))} = ${money(
      data.currencies[this.base()].symbol,
      formatRate(unitPrice(rate)),
    )}`;
  }
}

/** สัญลักษณ์ที่เป็นตัวอักษร เช่น SGD ต้องเว้นวรรคก่อนตัวเลข */
function money(symbol: string, value: string): string {
  return `${symbol}${/[a-z.]$/i.test(symbol) ? '\u00a0' : ''}${value}`;
}
