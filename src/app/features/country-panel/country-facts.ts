import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { AppState } from '../../core/app-state';
import { usageLabel, usersOf } from '../../core/country.service';
import { I18nService } from '../../core/i18n.service';
import { CurrencyUsersDialog } from '../currency-users-dialog/currency-users-dialog';

/** ข้อมูลประเทศ แถวไหนไม่มีข้อมูลก็ไม่แสดงแถวนั้น */
@Component({
  selector: 'app-country-facts',
  imports: [CurrencyUsersDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './country-facts.css',
  template: `
    @if (facts(); as f) {
      <dl>
        @if (time(); as t) {
          <dt>{{ f.timeLabel }}</dt>
          <dd>{{ t.time }} ({{ t.zone }})</dd>
        }
        @if (f.capital) {
          <dt>{{ i18n.t('capital') }}</dt>
          <dd>{{ f.capital }}</dd>
        }
        @if (f.bank) {
          <dt>{{ f.bankLabel }}</dt>
          <dd>{{ f.bank }}</dd>
        }
        @if (f.usage) {
          <dt>{{ i18n.t('usedIn') }}</dt>
          <dd>
            @if (f.shared) {
              <button
                #link
                type="button"
                class="link"
                aria-haspopup="dialog"
                (click)="users.open(link)"
              >
                {{ f.usage }}
              </button>
              <app-currency-users-dialog #users [currency]="f.currency" />
            } @else {
              {{ f.usage }}
            }
          </dd>
        }
        @if (f.also.length) {
          <dt>{{ i18n.t('alsoUses') }}</dt>
          <dd>
            @for (other of f.also; track other.code) {
              <button type="button" class="link" (click)="state.select(id(), other.code)">
                {{ other.text }}
              </button>
            }
          </dd>
        }
      </dl>
    }
  `,
})
export class CountryFacts {
  protected readonly i18n = inject(I18nService);
  protected readonly state = inject(AppState);
  private readonly now = signal(Date.now());
  readonly id = input.required<string>();

  protected readonly facts = computed(() => {
    const data = this.state.data();
    const id = this.id();
    const country = data?.countries[id];
    const code = this.state.currencyOf(id);
    if (!data || !country || !code) return undefined;
    const currency = data.currencies[code];
    const capital = country.capital && this.i18n.pick(country.capital);
    // ownBank หมายถึงธนาคารของสกุลหลัก ถ้าดูสกุลอื่นอยู่ ต้องเป็นเจ้าของสกุลนั้นเท่านั้น
    const own =
      code === country.currency
        ? country.ownBank
        : currency.home === id && !currency.notCentralBank;
    const users = usersOf(data, code).length;
    return {
      currency: code,
      timeLabel: capital ? this.i18n.t('timeIn', { city: capital }) : this.i18n.t('localTime'),
      capital,
      bank: currency.bank && this.i18n.pick(currency.bank),
      bankLabel: this.i18n.t(own ? 'centralBank' : 'issuer'),
      shared: users > 1,
      usage: this.i18n.pick(usageLabel(data, code)),
      also: [country.currency, ...(country.also ?? [])]
        .filter((other): other is string => !!other && other !== code)
        .map((other) => ({
          code: other,
          text: `${this.i18n.pick(data.currencies[other].name)} (${other})`,
        })),
    };
  });

  protected readonly time = computed(() => {
    const tz = this.state.data()?.countries[this.id()]?.tz;
    return tz ? this.i18n.time(this.now(), tz) : undefined;
  });

  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), 10_000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
