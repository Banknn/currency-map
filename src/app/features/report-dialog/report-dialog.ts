import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { AppState } from '../../core/app-state';
import { I18nService } from '../../core/i18n.service';
import { TEXTS } from '../../core/texts';
import { Dialog } from '../../shared/dialog';
import { SITE } from '../../site';
import { Captcha } from './captcha';
import { SendResult, sendReport } from './send-report';

const TOPICS = ['topicRate', 'topicMap', 'topicText', 'topicOther'] as const;
type Topic = (typeof TOPICS)[number] | '';

const EMPTY = { topic: '' as Topic, details: '', email: '' };

/** ฟอร์มแจ้งปัญหา ข้อความที่พิมพ์ค้างไว้อยู่จนกว่าจะส่งสำเร็จ แม้ปิดหน้าต่างหรือสลับภาษา */
@Component({
  selector: 'app-report-dialog',
  imports: [Captcha, Dialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './report-dialog.css',
  template: `
    <app-dialog [heading]="i18n.t('report')" [modal]="false">
      @if (status() === 'sent') {
        <p #thanks role="status" tabindex="-1">{{ i18n.t('sent') }}</p>
      } @else {
        @if (!enabled) {
          <p class="off">{{ i18n.t('reportOff') }}</p>
        }
        <form id="report-form" (submit)="submit($event)">
          <fieldset [disabled]="!enabled || status() === 'sending'">
            <label for="report-topic"
              >{{ i18n.t('topic') }} <span aria-hidden="true">*</span></label
            >
            <select
              id="report-topic"
              #topic
              required
              (change)="edit({ topic: asTopic(topic.value) })"
            >
              <option value="" [selected]="!draft().topic">{{ i18n.t('topicPick') }}</option>
              @for (key of topics; track key) {
                <option [value]="key" [selected]="draft().topic === key">{{ i18n.t(key) }}</option>
              }
            </select>

            <label for="report-details"
              >{{ i18n.t('details') }} <span aria-hidden="true">*</span></label
            >
            <textarea
              id="report-details"
              #details
              rows="4"
              maxlength="1000"
              required
              [value]="draft().details"
              (input)="details.setCustomValidity(''); edit({ details: details.value })"
            ></textarea>

            <label for="report-email">{{ i18n.t('email') }}</label>
            <input
              id="report-email"
              #email
              type="email"
              autocomplete="email"
              placeholder="name@example.com"
              [value]="draft().email"
              (input)="edit({ email: email.value })"
            />

            <!-- ช่องดักบอต คนจริงมองไม่เห็น -->
            <input
              #trap
              class="trap"
              type="checkbox"
              name="botcheck"
              tabindex="-1"
              aria-hidden="true"
            />
          </fieldset>
          <p>
            <small>{{ i18n.t('reportContext') }}</small>
          </p>
          <p>
            <small>{{ i18n.t('reportPrivacy') }}</small>
          </p>
          @if (enabled && opened()) {
            <app-captcha [siteKey]="site.hcaptchaSiteKey" [(token)]="token" />
          }
        </form>
        <p class="problem" role="alert">{{ problem() }}</p>
      }
      @if (status() !== 'sent') {
        <button
          action
          type="submit"
          form="report-form"
          class="btn primary"
          [disabled]="!enabled || status() === 'sending'"
        >
          {{ i18n.t(status() === 'sending' ? 'sending' : 'send') }}
        </button>
      }
    </app-dialog>
  `,
})
export class ReportDialog {
  protected readonly i18n = inject(I18nService);
  protected readonly site = inject(SITE);
  private readonly state = inject(AppState);
  private readonly dialog = viewChild.required(Dialog);
  private readonly injector = inject(Injector);
  private readonly thanks = viewChild<ElementRef<HTMLElement>>('thanks');
  private readonly captcha = viewChild(Captcha);
  private readonly trap = viewChild<ElementRef<HTMLInputElement>>('trap');
  private readonly detailsBox = viewChild<ElementRef<HTMLTextAreaElement>>('details');

  protected readonly enabled = !!this.site.web3formsKey;
  protected readonly topics = TOPICS;
  protected readonly draft = signal(EMPTY);
  protected readonly token = signal('');
  protected readonly opened = signal(false);
  protected readonly status = signal<'idle' | 'sending' | 'no-captcha' | SendResult>('idle');

  protected readonly problem = computed(() => {
    switch (this.status()) {
      case 'failed':
        return this.i18n.t('sendFailed');
      case 'too-often':
        return this.i18n.t('sendTooOften');
      case 'no-captcha':
        return this.token() ? '' : this.i18n.t('captchaMissing');
      default:
        return '';
    }
  });

  open(opener: HTMLElement): void {
    if (this.status() === 'sent') this.status.set('idle');
    this.opened.set(true);
    this.dialog().open(opener);
  }

  protected asTopic(value: string): Topic {
    return TOPICS.find((t) => t === value) ?? '';
  }

  protected edit(change: Partial<typeof EMPTY>): void {
    this.draft.update((draft) => ({ ...draft, ...change }));
  }

  protected async submit(e: Event): Promise<void> {
    e.preventDefault();
    const { topic, details, email } = this.draft();
    if (!this.enabled || !topic || this.status() === 'sending') return;
    const box = this.detailsBox()?.nativeElement;
    if (!details.trim()) {
      box?.setCustomValidity(this.i18n.t('detailsMissing'));
      box?.reportValidity();
      return;
    }
    if (!this.token()) {
      this.status.set('no-captcha');
      return;
    }
    const trapped = this.trap()?.nativeElement.checked;
    this.status.set('sending');
    const result = await sendReport({
      access_key: this.site.web3formsKey,
      subject: `${TEXTS.title[0]}: ${TEXTS[topic][0]}`,
      topic: TEXTS[topic][0],
      message: details.trim(),
      ...(email && { email }),
      ...this.context(),
      // เหมือน checkbox ในฟอร์ม HTML ที่เอกสารใช้: ไม่ถูกติ๊กก็ไม่ส่งช่องนี้
      ...(trapped && { botcheck: true }),
      'h-captcha-response': this.token(),
    });
    if (result === 'sent') this.draft.set(EMPTY);
    // รหัส hCaptcha ใช้ซ้ำไม่ได้ ต้องยืนยันใหม่ก่อนลองอีกครั้ง
    this.captcha()?.reset();
    this.token.set('');
    this.status.set(result);
    // ปุ่มที่กดส่งหายไปแล้ว ย้าย focus ไปที่ข้อความ screen reader จะได้อ่านด้วย
    if (result === 'sent')
      afterNextRender(() => this.thanks()?.nativeElement.focus(), { injector: this.injector });
  }

  /** สิ่งที่แนบไปด้วยตามที่บอกไว้ในฟอร์ม ใช้ชื่อไทยเพราะเจ้าของเว็บเป็นคนอ่าน */
  private context(): Record<string, string> {
    const id = this.state.selected();
    const country = id && this.state.data()?.countries[id];
    return {
      currency: this.state.base(),
      country: country ? `${country.name[0] ?? country.name[1]} (${id})` : '-',
      language: this.i18n.lang(),
      screen: `${innerWidth}×${innerHeight}`,
      browser: navigator.userAgent,
    };
  }
}
