import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { AppState } from '../../core/app-state';
import { currencyGroups } from '../../core/country.service';
import { I18nService } from '../../core/i18n.service';
import { Dialog } from '../../shared/dialog';

/** รายชื่อประเทศและดินแดนที่ใช้สกุลเดียวกัน กดชื่อแล้วแผนที่ซูมไป */
@Component({
  selector: 'app-currency-users-dialog',
  imports: [Dialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './currency-users-dialog.css',
  template: `
    <app-dialog [heading]="heading()">
      @for (group of groups(); track $index) {
        <section>
          @if (group.name) {
            <h3>{{ group.name }} ({{ group.items.length }})</h3>
          }
          <ul>
            @for (item of group.items; track item.id) {
              <li>
                <button type="button" (click)="choose(item.id)">{{ item.name }}</button>
              </li>
            }
          </ul>
        </section>
      }
    </app-dialog>
  `,
})
export class CurrencyUsersDialog {
  private readonly i18n = inject(I18nService);
  private readonly state = inject(AppState);
  private readonly dialog = viewChild.required(Dialog);
  readonly currency = input.required<string>();

  protected readonly heading = computed(() => {
    const name = this.state.data()?.currencies[this.currency()].name;
    const text = name ? this.i18n.pick(name) : '';
    // ในประโยคอังกฤษ ชื่อสกุลที่เป็นคำเดียวใช้ตัวเล็ก: "Where the euro is used"
    return this.i18n.t('usersOf', { currency: text === 'Euro' ? 'euro' : text });
  });

  protected readonly groups = computed(() => {
    const data = this.state.data();
    if (!data) return [];
    return currencyGroups(data, this.currency()).map(({ name, ids }) => ({
      name: name && this.i18n.pick(name),
      items: ids
        .map((id) => ({ id, name: this.i18n.pick(data.countries[id].name) }))
        .sort((a, b) => a.name.localeCompare(b.name, this.i18n.lang())),
    }));
  });

  open(): void {
    this.dialog().open();
  }

  protected choose(id: string): void {
    this.dialog().close();
    this.state.select(id);
  }
}
