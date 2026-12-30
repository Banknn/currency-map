import { ChangeDetectionStrategy, Component, inject, viewChild } from '@angular/core';
import { I18nService } from '../../core/i18n.service';
import { Dialog } from '../../shared/dialog';

@Component({
  selector: 'app-about-dialog',
  imports: [Dialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './about-dialog.css',
  template: `
    <app-dialog [heading]="i18n.t('about')">
      <p>{{ i18n.t('aboutRates') }}</p>
      <p>{{ i18n.t('aboutService') }}</p>
      <p>{{ i18n.t('aboutBorders') }}</p>
      <div>
        <h3>{{ i18n.t('sources') }}</h3>
        <ul>
          @for (source of sources; track source.label) {
            <li>
              {{ i18n.t(source.label) }}:
              @for (item of source.items; track item.name; let last = $last) {
                <a [href]="item.url" target="_blank" rel="noopener">{{ item.name }}</a>
                @if (item.licence) {
                  ({{ item.licence === 'publicDomain' ? i18n.t('publicDomain') : item.licence }})
                }
                @if (!last) {
                  ·
                }
              }
            </li>
          }
        </ul>
      </div>
      <p>
        <a href="licences.txt" target="_blank">{{ i18n.t('fullLicences') }}</a>
      </p>
    </app-dialog>
  `,
})
export class AboutDialog {
  protected readonly i18n = inject(I18nService);
  private readonly dialog = viewChild.required(Dialog);

  /** เฉพาะสิ่งที่อยู่ในเว็บจริง ไม่รวมเครื่องมือที่ใช้ตอนพัฒนา */
  protected readonly sources: readonly {
    label: 'ratesCredit' | 'map' | 'countryData' | 'libraries' | 'typeface';
    items: readonly { name: string; url: string; licence?: string }[];
  }[] = [
    { label: 'ratesCredit', items: [{ name: 'Frankfurter', url: 'https://frankfurter.dev' }] },
    {
      label: 'map',
      items: [
        {
          name: 'Natural Earth',
          url: 'https://www.naturalearthdata.com',
          licence: 'publicDomain',
        },
        { name: 'world-atlas', url: 'https://github.com/topojson/world-atlas', licence: 'ISC' },
      ],
    },
    {
      label: 'countryData',
      items: [
        { name: 'Unicode CLDR', url: 'https://cldr.unicode.org', licence: 'Unicode-3.0' },
        { name: 'Wikidata', url: 'https://www.wikidata.org', licence: 'CC0' },
        {
          name: 'countries-and-timezones',
          url: 'https://github.com/manuelmhtr/countries-and-timezones',
          licence: 'MIT',
        },
        {
          name: 'i18n-iso-countries',
          url: 'https://github.com/michaelwittig/node-i18n-iso-countries',
          licence: 'MIT',
        },
      ],
    },
    {
      label: 'libraries',
      items: [
        { name: 'Angular', url: 'https://angular.dev', licence: 'MIT' },
        { name: 'D3', url: 'https://d3js.org', licence: 'ISC, BSD-3-Clause' },
        { name: 'TopoJSON', url: 'https://github.com/topojson/topojson-client', licence: 'ISC' },
        { name: 'RxJS', url: 'https://rxjs.dev', licence: 'Apache-2.0' },
      ],
    },
    {
      label: 'typeface',
      items: [
        { name: 'Anuphan', url: 'https://github.com/cadsondemak/Anuphan', licence: 'OFL-1.1' },
      ],
    },
  ];

  open(opener: HTMLElement): void {
    this.dialog().open(opener);
  }
}
