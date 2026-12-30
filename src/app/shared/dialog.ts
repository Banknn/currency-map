import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { I18nService } from '../core/i18n.service';

let nextId = 0;

/**
 * หน้าต่างซ้อน ปกติใช้ showModal ของ browser ซึ่งกันไม่ให้ใช้ส่วนอื่นของหน้าอยู่แล้ว
 *
 * modal = false ใช้กับหน้าต่างที่มี hCaptcha เพราะโจทย์ของ hCaptcha ถูกวางไว้ท้าย <body>
 * showModal จะทับและปิดการกดส่วนนั้นไปด้วย จึงปิดเฉพาะส่วนของแอปเอง
 * หน้าต่างแบบนี้ต้องเป็นลูกโดยตรงของ app-root
 */
@Component({
  selector: 'app-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './dialog.css',
  host: { '(window:keydown.escape)': 'onEscape()' },
  template: `
    @if (!modal() && isOpen()) {
      <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -- กดฉากหลังเพื่อปิด คีย์บอร์ดใช้ Esc -->
      <div class="veil" (click)="close()"></div>
    }
    <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -- กดฉากหลังเพื่อปิด คีย์บอร์ดใช้ Esc -->
    <dialog
      #dialog
      [class.loose]="!modal()"
      [attr.aria-modal]="modal() ? null : true"
      [attr.aria-labelledby]="id"
      (click)="onBackdrop($event)"
    >
      <div class="body">
        <h2 [id]="id" tabindex="-1">{{ heading() }}</h2>
        <ng-content />
        <div class="actions">
          <ng-content select="[action]" />
          <button type="button" class="btn" (click)="close()">{{ i18n.t('close') }}</button>
        </div>
      </div>
    </dialog>
  `,
})
export class Dialog {
  protected readonly i18n = inject(I18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  protected readonly id = `dialog-${nextId++}`;
  protected readonly isOpen = signal(false);
  readonly heading = input.required<string>();
  readonly modal = input(true);
  private opener?: HTMLElement;

  /** opener คือปุ่มที่กดเปิด ต้อง focus เองก่อน เพราะ Safari ไม่ focus ปุ่มที่ถูกกด จึงไม่รู้ว่าต้องคืน focus ให้ใคร */
  open(opener: HTMLElement): void {
    opener.focus({ preventScroll: true });
    this.opener = opener;
    const el = this.dialog().nativeElement;
    if (this.modal()) {
      el.showModal();
    } else {
      this.isOpen.set(true);
      this.setRestInert(true);
      el.show();
    }
    el.scrollTop = 0;
  }

  close(): void {
    this.dialog().nativeElement.close();
    if (this.modal() || !this.isOpen()) return;
    this.isOpen.set(false);
    this.setRestInert(false);
    this.opener?.focus({ preventScroll: true });
  }

  protected onBackdrop(e: MouseEvent): void {
    if (this.modal() && e.target === this.dialog().nativeElement) this.close();
  }

  /** แบบ modal browser ปิดให้เอง */
  protected onEscape(): void {
    if (this.isOpen()) this.close();
  }

  private setRestInert(inert: boolean): void {
    const wrapper = this.host.nativeElement.parentElement;
    for (const el of wrapper?.parentElement?.children ?? [])
      if (el !== wrapper) el.toggleAttribute('inert', inert);
  }
}
