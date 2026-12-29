import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { AppState } from '../../core/app-state';
import { I18nService } from '../../core/i18n.service';
import { searchCountries } from '../../core/search';

/** ช่องค้นหาแบบ combobox: focus อยู่ที่ช่องพิมพ์ตลอด รายการที่เลือกบอกผ่าน aria-activedescendant */
@Component({
  selector: 'app-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './search.css',
  template: `
    <input
      #box
      type="search"
      role="combobox"
      autocomplete="off"
      aria-autocomplete="list"
      aria-controls="search-hits"
      [placeholder]="i18n.t('findCountry')"
      [attr.aria-label]="i18n.t('findCountry')"
      [attr.aria-expanded]="open()"
      [attr.aria-activedescendant]="open() && hits().length ? 'hit-' + active() : null"
      [value]="query()"
      (input)="query.set(box.value); open.set(true)"
      (focus)="open.set(true)"
      (click)="open.set(true)"
      (blur)="open.set(false)"
      (keydown)="onKey($event)"
    />
    <!-- mousedown: ไม่ให้ช่องค้นหาเสีย focus ก่อนกดเลือก -->
    <ul
      id="search-hits"
      role="listbox"
      [attr.aria-label]="i18n.t('findCountry')"
      [hidden]="!open() || !hits().length"
      (mousedown)="$event.preventDefault()"
    >
      @for (hit of hits(); track hit.id; let i = $index) {
        <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events -- ใช้คีย์บอร์ดผ่านช่องพิมพ์ -->
        <li
          role="option"
          tabindex="-1"
          [id]="'hit-' + i"
          [attr.aria-selected]="i === active()"
          (click)="choose(hit.id)"
        >
          <span>{{ hit.name }}</span>
          <small>{{ hit.note }}</small>
        </li>
      }
    </ul>
    <p class="none" role="status" [hidden]="!open() || hits().length > 0">
      {{ open() && !hits().length ? i18n.t('noMatch') : '' }}
    </p>
  `,
})
export class Search {
  protected readonly i18n = inject(I18nService);
  private readonly state = inject(AppState);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly box = viewChild.required<ElementRef<HTMLInputElement>>('box');

  protected readonly query = signal('');
  protected readonly open = signal(false);

  protected readonly hits = computed(() => {
    const data = this.state.data();
    if (!data || !this.open()) return [];
    return searchCountries(data, this.query(), this.i18n.lang(), (n) => this.i18n.pick(n)).map(
      (id) => ({
        id,
        name: this.i18n.pick(data.countries[id].name),
        note: data.countries[id].currency ?? this.i18n.t('noRate'),
      }),
    );
  });
  /** กลับไปรายการแรกทุกครั้งที่ผลค้นหาเปลี่ยน */
  protected readonly active = linkedSignal({ source: this.hits, computation: () => 0 });

  protected onKey(e: KeyboardEvent): void {
    // Enter ระหว่างพิมพ์ด้วย IME คือการยืนยันตัวอักษร ไม่ใช่การเลือก
    if (e.isComposing) return;
    if (e.key === 'Escape') {
      e.stopPropagation();
      this.query.set('');
      this.open.set(false);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!this.open()) this.open.set(true);
      else this.move(e.key === 'ArrowDown' ? 1 : -1);
    } else if (e.key === 'Enter' && this.open()) {
      const hit = this.hits()[this.active()];
      if (!hit) return;
      e.preventDefault();
      this.choose(hit.id);
    }
  }

  protected choose(id: string): void {
    this.query.set('');
    this.open.set(false);
    this.box().nativeElement.blur();
    this.state.selected.set(id);
  }

  private move(step: number): void {
    const count = this.hits().length;
    if (!count) return;
    this.active.update((i) => (i + step + count) % count);
    this.host.nativeElement
      .querySelector(`#hit-${this.active()}`)
      ?.scrollIntoView({ block: 'nearest' });
  }
}
