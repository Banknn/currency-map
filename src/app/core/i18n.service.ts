import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';
import { NameText } from './country.service';
import { TEXTS, TextKey } from './texts';

export type Lang = 'th' | 'en';
const STORAGE_KEY = 'lang';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly document = inject(DOCUMENT);
  private readonly current = signal<Lang>(initialLang());

  readonly lang = this.current.asReadonly();
  /** ไทยใช้ปี พ.ศ. ส่วนอังกฤษเรียงวัน เดือน ปี */
  readonly locale = computed(() => (this.lang() === 'th' ? 'th-TH' : 'en-GB'));

  constructor() {
    effect(() => {
      this.document.documentElement.lang = this.lang();
      this.document.title = this.t('title');
    });
  }

  /** เปลี่ยนภาษาและจำไว้ใช้ครั้งหน้า */
  use(lang: Lang): void {
    this.current.set(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // จำไม่ได้ก็ยังสลับภาษาได้
    }
  }

  /** ข้อความจากไฟล์แปล แทนค่า {ชื่อ} ด้วย params */
  t(key: TextKey, params: Record<string, string> = {}): string {
    return this.pick(TEXTS[key]).replace(/\{(\w+)\}/g, (_, name: string) => params[name] ?? '');
  }

  /** เลือกภาษาจากข้อมูลประเทศ ถ้าไม่มีชื่อไทยใช้ชื่ออังกฤษ */
  pick([th, en]: NameText): string {
    return this.lang() === 'th' ? (th ?? en) : en;
  }

  /** วันที่จาก API (YYYY-MM-DD) ไม่ให้เขตเวลาของเครื่องทำให้วันเลื่อน */
  longDate(date: string): string {
    return new Date(`${date}T00:00:00Z`).toLocaleDateString(this.locale(), {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  /** เวลาในเขตเวลาของผู้ใช้ */
  time(at: number): { time: string; zone: string } {
    const zone = new Intl.DateTimeFormat('en-US', { timeZoneName: 'shortOffset' })
      .formatToParts(at)
      .find((p) => p.type === 'timeZoneName');
    return {
      time: new Date(at).toLocaleTimeString(this.locale(), { hour: '2-digit', minute: '2-digit' }),
      zone: zone?.value ?? '',
    };
  }
}

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'th' || saved === 'en') return saved;
  } catch {
    // ใช้ภาษาของ browser แทน
  }
  return navigator.language.toLowerCase().startsWith('th') ? 'th' : 'en';
}
