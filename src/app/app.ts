import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import { AppState } from './core/app-state';
import { I18nService } from './core/i18n.service';
import { RatesService } from './core/rates.service';
import { Header } from './features/header/header';
import { WorldMap } from './features/world-map/world-map';

@Component({
  selector: 'app-root',
  imports: [Header, WorldMap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './app.css',
  templateUrl: './app.html',
  host: { '(document:keydown.escape)': 'state.selected.set(null)' },
})
export class App {
  protected readonly i18n = inject(I18nService);
  protected readonly state = inject(AppState);
  protected readonly rates = inject(RatesService);
  private readonly map = viewChild.required('map', { read: ElementRef<HTMLElement> });

  /** ข้อมูลย่อของประเทศที่เลือก แผงข้อมูลเต็มทำในเฟส 3 */
  protected readonly summary = computed(() => {
    const id = this.state.selected();
    const data = this.state.data();
    if (!id || !data) return undefined;
    const { name, short, currency } = data.countries[id];
    const relation = this.state.relation(id);
    return {
      name: this.i18n.pick(short ?? name),
      currency: currency && `${this.i18n.pick(data.currencies[currency].name)} (${currency})`,
      text:
        relation === 'base'
          ? this.i18n.t('isBase')
          : relation === 'none'
            ? this.i18n.t('noRateYet')
            : currency && this.state.rateText(currency),
    };
  });

  constructor() {
    // จอเล็ก: ถ้าเลื่อนลงไปแล้วเลือกประเทศ ให้พากลับขึ้นมาเห็นแผนที่ซูม
    effect(() => {
      if (!this.state.selected()) return;
      const map = this.map().nativeElement;
      if (!matchMedia('(max-width: 860px)').matches || map.getBoundingClientRect().top >= 0) return;
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      map.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
    });
  }
}
