import { TestBed } from '@angular/core/testing';
import json from '../../public/data/countries.json';
import world from '../../public/data/world.json';
import { App } from './app';

const rates = [
  { date: '2026-12-28', base: 'THB', quote: 'USD', rate: 0.0293 },
  { date: '2026-12-29', base: 'THB', quote: 'USD', rate: 0.02935 },
  { date: '2026-12-29', base: 'THB', quote: 'EUR', rate: 0.0275 },
];
const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });

describe('App', () => {
  let ratesDown = false;

  beforeEach(() => {
    ratesDown = false;
    localStorage.clear();
    localStorage.setItem('lang', 'th');
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(private readonly run: (entries: unknown[]) => void) {}
        observe() {
          this.run([{ contentRect: { width: 890, height: 625 } }]);
        }
        disconnect() {
          // ไม่มีอะไรต้องเก็บ
        }
      },
    );
    vi.stubGlobal('fetch', async (url: string) => {
      if (url.endsWith('countries.json')) return ok(json);
      if (url.endsWith('world.json')) return ok(world);
      if (ratesDown) throw new TypeError('offline');
      return ok(rates);
    });
    Element.prototype.scrollIntoView = () => undefined;
  });
  afterEach(() => vi.unstubAllGlobals());

  async function open() {
    const fixture = TestBed.createComponent(App);
    const el = fixture.nativeElement as HTMLElement;
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(el.querySelector('path[data-id=TH]')).toBeTruthy();
      expect(el.querySelector('app-header p')?.textContent).not.toContain('กำลังโหลด');
    });
    const click = async (selector: string) => {
      el.querySelector(selector)?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await fixture.whenStable();
    };
    const classOf = (id: string) => el.querySelector(`path[data-id=${id}]`)?.getAttribute('class');
    const panel = () => el.querySelector('aside')?.textContent;
    return { fixture, el, click, classOf, panel };
  }

  it('แสดงวันที่ของเรตแยกจากเวลาที่ดึง และป้ายสกุลอันเดียว', async () => {
    const { el, classOf } = await open();
    expect(el.querySelector('h1')?.textContent).toBe('แผนที่ค่าเงินโลก');
    expect(el.querySelector('app-header p')?.textContent).toMatch(
      /^เรตวันที่ 29 ธันวาคม 2569 · ดึงข้อมูลเมื่อ \d\d:\d\d น\. \(GMT.*\)$/,
    );
    expect([...el.querySelectorAll('.tag')].map((t) => t.textContent?.trim())).toEqual(['THB']);
    expect([classOf('TH'), classOf('US'), classOf('JP')]).toEqual(['base', 'rate', 'none']);
  });

  it('เลือกประเทศ: เด่นที่สุด และประเทศที่ใช้สกุลเดียวกันเด่นรองลงมา', async () => {
    const { click, classOf, panel } = await open();
    await click('path[data-id=DE]');
    expect([classOf('DE'), classOf('FR'), classOf('US')]).toEqual([
      'rate sel',
      'rate bloc',
      'rate',
    ]);
    expect(panel()).toContain('€1 = ฿36.36');
  });

  it('เลือกประเทศที่ใช้สกุลที่เลือกอยู่: ไม่แสดงเรต', async () => {
    const { click, panel } = await open();
    await click('path[data-id=TH]');
    expect(panel()).toContain('นี่คือสกุลเงินที่เลือกอยู่');
    expect(panel()).not.toContain('=');
  });

  it('ค้นหาแล้วกด Enter เลือกประเทศ แม้ประเทศนั้นมีแค่จุดบนแผนที่', async () => {
    const { fixture, el, panel } = await open();
    const input = el.querySelector('input') as HTMLInputElement;
    input.value = 'gibraltar';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(el.querySelector('[aria-selected=true]')?.textContent).toContain('ยิบรอลตาร์');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await fixture.whenStable();
    expect(panel()).toContain('ยิบรอลตาร์');
    expect(input.value).toBe('');
    expect(el.querySelector('.dot')?.getAttribute('class')).toContain('sel');
  });

  it('API ล่มและไม่มี cache: แผนที่ยังใช้ได้ และลองใหม่ได้', async () => {
    ratesDown = true;
    const { fixture, el, click, panel } = await open();
    expect(panel()).toContain('โหลดอัตราแลกเปลี่ยนไม่สำเร็จ');
    await click('path[data-id=JP]');
    expect(panel()).toContain('ญี่ปุ่น');
    ratesDown = false;
    await click('aside button');
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(panel()).not.toContain('ไม่สำเร็จ');
    });
    expect(el.querySelector('path[data-id=US]')?.getAttribute('class')).toBe('rate');
  });

  it('สลับภาษาทันที รวมถึงชื่อหน้าและ lang', async () => {
    const { fixture, el } = await open();
    (el.querySelector('button[lang=en]') as HTMLElement).click();
    await fixture.whenStable();
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('World currency map');
    expect(el.querySelector('app-header p')?.textContent).toContain('Rates for 29 December 2026');
    expect(localStorage.getItem('lang')).toBe('en');
  });
});
