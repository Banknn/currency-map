import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { select } from 'd3-selection';
import 'd3-transition';
import { D3ZoomEvent, ZoomTransform, zoom, zoomIdentity } from 'd3-zoom';
import { AppState } from '../../core/app-state';
import { I18nService } from '../../core/i18n.service';
import {
  MAX_ZOOM,
  MapLayout,
  Point,
  WorldFeatures,
  WorldTopology,
  toFeatures,
} from './map-geometry';
import { MapMarkers } from './map-markers';

const FLY_MS = 750;
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

@Component({
  selector: 'app-world-map',
  imports: [MapMarkers],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './world-map.css',
  templateUrl: './world-map.html',
})
export class WorldMap {
  protected readonly i18n = inject(I18nService);
  private readonly state = inject(AppState);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly svg = viewChild.required<ElementRef<SVGSVGElement>>('svg');
  private readonly land = viewChild.required<ElementRef<SVGGElement>>('land');

  private readonly features = signal<WorldFeatures | undefined>(undefined);
  private readonly box = signal({ width: 0, height: 0 }, { equal: sameSize });
  private readonly hover = signal<{ id: string; x: number; y: number } | undefined>(undefined);
  protected readonly transform = signal<ZoomTransform>(zoomIdentity);
  protected readonly failed = signal(false);
  /** ผู้ใช้เลื่อนหรือซูมเองหลังจากเลือกประเทศล่าสุด */
  private moved = false;

  private readonly points = computed(() => {
    const countries = Object.entries(this.state.data()?.countries ?? {});
    return Object.fromEntries(
      countries.flatMap(([id, c]): [string, Point][] => (c.point ? [[id, c.point]] : [])),
    );
  });
  protected readonly pointIds = computed(() => Object.keys(this.points()));

  protected readonly layout = computed(() => {
    const features = this.features();
    const { width, height } = this.box();
    if (!features || !width || !height || !this.state.data()) return undefined;
    return new MapLayout(features, this.points(), width, height);
  });

  /** class ของแต่ละประเทศ สีบอกแค่ว่าใช้สกุลอะไร ไม่ได้บอกว่าค่าเงินขึ้นหรือลง */
  protected readonly classOf = computed(() => {
    const selected = this.state.selected();
    const currency = selected ? this.state.currencyOf(selected) : undefined;
    return (id: string): string => {
      const relation = this.state.relation(id);
      if (relation === 'base') return 'base';
      if (id === selected) return `${relation} sel`;
      const sameCurrency = currency && this.state.currencyOf(id) === currency;
      return relation === 'rate' && sameCurrency ? 'rate bloc' : relation;
    };
  });

  protected readonly selectedPaths = computed(() => {
    const id = this.state.selected();
    return id ? (this.layout()?.shapes ?? []).filter((s) => s.id === id).map((s) => s.d) : [];
  });

  protected readonly tip = computed(() => {
    const hover = this.hover();
    const country = hover && this.state.data()?.countries[hover.id];
    if (!country) return undefined;
    const { width, height } = this.box();
    const currency = this.state.currencyOf(hover.id);
    const relation = this.state.relation(hover.id);
    const text =
      relation === 'base'
        ? currency
        : relation === 'none'
          ? this.i18n.t('noRate')
          : currency && this.state.rateText(currency);
    return {
      ...hover,
      name: this.i18n.pick(country.name),
      text,
      left: hover.x > width * 0.6,
      up: hover.y > height * 0.7,
    };
  });

  private readonly zoomer = zoom<SVGSVGElement, unknown>()
    .scaleExtent([1, MAX_ZOOM])
    // นิ้วเดียวปล่อยให้หน้าเว็บเลื่อน
    .filter((e: MouseEvent & TouchEvent) => !e.button && (!e.touches || e.touches.length > 1))
    .on('zoom', ({ transform, sourceEvent }: D3ZoomEvent<SVGSVGElement, unknown>) => {
      if (sourceEvent) this.moved = true;
      this.land().nativeElement.setAttribute('transform', transform.toString());
      this.transform.set(transform);
      if (this.hover()) this.hover.set(undefined);
    });

