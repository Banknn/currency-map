import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { AppState } from '../../core/app-state';
import { I18nService } from '../../core/i18n.service';
import { convert, displayUnit, invert, unitPrice } from '../../core/rate-math';
import { AmountField } from '../../shared/amount-field';
import { formatNumber, formatRate } from '../../shared/format';
import { RateChange } from '../../shared/rate-change';
import { HistoryChart } from '../history-chart/history-chart';
import { CountryFacts } from './country-facts';

@Component({
  selector: 'app-country-panel',
  imports: [AmountField, CountryFacts, HistoryChart, RateChange],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './country-panel.css',
  template: `
    <button type="button" class="btn back" (click)="state.select(null)">
      ← {{ i18n.t('wholeWorld') }}
    </button>
    <div>
      <h2 tabindex="-1">{{ name() }}</h2>
      <small>{{ currencyName() }}</small>
    </div>

    @if (relation() === 'base') {
      <p class="box">{{ i18n.t('isBase') }}</p>
    } @else if (rate(); as r) {
      <div>
        <div class="big">{{ r.price }}</div>
        <div>{{ r.per }}</div>
        <div>{{ r.reverse }}</div>
        <app-rate-change [quote]="r.quote" />
        @if (r.older) {
          <small class="older">{{ r.older }}</small>
        }
      </div>
      <div class="box">
        <app-amount-field />
        <output>{{ converted() }}</output>
      </div>
    } @else if (state.ratesStatus() === 'loading') {
      <p>{{ i18n.t('ratesLoading') }}</p>
    } @else if (state.ratesStatus() === 'ready') {
      <p>{{ i18n.t('noRateYet') }}</p>
    }

    <app-country-facts [id]="id()" />

    <!-- สร้างกราฟใหม่เมื่อเปลี่ยนคู่เงิน กราฟจะพับกลับและไม่ดึงข้อมูลจนกว่าจะกดเปิด -->
    @for (pair of chart(); track pair.key) {
      <app-history-chart [base]="pair.base" [quote]="pair.quote" />
    }
  `,
})
export class CountryPanel {
  protected readonly i18n = inject(I18nService);
  protected readonly state = inject(AppState);
  readonly id = input.required<string>();

  private readonly currency = computed(() => this.state.currencyOf(this.id()));
  protected readonly relation = computed(() => this.state.relation(this.id()));

  protected readonly name = computed(() => {
    const country = this.state.data()?.countries[this.id()];
    return country ? this.i18n.pick(country.short ?? country.name) : '';
  });

  protected readonly currencyName = computed(() => {
    const code = this.currency();
    const currency = code && this.state.data()?.currencies[code];
    return currency ? `${this.i18n.pick(currency.name)} (${code})` : '';
  });

  protected readonly rate = computed(() => {
    const code = this.currency();
    const snapshot = this.state.snapshot();
    const quote = code ? snapshot?.table[code] : undefined;
    if (!code || !snapshot || !quote) return undefined;
    const base = this.state.unitName(snapshot.base);
    const unitName = this.state.unitName(code);
    const back = invert(quote.rate);
    const unit = displayUnit(quote.rate);
    return {
      quote,
      price: formatRate(unitPrice(quote.rate)),
      per: this.i18n.t(unit === 1 ? 'perOne' : 'per', {
        base,
        unit: formatNumber(unit),
        quote: unitName,
      }),
      reverse: `${formatNumber(displayUnit(back))} ${base} = ${formatRate(unitPrice(back))} ${unitName}`,
      older:
        quote.date < snapshot.latestDate &&
        this.i18n.t('olderRate', { date: this.i18n.longDate(quote.date) }),
    };
  });

  protected readonly converted = computed(() => {
    const code = this.currency();
    const rate = this.rate()?.quote.rate;
    if (!code || !rate) return '';
    return `${formatNumber(convert(this.state.amount(), rate))} ${this.state.unitName(code)}`;
  });

  protected readonly chart = computed(() => {
    const quote = this.currency();
    const base = this.state.snapshot()?.base;
    return base && quote && this.rate() ? [{ key: `${base}:${quote}`, base, quote }] : [];
  });
}
