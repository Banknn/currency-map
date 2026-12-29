import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { I18nService } from '../core/i18n.service';
import { Quote, changePercent, isSinceYesterday } from '../core/rate-math';
import { formatPercent } from './format';

/** เช่น "+0.30% จากเมื่อวาน" หรือ "−0.35% จาก 26 ธ.ค." ไม่แสดงอะไรเมื่อมีข้อมูลวันเดียว */
@Component({
  selector: 'app-rate-change',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (change(); as c) {
      <small
        ><b [class]="c.tone">{{ c.percent }}</b> {{ c.since }}</small
      >
    }
  `,
})
export class RateChange {
  private readonly i18n = inject(I18nService);
  readonly quote = input.required<Quote>();

  protected readonly change = computed(() => {
    const quote = this.quote();
    const value = changePercent(quote);
    if (value === undefined || !quote.prevDate) return undefined;
    const percent = formatPercent(value);
    return {
      percent,
      tone: percent.startsWith('+') ? 'up' : percent.startsWith('−') ? 'down' : '',
      since: isSinceYesterday(quote, localToday())
        ? this.i18n.t('sinceYesterday')
        : this.i18n.t('since', { date: this.i18n.shortDate(quote.prevDate) }),
    };
  });
}

/** วันนี้ตามเครื่องของผู้ใช้ เพราะคำว่า "เมื่อวาน" เป็นของคนอ่าน */
function localToday(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}
