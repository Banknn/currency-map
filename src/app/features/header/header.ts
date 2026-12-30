import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AppState } from '../../core/app-state';
import { I18nService } from '../../core/i18n.service';
import { RatesService } from '../../core/rates.service';
import { POPULAR } from '../../core/search';
import { Search } from '../search/search';

@Component({
  selector: 'app-header',
  imports: [Search],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './header.css',
  host: { role: 'banner' },
  template: `
    <div class="title">
      <h1>{{ i18n.t('title') }}</h1>
      <p>{{ asOf() }}</p>
    </div>
    <label>
      {{ i18n.t('selectedCurrency') }}
      <select #base (change)="state.base.set(base.value)">
        @for (group of options(); track group.label) {
          <optgroup [label]="group.label">
            @for (o of group.items; track o.code) {
              <option [value]="o.code" [selected]="o.code === state.base()">{{ o.text }}</option>
            }
          </optgroup>
        }
      </select>
    </label>
    <app-search />
    <div class="lang" role="group" [attr.aria-label]="i18n.t('language')">
      <button
        type="button"
        lang="th"
        aria-label="TH ไทย"
        [attr.aria-pressed]="i18n.lang() === 'th'"
        (click)="i18n.use('th')"
      >
        TH
      </button>
      <button
        type="button"
        lang="en"
        aria-label="EN English"
        [attr.aria-pressed]="i18n.lang() === 'en'"
        (click)="i18n.use('en')"
      >
        EN
      </button>
    </div>
  `,
})
export class Header {
  protected readonly i18n = inject(I18nService);
  protected readonly state = inject(AppState);
  private readonly rates = inject(RatesService);

  /** วันที่ของเรตกับเวลาที่ดึงเป็นคนละอย่าง API ไม่ได้บอกเวลาของเรต */
  protected readonly asOf = computed(() => {
    const snapshot = this.state.snapshot();
    if (!snapshot) return this.i18n.t(this.failed() ? 'ratesFailed' : 'ratesLoading');
    const date = this.i18n.t('rateDate', { date: this.i18n.longDate(snapshot.latestDate) });
    return `${date} · ${this.i18n.t('fetchedAt', this.i18n.time(snapshot.fetchedAt))}`;
  });
  private readonly failed = computed(() => this.rates.state().status === 'error');

  protected readonly options = computed(() => {
    const data = this.state.data();
    if (!data) return [];
    const popular = ['THB', ...POPULAR];
    const item = (code: string) => ({
      code,
      text: `${this.i18n.pick(data.currencies[code].name)} (${code})`,
    });
    const rest = Object.keys(data.currencies)
      .filter((code) => !popular.includes(code))
      .map(item)
      .sort((a, b) => a.text.localeCompare(b.text, this.i18n.lang()));
    return [
      { label: this.i18n.t('popular'), items: popular.map(item) },
      { label: this.i18n.t('allCurrencies'), items: rest },
    ];
  });
}
