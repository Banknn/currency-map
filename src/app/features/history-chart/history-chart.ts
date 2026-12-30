import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { AppState } from '../../core/app-state';
import { I18nService } from '../../core/i18n.service';
import { displayUnit } from '../../core/rate-math';
import { HistoryPoint, RatesService } from '../../core/rates.service';
import { formatNumber, formatRate } from '../../shared/format';
import { CHART_HEIGHT, chartShape, nearest } from './chart-geometry';

type Load = { status: 'idle' | 'loading' | 'error' } | { status: 'ready'; points: HistoryPoint[] };

/** กราฟราคาย้อนหลัง 1 ปี ดึงข้อมูลเมื่อกดเปิดเท่านั้น ถ้าล้มเหลวจะกระทบแค่กล่องนี้ */
@Component({
  selector: 'app-history-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './history-chart.css',
  template: `
    <details (toggle)="onToggle($event)">
      <summary>{{ i18n.t('history') }}</summary>
      @switch (load().status) {
        @case ('loading') {
          <p role="status">{{ i18n.t('historyLoading') }}</p>
        }
        @case ('error') {
          <div class="failed" role="alert">
            <p>{{ i18n.t('historyFailed') }}</p>
            <button type="button" class="btn" (click)="fetch()">{{ i18n.t('retry') }}</button>
          </div>
        }
      }
      @if (chart(); as c) {
        <svg
          role="img"
          [attr.aria-label]="c.label"
          [attr.height]="height"
          (pointermove)="onMove($event)"
          (pointerdown)="onMove($event)"
          (pointerleave)="pointer.set(undefined)"
        >
          <path class="area" [attr.d]="c.area" />
          <path class="line" [attr.d]="c.line" />
          @if (active(); as a) {
            <line y1="20" [attr.y2]="height - 24" [attr.x1]="a.x" [attr.x2]="a.x" />
            <circle r="5" [attr.cx]="a.x" [attr.cy]="a.y" />
          }
          <text y="13">{{ active()?.text ?? c.range }}</text>
          <text [attr.y]="height - 6">{{ c.from }}</text>
          <text class="end" x="100%" [attr.y]="height - 6">{{ c.to }}</text>
        </svg>
      }
    </details>
  `,
})
export class HistoryChart {
  protected readonly i18n = inject(I18nService);
  private readonly state = inject(AppState);
  private readonly rates = inject(RatesService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly base = input.required<string>();
  readonly quote = input.required<string>();

  protected readonly height = CHART_HEIGHT;
  protected readonly load = signal<Load>({ status: 'idle' });
  protected readonly pointer = signal<number | undefined>(undefined);
  private readonly width = signal(0);

  protected readonly chart = computed(() => {
    const load = this.load();
    const width = this.width();
    if (load.status !== 'ready' || !width) return undefined;
    // ใช้หน่วยเดียวกับเรตตัวใหญ่ด้านบน ไม่อย่างนั้นตัวเลขในกราฟจะดูไม่ตรงกัน
    const now = this.state.snapshot()?.table[this.quote()]?.rate ?? load.points.at(-1)?.rate ?? 1;
    const unit = displayUnit(now);
    const points = load.points.map(({ date, rate }) => ({ date, value: unit / rate }));
    const shape = chartShape(points, width);
    const from = this.i18n.shortDate(points[0].date, true);
    const to = this.i18n.shortDate(points[points.length - 1].date, true);
    const range = this.i18n.t('range', {
      low: formatRate(shape.low),
      high: formatRate(shape.high),
    });
    const label = this.i18n.t('chartLabel', {
      quote: `${formatNumber(unit)} ${this.state.unitName(this.quote())}`,
      base: this.state.unitName(this.base()),
      from,
      to,
      first: formatRate(points[0].value),
      last: formatRate(points[points.length - 1].value),
      range,
    });
    return { ...shape, from, to, range, label };
  });

  protected readonly active = computed(() => {
    const chart = this.chart();
    const x = this.pointer();
    if (!chart || x === undefined) return undefined;
    const spot = nearest(chart.spots, x);
    const date = this.i18n.shortDate(spot.date, true);
    return {
      ...spot,
      text: `${date}: ${formatRate(spot.value)} ${this.state.unitName(this.base())}`,
    };
  });

  constructor() {
    const observer = new ResizeObserver(([entry]) => this.width.set(entry.contentRect.width));
    observer.observe(this.host.nativeElement);
    inject(DestroyRef).onDestroy(() => observer.disconnect());
  }

  protected onToggle(e: Event): void {
    const { open } = e.target as HTMLDetailsElement;
    const { status } = this.load();
    if (open && (status === 'idle' || status === 'error')) void this.fetch();
  }

  protected async fetch(): Promise<void> {
    this.load.set({ status: 'loading' });
    try {
      const points = await this.rates.getHistory(this.base(), this.quote());
      this.load.set({ status: 'ready', points });
    } catch {
      this.load.set({ status: 'error' });
    }
  }

  protected onMove(e: PointerEvent): void {
    this.pointer.set(e.clientX - (e.currentTarget as SVGElement).getBoundingClientRect().left);
  }
}
