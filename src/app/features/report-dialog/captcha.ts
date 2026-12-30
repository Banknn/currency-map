import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { I18nService, Lang } from '../../core/i18n.service';

/** เฉพาะส่วนที่ใช้ของ https://docs.hcaptcha.com/configuration */
interface HCaptcha {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  reset(id: string): void;
}
type HCaptchaWindow = Window & { hcaptcha?: HCaptcha; onHCaptchaLoad?: () => void };

const SCRIPT =
  'https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=off&onload=onHCaptchaLoad';
/** กล่องปกติของ hCaptcha กว้างราวนี้ จอแคบกว่านั้นใช้แบบเล็ก */
const NORMAL_WIDTH = 304;

let loading: Promise<HCaptcha> | undefined;

/** โหลดสคริปต์เมื่อเปิดฟอร์มเท่านั้น คนที่ไม่ได้แจ้งปัญหาจึงไม่ถูกส่งข้อมูลไป hCaptcha */
function loadHCaptcha(document: Document): Promise<HCaptcha> {
  loading ??= new Promise<HCaptcha>((resolve, reject) => {
    const win = document.defaultView as HCaptchaWindow;
    const script = document.createElement('script');
    const fail = () => {
      script.remove();
      loading = undefined;
      reject(new Error('hCaptcha ไม่โหลด'));
    };
    win.onHCaptchaLoad = () => (win.hcaptcha ? resolve(win.hcaptcha) : fail());
    script.src = SCRIPT;
    script.async = true;
    script.onerror = fail;
    document.head.append(script);
  });
  return loading;
}

@Component({
  selector: 'app-captcha',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
      min-height: 78px;
    }

    .failed {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .failed .btn {
      flex: none;
    }
  `,
  template: `
    <div #slot></div>
    @if (failed()) {
      <div class="failed" role="alert">
        <p>{{ i18n.t('captchaFailed') }}</p>
        <button type="button" class="btn" (click)="show(i18n.lang())">{{ i18n.t('retry') }}</button>
      </div>
    }
  `,
})
export class Captcha {
  protected readonly i18n = inject(I18nService);
  private readonly document = inject(DOCUMENT);
  private readonly slot = viewChild.required<ElementRef<HTMLElement>>('slot');
  readonly siteKey = input.required<string>();
  /** รหัสยืนยันจาก hCaptcha ใช้ได้ครั้งเดียวและหมดอายุเอง ว่างแปลว่ายังไม่ได้ยืนยัน */
  readonly token = model('');
  protected readonly failed = signal(false);
  private widget?: { id: string; api: HCaptcha };

  constructor() {
    effect(() => {
      const lang = this.i18n.lang();
      // ยืนยันแล้วไม่ต้องวาดใหม่ จะได้ไม่ต้องยืนยันซ้ำเพราะสลับภาษา
      untracked(() => {
        if (!this.token()) void this.show(lang);
      });
    });
  }

  reset(): void {
    this.token.set('');
    this.widget?.api.reset(this.widget.id);
  }

  protected async show(lang: Lang): Promise<void> {
    this.failed.set(false);
    try {
      const api = await loadHCaptcha(this.document);
      if (lang !== this.i18n.lang()) return;
      const slot = this.slot().nativeElement;
      const box = this.document.createElement('div');
      slot.replaceChildren(box);
      const clear = () => this.token.set('');
      const id = api.render(box, {
        sitekey: this.siteKey(),
        hl: lang,
        theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
        size: slot.clientWidth < NORMAL_WIDTH ? 'compact' : 'normal',
        callback: (token: string) => this.token.set(token),
        'expired-callback': clear,
        'error-callback': clear,
      });
      this.widget = { id, api };
    } catch {
      this.failed.set(true);
    }
  }
}
