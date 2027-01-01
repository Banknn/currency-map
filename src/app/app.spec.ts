import { TestBed } from '@angular/core/testing';
import json from '../../public/data/countries.json';
import world from '../../public/data/world.json';
import { App } from './app';
import { AppState } from './core/app-state';
import { SITE } from './site';

// เรตจริงจาก Frankfurter วันที่ 28-29 ธ.ค. 2026 (สกุลหลัก THB) ZAR ทำให้เก่ากว่าสกุลอื่น
const THB_RATES: Record<string, [number, number]> = {
  USD: [0.02938, 0.029395],
  EUR: [0.0275, 0.02754],
  JPY: [4.7688, 4.7825],
  CHF: [0.0232, 0.0232],
  PAB: [0.02938, 0.029395],
  VND: [762.8, 763.9],
  IRR: [59780, 59379],
};
const ratesFor = (base: string) => {
  const inBase = (code: string, day: 0 | 1) =>
    (code === 'THB' ? 1 : THB_RATES[code][day]) / (base === 'THB' ? 1 : THB_RATES[base][day]);
  const rows = ['THB', ...Object.keys(THB_RATES)].flatMap((quote) => [
    { date: '2026-12-28', base, quote, rate: inBase(quote, 0) },
    { date: '2026-12-29', base, quote, rate: inBase(quote, 1) },
  ]);
  return [
    ...rows,
    { date: '2026-12-23', base, quote: 'ZAR', rate: 0.5 },
    { date: '2026-12-26', base, quote: 'ZAR', rate: 0.51 },
  ];
};
const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });

