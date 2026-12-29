import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AppState } from '../core/app-state';
import { I18nService } from '../core/i18n.service';
import { formatInput } from './format';

/** ช่องจำนวนเงินของสกุลที่เลือก ใช้ค่าเดียวกันทั้งหน้าภาพรวมและหน้าประเทศ */
@Component({
  selector: 'app-amount-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    label {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 500;
    }

    input {
      flex: 1;
      width: 100%;
      min-width: 120px;
      min-height: 48px;
      padding: 0 12px;
      border: 1px solid var(--line);
      border-radius: 6px;
      background: var(--bg);
      font-size: 20px;
    }
  `,
  template: `
    <label>
      <span class="sr-only">{{ i18n.t('amount') }}</span>
      <input
        #box
        inputmode="decimal"
        autocomplete="off"
        maxlength="20"
        [value]="state.amountText()"
        (input)="state.setAmount(box.value)"
        (blur)="state.setAmount(format(state.amount()))"
      />
      {{ state.unitName(state.base()) }}
    </label>
  `,
})
export class AmountField {
  protected readonly i18n = inject(I18nService);
  protected readonly state = inject(AppState);
  protected readonly format = formatInput;
}
