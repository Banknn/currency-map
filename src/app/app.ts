import {
  DOCUMENT,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import { AppState } from './core/app-state';
import { I18nService } from './core/i18n.service';
import { CountryPanel } from './features/country-panel/country-panel';
import { Footer } from './features/footer/footer';
import { Header } from './features/header/header';
import { OverviewPanel } from './features/overview-panel/overview-panel';
import { ReportDialog } from './features/report-dialog/report-dialog';
import { WorldMap } from './features/world-map/world-map';

@Component({
  selector: 'app-root',
  imports: [CountryPanel, Footer, Header, OverviewPanel, ReportDialog, WorldMap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './app.css',
  templateUrl: './app.html',
  host: { '(document:keydown.escape)': 'onEscape()' },
})
export class App {
  protected readonly i18n = inject(I18nService);
  protected readonly state = inject(AppState);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly map = viewChild.required('map', { read: ElementRef<HTMLElement> });
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');

  /** ประกาศให้ screen reader รู้สั้นๆ ว่าเลือกอะไร แทนที่จะอ่านทั้งแผง */
  protected readonly announcement = computed(() => {
    const id = this.state.selected();
    const country = id && this.state.data()?.countries[id];
    if (!id || !country) return '';
    const currency = this.state.currencyOf(id);
    const rate = currency && this.state.rateText(currency);
    return [this.i18n.pick(country.name), rate].filter(Boolean).join(' ');
  });

  constructor() {
    let last: string | null = null;
    effect(() => {
      const id = this.state.selected();
      if (id === last) return;
      last = id;
      // เลื่อนหลังวาดแผงใหม่ เพราะ Safari หยุดเลื่อนกลางทางเมื่อความสูงของหน้าเปลี่ยน
      afterNextRender(
        () => {
          this.resetPanel();
          if (id) this.showMap();
        },
        { injector: this.injector },
      );
    });
  }

  protected onEscape(): void {
    // Esc ที่ปิด dialog ไม่ควรปิดประเทศที่ดูอยู่ไปด้วย
    if (!this.document.querySelector('dialog[open]')) this.state.select(null);
  }

  /** จอเล็ก: ถ้าเลื่อนลงไปแล้วเลือกประเทศ ให้พากลับขึ้นมาเห็นแผนที่ซูม */
  private showMap(): void {
    const map = this.map().nativeElement;
    if (!matchMedia('(max-width: 860px)').matches || map.getBoundingClientRect().top >= 0) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    map.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  }

  /** เนื้อหาเปลี่ยนทั้งแผง ปุ่มที่เพิ่งกดอาจหายไป จึงย้าย focus ไปหัวข้อใหม่ */
  private resetPanel(): void {
    const panel = this.panel().nativeElement;
    panel.scrollTop = 0;
    panel.querySelector('h2')?.focus({ preventScroll: true });
  }
}