describe('App', () => {
  let ratesDown = false;
  let historyDown = false;
  const historyCalls: string[] = [];

  beforeEach(() => {
    ratesDown = historyDown = false;
    historyCalls.length = 0;
    localStorage.clear();
    localStorage.setItem('lang', 'th');
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-29T18:00:00Z') });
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
      const params = new URL(url).searchParams;
      const base = params.get('base') ?? '';
      if (params.has('group')) {
        historyCalls.push(url);
        if (historyDown) throw new TypeError('offline');
        const quote = params.get('quotes');
        return ok([
          { date: '2025-12-29', base, quote, rate: 5 },
          { date: '2026-06-29', base, quote, rate: 4 },
          { date: '2026-12-28', base, quote, rate: 4.8 },
        ]);
      }
      if (ratesDown) throw new TypeError('offline');
      return ok(ratesFor(base));
    });
    Element.prototype.scrollIntoView = () => undefined;
    // jsdom ยังไม่มี showModal และ show
    HTMLDialogElement.prototype.show ??= HTMLDialogElement.prototype.showModal ??= function (
      this: HTMLDialogElement,
    ) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
      this.open = false;
    };
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  async function open() {
    const fixture = TestBed.createComponent(App);
    const el = fixture.nativeElement as HTMLElement;
    const settle = () =>
      vi.waitFor(async () => {
        await fixture.whenStable();
        expect(el.querySelector('path[data-id=TH]')).toBeTruthy();
        expect(el.querySelector('app-header p')?.textContent).not.toContain('กำลังโหลด');
      });
    await settle();
    const act = async (run: () => void) => {
      run();
      await fixture.whenStable();
    };
    const click = (selector: string) =>
      act(() => {
        const target = el.querySelector(selector);
        if (!target) throw new Error(`ไม่พบ ${selector}`);
        target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      });
    const clickText = (text: string) =>
      act(() => {
        const button = [...el.querySelectorAll('button')].find((b) =>
          b.textContent?.includes(text),
        );
        if (!button) throw new Error(`ไม่พบปุ่ม ${text}`);
        button.click();
      });
    const type = (selector: string, text: string) =>
      act(() => {
        const input = el.querySelector<HTMLInputElement>(selector);
        if (!input) throw new Error(`ไม่พบ ${selector}`);
        input.value = text;
        input.dispatchEvent(new Event('input'));
      });
    const setBase = async (code: string) => {
      await act(() => TestBed.inject(AppState).base.set(code));
      await settle();
    };
    const classOf = (id: string) => el.querySelector(`path[data-id=${id}]`)?.getAttribute('class');
    /** ข้อความที่เห็นในแผง เว้นวรรคระหว่างบล็อกเหมือนที่ตาเห็น */
    const panel = () => {
      const walker = document.createTreeWalker(
        el.querySelector('aside') as HTMLElement,
        NodeFilter.SHOW_TEXT,
      );
      const parts: string[] = [];
      while (walker.nextNode()) parts.push(walker.currentNode.textContent?.trim() ?? '');
      return parts.filter(Boolean).join(' ').replace(/\s+/g, ' ');
    };
    /** แถวข้อมูลประเทศเป็น { หัวข้อ: ค่า } */
    const facts = () =>
      Object.fromEntries(
        [...el.querySelectorAll('dt')].map((dt) => [
          dt.textContent?.trim(),
          (dt.nextElementSibling?.querySelector('.link') ?? dt.nextElementSibling)?.textContent
            ?.trim()
            .replace(/\s+/g, ' '),
        ]),
      );
    return { fixture, el, act, click, clickText, type, setBase, classOf, panel, facts, settle };
  }

  describe('แผนที่และส่วนหัว', () => {
    it('แสดงวันที่ของเรตแยกจากเวลาที่ดึง และป้ายสกุลอันเดียว', async () => {
      const { el, classOf } = await open();
      expect(el.querySelector('h1')?.textContent).toBe('แผนที่ค่าเงินโลก');
      expect(el.querySelector('app-header p')?.textContent).toMatch(
        /^เรตวันที่ 29 ธันวาคม 2569 · ดึงข้อมูลเมื่อ \d\d:\d\d น\. \(GMT.*\)$/,
      );
      expect([...el.querySelectorAll('.tag')].map((t) => t.textContent?.trim())).toEqual(['THB']);
      expect([classOf('TH'), classOf('US'), classOf('BR')]).toEqual(['base', 'rate', 'none']);
    });

    it('ประเทศที่เลือกเด่นที่สุด และประเทศที่ใช้สกุลเดียวกันเด่นรองลงมา', async () => {
      const { click, classOf, panel } = await open();
      await click('path[data-id=DE]');
      expect([classOf('DE'), classOf('FR'), classOf('US')]).toEqual([
        'rate sel',
        'rate bloc',
        'rate',
      ]);
      expect(panel()).toContain('36.31 บาท ต่อ 1 ยูโร');
    });

    it('ค้นหาแล้วกด Enter เลือกประเทศ แม้ประเทศนั้นมีแค่จุดบนแผนที่', async () => {
      const { el, act, type, panel } = await open();
      await type('app-search input', 'gibraltar');
      const input = el.querySelector('app-search input') as HTMLInputElement;
      expect(input.getAttribute('aria-expanded')).toBe('true');
      expect(el.querySelector('[aria-selected=true]')?.textContent).toContain('ยิบรอลตาร์');
      await act(() => input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })));
      expect(panel()).toContain('ยิบรอลตาร์');
      expect(input.value).toBe('');
      expect(el.querySelector('.dot')?.getAttribute('class')).toContain('sel');
    });

    it('สลับภาษาทันที รวมถึงชื่อหน้าและ lang', async () => {
      const { el, click, panel } = await open();
      await click('button[lang=en]');
      expect(document.documentElement.lang).toBe('en');
      expect(document.title).toBe('World currency map');
      expect(el.querySelector('app-header p')?.textContent).toContain('Rates for 29 December 2026');
      expect(panel()).toContain('What your money is worth');
      expect(panel()).toContain('100 JPY = 20.91 THB');
      expect(localStorage.getItem('lang')).toBe('en');
    });
  });

  describe('ภาษาเริ่มต้น', () => {
    it('เป็นอังกฤษแม้ browser เป็นภาษาไทย', async () => {
      localStorage.removeItem('lang');
      vi.spyOn(navigator, 'language', 'get').mockReturnValue('th-TH');
      const { panel } = await open();
      expect(document.documentElement.lang).toBe('en');
      expect(panel()).toContain('What your money is worth');
    });

    it('ใช้ภาษาที่ผู้ใช้เคยเลือก', async () => {
      const { panel } = await open(); // beforeEach จำภาษาไทยไว้
      expect(document.documentElement.lang).toBe('th');
      expect(panel()).toContain('ตอนนี้แลกได้เท่าไร');
    });
  });

  describe('สลับภาษา', () => {
    it('ไม่เสียประเทศที่เลือก จำนวนเงิน ตำแหน่งซูม และกราฟที่เปิดไว้', async () => {
      const { el, click, type, panel, settle } = await open();
      await click('path[data-id=JP]');
      await type('aside input', '2500');
      await click('.zoom button');
      el.querySelector('details')?.setAttribute('open', '');
      await settle();
      const view = () => el.querySelector('svg g')?.getAttribute('transform');
      const before = view();
      await vi.waitFor(() => expect(historyCalls).toHaveLength(1));
      await click('button[lang=en]');
      expect(panel()).toContain('Japan');
      expect(el.querySelector<HTMLInputElement>('aside input')?.value).toBe('2500');
      expect(view()).toBe(before);
      expect(el.querySelector('details')?.open).toBe(true);
      expect(historyCalls).toHaveLength(1);
    });
  });

  describe('footer', () => {
    it('มีเครดิต ปีปัจจุบัน และลิงก์ของเจ้าของ', async () => {
      const { el } = await open();
      const footer = el.querySelector('footer')?.textContent?.replace(/\s+/g, ' ');
      expect(footer).toContain('© 2026 Thanaphon Ruchikanchanarat');
      expect(footer).toContain('อัตราแลกเปลี่ยน: Frankfurter');
      const links = [...el.querySelectorAll<HTMLAnchorElement>('footer a')].map((a) => a.href);
      expect(links).toContain('https://github.com/Banknn/currency-map');
      expect(links).toContain('https://www.linkedin.com/in/thanaphon-ruchikanchanarat-157571302/');
    });

    it('ซ่อนลิงก์ที่ว่างไว้', async () => {
      TestBed.overrideProvider(SITE, {
        useValue: { github: '', linkedin: '', web3formsKey: '', hcaptchaSiteKey: '' },
      });
      const { el } = await open();
      expect(el.querySelector('footer')?.textContent).not.toMatch(/GitHub|LinkedIn/);
    });

    it('หน้าเกี่ยวกับข้อมูลเปิดได้ และบอกว่าเป็นเรตอ้างอิง', async () => {
      const { el, clickText } = await open();
      await clickText('เกี่ยวกับข้อมูล');
      const dialog = el.querySelector('app-about-dialog dialog') as HTMLDialogElement;
      expect(dialog.open).toBe(true);
      expect(dialog.textContent).toContain('ไม่ใช่เรตที่ธนาคารหรือร้านแลกเงินใช้จริง');
      expect(dialog.textContent).toContain('Unicode CLDR');
    });
  });

  describe('ภาพรวม', () => {
    const names = (el: HTMLElement) =>
      [...el.querySelectorAll('app-overview-panel li button > b')].map((b) => b.textContent);

    it('แสดงสกุลยอดนิยมตามลำดับ แล้วขยายเป็นทุกสกุลและพับกลับได้', async () => {
      const { el, clickText } = await open();
      expect(names(el)).toEqual(['สหรัฐฯ', 'ฝรั่งเศส', 'ญี่ปุ่น']); // ที่เหลือไม่มีในเรตจำลอง
      await clickText('ดูทั้งหมด (8 สกุล)');
      expect(names(el)).toHaveLength(8);
      expect(names(el).slice(0, 3)).toEqual(['สหรัฐฯ', 'ฝรั่งเศส', 'ญี่ปุ่น']);
      await clickText('แสดงเฉพาะยอดนิยม');
      expect(names(el)).toHaveLength(3);
    });

    it('ถ้าสกุลที่เลือกอยู่ในรายการยอดนิยม ให้เติม CHF แทน', async () => {
      const { el, setBase } = await open();
      await setBase('JPY');
      expect(names(el)).toEqual(['สหรัฐฯ', 'ฝรั่งเศส', 'สวิตเซอร์แลนด์']);
    });

    it('กดแถวแล้วไปประเทศหลักของสกุล', async () => {
      const { clickText, panel, el } = await open();
      await clickText('ญี่ปุ่น');
      expect(panel()).toContain('20.91 บาท ต่อ 100 เยน 1 บาท = 4.78 เยน');
      expect(document.activeElement).toBe(el.querySelector('aside h2'));
    });

    it.each(['', '0', '-', 'abc'])('จำนวนเงินเป็น "%s": แสดง 0 ไม่ใช่ NaN', async (text) => {
      const { el, type, act, panel } = await open();
      await type('aside input', text);
      expect(panel()).toContain('0 เยน');
      expect(panel()).not.toMatch(/NaN|Infinity|undefined/);
      await act(() => el.querySelector('aside input')?.dispatchEvent(new Event('blur')));
      expect(el.querySelector<HTMLInputElement>('aside input')?.value).toBe('0');
    });

    it('จำนวนเงินใช้ต่อในหน้าประเทศ และเริ่มใหม่เมื่อเปลี่ยนสกุล', async () => {
      const { el, type, clickText, setBase, panel } = await open();
      await type('aside input', '1,234.56');
      await clickText('ญี่ปุ่น');
      expect(el.querySelector('output')?.textContent).toBe('5,904 เยน');
      await setBase('USD');
      expect(el.querySelector<HTMLInputElement>('aside input')?.value).toBe('1,000');
      expect(panel()).not.toContain('NaN');
    });
  });

  describe('หน้าประเทศ', () => {
    it('ประเทศทั่วไป', async () => {
      const { click, facts, panel } = await open();
      await click('path[data-id=JP]');
      expect(facts()).toEqual({
        เวลาที่โตเกียว: '03:00 (GMT+9)',
        เมืองหลวง: 'โตเกียว',
        ธนาคารกลาง: 'ธนาคารกลางญี่ปุ่น (BOJ)',
        ใช้สกุลนี้ใน: 'ญี่ปุ่น',
      });
      expect(panel()).toContain('+0.29% จากเมื่อวาน');
      expect(panel()).toContain('47,825 เยน');
    });

    it('ประเทศที่ใช้สกุลที่เลือกอยู่: ไม่มีเรต ตัวแปลงเงิน หรือกราฟ', async () => {
      const { el, click, facts, panel, setBase } = await open();
      await click('path[data-id=TH]');
      expect(panel()).toContain('นี่คือสกุลเงินที่เลือกอยู่');
      expect(el.querySelector('aside input, output, app-history-chart')).toBeNull();
      expect(panel()).not.toContain('=');
      expect(facts()['ธนาคารกลาง']).toBe('ธนาคารแห่งประเทศไทย');

      // ไม่ใช่ประเทศหลักของสกุลก็ต้องเหมือนกัน
      await setBase('EUR');
      await click('path[data-id=DE]');
      expect(panel()).toContain('นี่คือสกุลเงินที่เลือกอยู่');
      expect(facts()['ผู้ออกสกุลเงิน']).toBe('ธนาคารกลางยุโรป (ECB)');
    });

    it('เอกวาดอร์ใช้เงินของที่อื่น: ใช้คำว่าผู้ออกสกุลเงิน และมีรายชื่อประเทศ', async () => {
      const { el, click, clickText, facts, panel } = await open();
      await click('path[data-id=EC]');
      expect(facts()).toMatchObject({
        ผู้ออกสกุลเงิน: 'ธนาคารกลางสหรัฐ (Fed)',
        ใช้สกุลนี้ใน: 'สหรัฐฯ และอีก 15 แห่ง',
      });
      expect(facts()['ธนาคารกลาง']).toBeUndefined();

      await clickText('สหรัฐฯ และอีก 15 แห่ง');
      const dialog = el.querySelector('dialog') as HTMLDialogElement;
      expect(dialog.open).toBe(true);
      expect(dialog.querySelector('h2')?.textContent).toBe('ประเทศและดินแดนที่ใช้ดอลลาร์สหรัฐ');
      expect([...dialog.querySelectorAll('h3')].map((h) => h.textContent)).toEqual([
        'ประเทศ (8)',
        'ดินแดนของสหรัฐฯ (5)',
        'ดินแดนของสหราชอาณาจักร (3)',
      ]);
      await clickText('ปาเลา');
      expect(dialog.open).toBe(false);
      expect(panel()).toContain('ปาเลา');
    });

    it('Esc ที่กดตอนเปิด dialog ไม่ปิดประเทศที่ดูอยู่', async () => {
      const { el, act, click, clickText, panel } = await open();
      const escape = () =>
        act(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
      document.body.append(el);
      await click('path[data-id=EC]');
      await clickText('และอีก 15 แห่ง');
      await escape();
      expect(panel()).toContain('เอกวาดอร์');
      el.querySelector('dialog')?.close();
      await escape();
      expect(panel()).toContain('ตอนนี้แลกได้เท่าไร');
      el.remove();
    });

    it('ปานามามีสองสกุล: ใช้ดอลลาร์เป็นหลัก และสลับไปดูบัลบัวได้', async () => {
      const { click, clickText, facts, panel, setBase, classOf } = await open();
      await click('path[data-id=PA]');
      expect(panel()).toContain('ดอลลาร์สหรัฐ (USD)');
      expect(facts()['สกุลอื่นที่ใช้']).toBe('บัลบัวปานามา (PAB)');
      await clickText('บัลบัวปานามา (PAB)');
      expect(panel()).toContain('บาท ต่อ 1 บัลบัวปานามา');
      expect(facts()).toMatchObject({
        ผู้ออกสกุลเงิน: 'ธนาคารแห่งชาติปานามา',
        สกุลอื่นที่ใช้: 'ดอลลาร์สหรัฐ (USD)',
      });

      await setBase('PAB');
      expect(classOf('PA')).toContain('base');
      expect(panel()).toContain('นี่คือสกุลเงินที่เลือกอยู่');
    });

    it('ไม่มีเรต: แสดงข้อมูลเท่าที่มี', async () => {
      const { el, click, facts, panel } = await open();
      await click('path[data-id=BR]');
      expect(panel()).toContain('ยังไม่มีเรตของประเทศนี้');
      expect(facts()['เมืองหลวง']).toBe('บราซิเลีย');
      expect(el.querySelector('aside input, output, app-history-chart')).toBeNull();
    });

    it('สกุลค่าน้อยมาก: ใช้หน่วย 1,000 และไม่กลายเป็น 0', async () => {
      const { click, panel, setBase } = await open();
      await click('path[data-id=VN]');
      expect(panel()).toContain('1.31 บาท ต่อ 1,000 ดองเวียดนาม');
      await click('path[data-id=IR]');
      expect(panel()).toContain('0.0168 บาท ต่อ 1,000 เรียลอิหร่าน');
      expect(panel()).toContain('593,790,000 เรียลอิหร่าน');

      await setBase('IRR');
      await click('path[data-id=US]');
      expect(panel()).toContain('2,020,037.42 เรียลอิหร่าน ต่อ 1 ดอลลาร์สหรัฐ');
      expect(panel()).toContain('1,000 เรียลอิหร่าน = 0.000495 ดอลลาร์สหรัฐ');
    });

    it('เรตเก่ากว่าสกุลอื่น: บอกวันที่ และไม่ใช้คำว่าเมื่อวาน', async () => {
      const { click, panel } = await open();
      await click('path[data-id=ZA]');
      expect(panel()).toContain('+2.00% จาก 23 ธ.ค.');
      expect(panel()).toContain('เรตของสกุลนี้เป็นของวันที่ 26 ธันวาคม 2569');
    });

    it('อิสราเอลไม่มีแถวเมืองหลวง และใช้คำว่าเวลาท้องถิ่น', async () => {
      const { click, facts } = await open();
      await click('path[data-id=IL]');
      expect(facts()['เวลาท้องถิ่น']).toBe('20:00 (GMT+2)');
      expect(facts()['เมืองหลวง']).toBeUndefined();
    });
  });

  describe('กราฟ', () => {
    const toggle = (el: HTMLElement, isOpen: boolean) => {
      const details = el.querySelector('details') as HTMLDetailsElement;
      details.open = isOpen;
      details.dispatchEvent(new Event('toggle'));
    };

    it('ดึงข้อมูลเมื่อกดเปิดเท่านั้น และครั้งเดียว', async () => {
      const { el, act, click } = await open();
      await click('path[data-id=JP]');
      expect(historyCalls).toHaveLength(0);
      await act(() => toggle(el, true));
      await vi.waitFor(() => expect(el.querySelector('details svg')).toBeTruthy());
      expect(historyCalls).toHaveLength(1);
      expect(el.querySelector('details svg')?.getAttribute('aria-label')).toContain(
        'กราฟ 100 เยน เทียบ บาท',
      );
      expect(el.querySelector('details text')?.textContent).toBe('ต่ำสุด 20.00  สูงสุด 25.00');
      await act(() => toggle(el, false));
      await act(() => toggle(el, true));
      expect(historyCalls).toHaveLength(1);
      await click('path[data-id=US]');
      expect(el.querySelector('details')?.open).toBe(false);
      expect(historyCalls).toHaveLength(1);
    });

    it('ดึงไม่สำเร็จ: ส่วนอื่นยังใช้ได้ และลองใหม่ได้', async () => {
      historyDown = true;
      const { fixture, el, act, click, type, facts, panel } = await open();
      await click('path[data-id=JP]');
      await act(() => toggle(el, true));
      await vi.waitFor(() => expect(panel()).toContain('โหลดกราฟไม่สำเร็จ'));
      expect(panel()).toContain('20.91 บาท ต่อ 100 เยน');
      expect(facts()['เมืองหลวง']).toBe('โตเกียว');
      await type('aside input', '100');
      expect(el.querySelector('output')?.textContent).toBe('478.25 เยน');

      historyDown = false;
      await click('details .btn');
      await vi.waitFor(async () => {
        await fixture.whenStable();
        expect(el.querySelector('details svg')).toBeTruthy();
      });
      expect(panel()).not.toContain('ไม่สำเร็จ');
    });
  });

  it('API ล่มและไม่มี cache: แผนที่และข้อมูลประเทศยังใช้ได้ และลองใหม่ได้', async () => {
    ratesDown = true;
    const { fixture, el, click, facts, panel } = await open();
    expect(panel()).toContain('โหลดอัตราแลกเปลี่ยนไม่สำเร็จ');
    await click('path[data-id=JP]');
    expect(facts()['เมืองหลวง']).toBe('โตเกียว');
    expect(panel()).not.toContain('ยังไม่มีเรต');
    ratesDown = false;
    await click('.notice button');
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(panel()).toContain('บาท ต่อ 100 เยน');
    });
    expect(el.querySelector('.notice')).toBeNull();
  });
});
