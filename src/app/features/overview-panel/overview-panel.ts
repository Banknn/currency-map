import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AppState } from '../../core/app-state';
import { I18nService } from '../../core/i18n.service';
import { convert, displayUnit, unitPrice } from '../../core/rate-math';
import { POPULAR } from '../../core/search';
import { AmountField } from '../../shared/amount-field';
import { formatNumber, formatRate } from '../../shared/format';
import { RateChange } from '../../shared/rate-change';

@Component({
  selector: 'app-overview-panel',
  imports: [AmountField, RateChange],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './overview-panel.css',
  template: `
    <h2 tabindex="-1">{{ i18n.t('now') }}</h2>
    @if (state.snapshot()) {
      <app-amount-field />
      <ul>
        @for (row of rows(); track row.code) {
          <li>
            <button type="button" (click)="state.select(row.home, row.code)">
              <b>{{ row.name }}</b>
              <span>{{ row.amount }}</span>
              <small>{{ row.unit }}</small>
              <app-rate-change [quote]="row.quote" />
            </button>
          </li>
        }
      </ul>
      <button
        type="button"
        class="btn"
        [attr.aria-expanded]="expanded()"
        (click)="expanded.set(!expanded())"
      >
        {{ expanded() ? i18n.t('showPopular') : i18n.t('showAll', { count: count() }) }}
      </button>
    } @else if (state.ratesStatus() !== 'error') {
      <p>{{ i18n.t('ratesLoading') }}</p>
    }
  `,
})
export class OverviewPanel {
  protected readonly i18n = inject(I18nService);
  protected readonly state = inject(AppState);
  protected readonly expanded = signal(false);

  private readonly popular = computed(() => {
    const base = this.state.base();
    return POPULAR.includes(base) ? POPULAR.map((c) => (c === base ? 'CHF' : c)) : POPULAR;
  });

  protected readonly count = computed(() =>
    String(Object.keys(this.state.snapshot()?.table ?? {}).length),
  );

  /** ยอดนิยมก่อนเสมอ แล้วตามด้วยสกุลที่เหลือเรียงตามชื่อประเทศ */
  private readonly listed = computed(() => {
    const data = this.state.data();
    const table = this.state.snapshot()?.table;
    if (!data || !table) return [];
    const item = (code: string) => {
      const { home } = data.currencies[code];
      const { name, short } = data.countries[home];
      return { code, home, name: this.i18n.pick(short ?? name), quote: table[code] };
    };
    const popular = this.popular().filter((code) => table[code]);
    if (!this.expanded()) return popular.map(item);
    const rest = Object.keys(table)
      .filter((code) => !popular.includes(code))
      .map(item)
      .sort((a, b) => a.name.localeCompare(b.name, this.i18n.lang()));
    return [...popular.map(item), ...rest];
  });

  protected readonly rows = computed(() => {
    const amount = this.state.amount();
    const baseName = this.state.unitName(this.state.base());
    return this.listed().map((row) => {
      const { rate } = row.quote;
      const unit = this.state.unitName(row.code);
      return {
        ...row,
        amount: `${formatNumber(convert(amount, rate))} ${unit}`,
        unit: `${formatNumber(displayUnit(rate))} ${unit} = ${formatRate(unitPrice(rate))} ${baseName}`,
      };
    });
  });
}
