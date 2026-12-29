import {
  ChangeDetectionStrategy,
  Component,
  Signal,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { ZoomTransform } from 'd3-zoom';
import { AppState } from '../../core/app-state';
import { MapLayout, size } from './map-geometry';

/** ระยะเลื่อนป้ายจากตัวประเทศ (px) ค่าเฉพาะบางสกุลมาจาก demo เพื่อไม่ให้ทับเพื่อนบ้าน */
const TAG_OFFSET: Readonly<Record<string, readonly [number, number]>> = {
  EUR: [-44, 44],
  GBP: [-50, -22],
  JPY: [14, 34],
  KRW: [-44, -34],
};
const DEFAULT_OFFSET = [-46, 34] as const;
const RING_BELOW = 22;

/**
 * สิ่งที่ขนาดคงที่ไม่ว่าจะซูมเท่าไร: ป้ายสกุล วงกลมชี้ประเทศเล็ก และจุดของที่ที่ไม่มีรูป
 * แยกเป็น component เพื่อให้การซูมแต่ละเฟรมอัปเดตแค่ส่วนนี้ ไม่ไปตรวจประเทศทั้งหมดใหม่
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector -- ต้องเป็น <g> จึงจะอยู่ใน svg ได้
  selector: 'g[appMapMarkers]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './map-markers.css',
  template: `
    @for (dot of dots(); track dot.id) {
      <svg:circle
        [attr.r]="dotSize()"
        [attr.class]="'dot ' + classOf()(dot.id)"
        [attr.data-id]="dot.id"
        [attr.cx]="dot.x"
        [attr.cy]="dot.y"
      />
    }
    @if (ring(); as r) {
      <svg:circle class="ring" r="15" [attr.cx]="r[0]" [attr.cy]="r[1]" />
    }
    @if (tag(); as t) {
      <svg:g
        class="tag"
        [attr.transform]="'translate(' + t.x + ',' + t.y + ')'"
        (click)="picked.emit(t.home)"
      >
        <svg:line [attr.x2]="t.dx" [attr.y2]="t.dy" />
        <svg:rect rx="4" y="-12" height="24" [attr.x]="-t.width / 2" [attr.width]="t.width" />
        <svg:text dy="5">{{ t.code }}</svg:text>
      </svg:g>
    }
  `,
})
export class MapMarkers {
  private readonly state = inject(AppState);

  readonly layout = input.required<MapLayout>();
  /** ส่งตัว signal มา ไม่ใช่ค่า เพื่อให้ component แม่ไม่ต้องอัปเดตตามทุกเฟรม */
  readonly transform = input.required<Signal<ZoomTransform>>();
  readonly pointIds = input.required<readonly string[]>();
  readonly classOf = input.required<(id: string) => string>();
  readonly picked = output<string>();

  protected readonly dots = computed(() =>
    this.pointIds().flatMap((id) => {
      const at = this.place(id);
      return at ? [{ id, x: at[0], y: at[1] }] : [];
    }),
  );

  /** เล็กเมื่อดูทั้งโลก ไม่ให้ทับประเทศข้างๆ */
  protected readonly dotSize = computed(() => Math.min(5, 1.5 + this.transform()().k / 2));

  protected readonly ring = computed(() => {
    const id = this.state.selected();
    const box = id && this.layout().mainland(id)?.box;
    if (!id || !box || size(box) * this.transform()().k >= RING_BELOW) return undefined;
    return this.place(id);
  });

  protected readonly tag = computed(() => {
    const code = this.state.base();
    const home = this.state.data()?.currencies[code]?.home;
    const box = home && this.layout().mainland(home)?.box;
    const at = home && this.place(home);
    if (!home || !box || !at) return undefined;
    const width = code.length * 7.6 + 14;
    // ประเทศใหญ่พอให้ป้ายวางทับได้ เช่น สหรัฐฯ ไม่ต้องมีเส้นโยง
    const [[x0, y0], [x1, y1]] = box;
    const roomy = x1 - x0 > width * 1.5 && y1 - y0 > 40;
    const [ox, oy] = roomy ? [0, 0] : (TAG_OFFSET[code] ?? DEFAULT_OFFSET);
    let x = at[0] + ox;
    // ถ้าประเทศยังอยู่ในจอ อย่าให้ป้ายหลุดขอบ
    if (at[0] > 0 && at[0] < this.layout().width) {
      const edge = width / 2 + 4;
      x = Math.max(edge, Math.min(this.layout().width - edge, x));
    }
    return { code, home, width, x, y: at[1] + oy, dx: at[0] - x, dy: -oy };
  });

  private place(id: string): [number, number] | undefined {
    const land = this.layout().mainland(id);
    return land && this.transform()().apply([...land.anchor]);
  }
}