  constructor() {
    void this.loadWorld();
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const svg = this.svg().nativeElement;
      select(svg).call(this.zoomer).on('dblclick.zoom', null);
      // ใช้ listener ตรงๆ เพื่อไม่ให้ Angular ตรวจหน้าใหม่ทุกครั้งที่เมาส์ขยับในทะเล
      svg.addEventListener('pointermove', (e) => this.onPointerMove(e));
      svg.addEventListener('pointerleave', () => this.hover.set(undefined));
      svg.addEventListener('click', (e) => this.onClick(e));

      const observer = new ResizeObserver(([entry]) => {
        const { width, height } = entry.contentRect;
        this.box.set({ width, height });
      });
      observer.observe(this.host.nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });

    let drawn: MapLayout | undefined;
    let shown: string | null = null;
    effect(() => {
      const layout = this.layout();
      const id = this.state.selected();
      if (!layout) return;
      const before = drawn;
      const samePlace = id === shown;
      drawn = layout;
      shown = id;
      // ขนาดแผนที่เปลี่ยน เช่น หมุนจอหรือสลับภาษา: ถ้าผู้ใช้เลื่อนหรือซูมเองไว้ ให้อยู่ที่เดิม
      const keep = before && before !== layout && samePlace && this.moved ? before : undefined;
      if (!keep) this.moved = false;
      untracked(() => this.fly(layout, id, layout !== before, keep));
    });
  }

  protected async loadWorld(): Promise<void> {
    this.failed.set(false);
    try {
      const [res] = await Promise.all([fetch('data/world.json'), this.state.loadCountries()]);
      if (!res.ok) throw new Error(String(res.status));
      this.features.set(toFeatures((await res.json()) as WorldTopology));
    } catch {
      this.failed.set(true);
    }
  }

  protected select(id: string): void {
    this.state.select(id);
  }

  protected zoomBy(factor: number): void {
    this.moved = true;
    const svg = select(this.svg().nativeElement);
    if (reducedMotion()) svg.call(this.zoomer.scaleBy, factor);
    else svg.transition().duration(250).call(this.zoomer.scaleBy, factor);
  }

  private fly(layout: MapLayout, id: string | null, instant: boolean, keep?: MapLayout): void {
    const svg = select(this.svg().nativeElement);
    this.zoomer
      .extent([
        [0, 0],
        [layout.width, layout.height],
      ])
      .translateExtent([
        [0, 0],
        [layout.width, layout.height],
      ]);
    let target = id ? layout.focus(id) : zoomIdentity;
    const center = keep?.centerOf(this.transform());
    if (center) target = layout.centerOn(center, this.transform().k);
    if (instant || reducedMotion()) svg.interrupt().call(this.zoomer.transform, target);
    else svg.transition().duration(FLY_MS).call(this.zoomer.transform, target);
  }

  private onPointerMove(e: PointerEvent): void {
    const id = idAt(e);
    // จอสัมผัสใช้การแตะเลือกประเทศแทน tooltip
    if (e.pointerType !== 'mouse' || e.buttons || !id) {
      if (this.hover()) this.hover.set(undefined);
      return;
    }
    const { left, top } = this.svg().nativeElement.getBoundingClientRect();
    this.hover.set({ id, x: e.clientX - left, y: e.clientY - top });
  }

  private onClick(e: MouseEvent): void {
    const id = idAt(e);
    if (id) this.select(id);
  }
}

const idAt = (e: Event) =>
  (e.target as Element).closest<SVGElement>('[data-id]')?.dataset['id'] ?? undefined;

function sameSize(a: { width: number; height: number }, b: typeof a): boolean {
  return a.width === b.width && a.height === b.height;
}
