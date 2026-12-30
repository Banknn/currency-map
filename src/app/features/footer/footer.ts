import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { I18nService } from '../../core/i18n.service';
import { SITE } from '../../site';
import { AboutDialog } from '../about-dialog/about-dialog';

@Component({
  selector: 'app-footer',
  imports: [AboutDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './footer.css',
  template: `
    <footer>
      <span class="owner">© {{ year }} Thanaphon Ruchikanchanarat</span>
      <span>
        {{ i18n.t('ratesCredit') }}:
        <a href="https://frankfurter.dev" target="_blank" rel="noopener">Frankfurter</a>
      </span>
      <button
        #aboutButton
        type="button"
        class="link"
        aria-haspopup="dialog"
        (click)="about.open(aboutButton)"
      >
        {{ i18n.t('about') }}
      </button>
      <button
        #reportButton
        type="button"
        class="link"
        aria-haspopup="dialog"
        (click)="report.emit(reportButton)"
      >
        {{ i18n.t('report') }}
      </button>
      @if (site.github) {
        <a [href]="site.github" target="_blank" rel="noopener">GitHub</a>
      }
      @if (site.linkedin) {
        <a [href]="site.linkedin" target="_blank" rel="noopener">LinkedIn</a>
      }
    </footer>
    <app-about-dialog #about />
  `,
})
export class Footer {
  protected readonly i18n = inject(I18nService);
  protected readonly site = inject(SITE);
  protected readonly year = new Date().getFullYear();
  /** ส่งปุ่มที่กดไปด้วย เพื่อคืน focus ให้ตอนปิดฟอร์ม */
  readonly report = output<HTMLElement>();
}
