import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { I18nService } from '../core/i18n.service';

let nextId = 0;

/** หน้าต่างซ้อนที่ใช้ <dialog> ของ browser ซึ่งกัก focus และคืน focus ให้ปุ่มที่เปิดอยู่แล้ว */
@Component({
  selector: 'app-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './dialog.css',
  template: `
    <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -- กดฉากหลังเพื่อปิด คีย์บอร์ดใช้ Esc -->
    <dialog #dialog [attr.aria-labelledby]="id" (click)="onBackdrop($event)">
      <div class="body">
        <h2 [id]="id">{{ heading() }}</h2>
        <ng-content />
        <button type="button" class="btn" (click)="close()">{{ i18n.t('close') }}</button>
      </div>
    </dialog>
  `,
})
export class Dialog {
  protected readonly i18n = inject(I18nService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  protected readonly id = `dialog-${nextId++}`;
  readonly heading = input.required<string>();

  open(): void {
    const el = this.dialog().nativeElement;
    el.showModal();
    el.scrollTop = 0;
  }

  close(): void {
    this.dialog().nativeElement.close();
  }

  protected onBackdrop(e: MouseEvent): void {
    if (e.target === this.dialog().nativeElement) this.close();
  }
}
