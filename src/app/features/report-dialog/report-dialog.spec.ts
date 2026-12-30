import { Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { I18nService } from '../../core/i18n.service';
import { SITE } from '../../site';
import { ReportDialog } from './report-dialog';

@Component({
  imports: [ReportDialog],
  template: `<main><button #opener type="button">เปิด</button></main>
    <app-report-dialog />`,
})
class Host {
  readonly report = viewChild.required(ReportDialog);
}

describe('ฟอร์มแจ้งปัญหา', () => {
  let calls: { url: string; body: Record<string, unknown> }[];
  let answer: () => Promise<unknown>;
  let solve: ((token: string) => void) | undefined;
  let resets: number;
  const reply = (status: number, body: unknown) => async () => ({
    ok: status < 400,
    status,
    json: async () => body,
  });

  beforeEach(() => {
    calls = [];
    resets = 0;
    solve = undefined;
    localStorage.clear();
    localStorage.setItem('lang', 'th');
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    vi.stubGlobal('fetch', (url: string, init: RequestInit) => {
      calls.push({ url, body: JSON.parse(init.body as string) });
      return answer();
    });
    // แทนสคริปต์ของ hCaptcha: "โหลด" เสร็จทันทีเมื่อถูกใส่ในหน้า
    const append = document.head.append.bind(document.head);
    vi.spyOn(document.head, 'append').mockImplementation((...nodes) => {
      const win = window as unknown as Record<string, unknown>;
      const script = nodes[0];
      if (!(script instanceof HTMLScriptElement)) return append(...nodes);
      win['hcaptcha'] = {
        render: (_: unknown, options: { callback: (token: string) => void }) => {
          solve = options.callback;
          return 'w1';
        },
        reset: () => resets++,
      };
      queueMicrotask(() => (win['onHCaptchaLoad'] as () => void)());
    });
    HTMLDialogElement.prototype.show ??= function (this: HTMLDialogElement) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
      this.open = false;
    };
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  async function open(web3formsKey = 'test-key') {
    TestBed.overrideProvider(SITE, {
      useValue: { github: '', linkedin: '', web3formsKey, hcaptchaSiteKey: 'site-key' },
    });
    const fixture = TestBed.createComponent(Host);
    const el = fixture.nativeElement as HTMLElement;
    document.body.append(el);
    await fixture.whenStable();
    const find = <T extends HTMLElement>(selector: string) => {
      const found = el.querySelector<T>(selector);
      if (!found) throw new Error(`ไม่พบ ${selector}`);
      return found;
    };
    const act = async (run: () => void) => {
      run();
      await fixture.whenStable();
    };
    const opener = find('main button');
    await act(() => fixture.componentInstance.report().open(opener));
    const fill = async (topic: string, details: string, email = '') => {
      await act(() => {
        find<HTMLSelectElement>('select').value = topic;
        find('select').dispatchEvent(new Event('change'));
        find<HTMLTextAreaElement>('textarea').value = details;
        find('textarea').dispatchEvent(new Event('input'));
        find<HTMLInputElement>('[type=email]').value = email;
        find('[type=email]').dispatchEvent(new Event('input'));
      });
    };
    const verify = async () => {
      await vi.waitFor(() => expect(solve).toBeDefined());
      await act(() => solve?.('token-1'));
    };
    const submit = () =>
      act(() => find('form').dispatchEvent(new Event('submit', { cancelable: true })));
    const values = () => [
      find<HTMLSelectElement>('select').value,
      find<HTMLTextAreaElement>('textarea').value,
      find<HTMLInputElement>('[type=email]').value,
    ];
    const text = () => find('dialog').textContent ?? '';
    return { fixture, el, find, act, opener, fill, verify, submit, values, text };
  }
  afterEach(() => document.querySelectorAll('body > div').forEach((el) => el.remove()));

  it('ยังไม่มี key: ฟอร์มปิด บอกเหตุผล และไม่โหลด hCaptcha', async () => {
    const { find, text, fill, submit } = await open('');
    expect(text()).toContain('ฟอร์มนี้ยังไม่เปิดใช้งาน');
    expect(find<HTMLFieldSetElement>('fieldset').disabled).toBe(true);
    expect(find<HTMLButtonElement>('[type=submit]').disabled).toBe(true);
    expect(solve).toBeUndefined();
    await fill('topicRate', 'ลอง');
    await submit();
    expect(calls).toEqual([]);
  });

  it('กำลังส่ง: ปิดปุ่มไว้ ไม่ขึ้นว่าส่งแล้วก่อนปลายทางตอบ และกดซ้ำไม่ส่งซ้ำ', async () => {
    let finish: (value: unknown) => void = () => undefined;
    answer = () => new Promise((resolve) => (finish = resolve));
    const { fixture, find, fill, verify, text } = await open();
    await fill('topicRate', 'เรตผิด');
    await verify();
    find('form').dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
    expect(find('[type=submit]').textContent).toContain('กำลังส่ง');
    expect(find<HTMLButtonElement>('[type=submit]').disabled).toBe(true);
    expect(text()).not.toContain('ส่งแล้ว');
    find('form').dispatchEvent(new Event('submit', { cancelable: true }));
    expect(calls).toHaveLength(1);
    finish(await reply(200, { success: true })());
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(text()).toContain('ส่งแล้ว');
    });
  });

  it('สำเร็จ: ส่งข้อมูลครบตามที่บอกไว้ในฟอร์ม แล้วเปิดใหม่ได้ฟอร์มว่าง', async () => {
    answer = reply(200, { success: true });
    const { fixture, act, opener, fill, verify, submit, values, text } = await open();
    await fill('topicMap', '  ซูมไม่ได้  ', 'a@example.com');
    await verify();
    await submit();
    await vi.waitFor(() => expect(text()).toContain('ส่งแล้ว ขอบคุณที่ช่วยแจ้ง'));
    expect(calls[0].url).toBe('https://api.web3forms.com/submit');
    expect(calls[0].body).toEqual({
      access_key: 'test-key',
      subject: 'แผนที่ค่าเงินโลก: แผนที่หรือการใช้งานมีปัญหา',
      topic: 'แผนที่หรือการใช้งานมีปัญหา',
      message: 'ซูมไม่ได้',
      email: 'a@example.com',
      currency: 'THB',
      country: '-',
      language: 'th',
      screen: `${innerWidth}×${innerHeight}`,
      browser: navigator.userAgent,
      'h-captcha-response': 'token-1',
    });
    await act(() => fixture.componentInstance.report().open(opener));
    expect(values()).toEqual(['', '', '']);
  });

  it.each([
    ['ปลายทางตอบ 400', () => reply(400, { success: false })(), 'ส่งไม่สำเร็จ'],
    ['ตอบ 200 แต่ success เป็น false', () => reply(200, { success: false })(), 'ส่งไม่สำเร็จ'],
    [
      'ตอบ 200 แต่ไม่ใช่ JSON',
      async () => ({ ok: true, status: 200, json: () => Promise.reject(new SyntaxError()) }),
      'ส่งไม่สำเร็จ',
    ],
    ['เน็ตหลุด', () => Promise.reject(new TypeError('offline')), 'ส่งไม่สำเร็จ'],
    ['ส่งถี่เกินไป', () => reply(429, {})(), 'ส่งถี่เกินไป'],
  ])('ล้มเหลว (%s): บอกผล เก็บข้อความไว้ และขอยืนยันใหม่', async (_, response, message) => {
    answer = response;
    const { fill, verify, submit, values, text } = await open();
    await fill('topicText', 'คำแปลผิด', 'a@example.com');
    await verify();
    await submit();
    await vi.waitFor(() => expect(text()).toContain(message));
    expect(text()).not.toContain('ส่งแล้ว ');
    expect(values()).toEqual(['topicText', 'คำแปลผิด', 'a@example.com']);
    expect(resets).toBe(1);
    await submit();
    expect(calls).toHaveLength(1);
    expect(text()).toContain('กรุณายืนยันว่าไม่ใช่บอตก่อนส่ง');
  });

  it('บอตที่ติ๊กช่องดัก: ส่ง botcheck ไปให้ Web3Forms คัดทิ้ง', async () => {
    answer = reply(400, { success: false });
    const { fill, verify, submit, find } = await open();
    await fill('topicOther', 'spam');
    await verify();
    find<HTMLInputElement>('[name=botcheck]').checked = true;
    await submit();
    expect(calls[0].body['botcheck']).toBe(true);
  });

  it('รายละเอียดที่มีแต่ช่องว่างหรือยังไม่ยืนยัน hCaptcha ส่งไม่ได้', async () => {
    const { fill, verify, submit, find } = await open();
    await fill('topicOther', 'มีเรื่อง');
    await submit();
    await verify();
    await fill('topicOther', '   ');
    await submit();
    expect(find<HTMLTextAreaElement>('textarea').validationMessage).toBe('กรุณาเขียนรายละเอียด');
    expect(calls).toEqual([]);
  });

  it('สลับภาษาและปิดแล้วเปิดใหม่ ข้อความที่พิมพ์ยังอยู่', async () => {
    const { fixture, act, opener, fill, values, text } = await open();
    await fill('topicRate', 'พิมพ์ค้างไว้', 'a@example.com');
    await act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
    await act(() => TestBed.inject(I18nService).use('en'));
    await act(() => fixture.componentInstance.report().open(opener));
    expect(text()).toContain('What’s it about?');
    expect(values()).toEqual(['topicRate', 'พิมพ์ค้างไว้', 'a@example.com']);
  });

  it('เปิดอยู่: ส่วนอื่นของหน้ากดไม่ได้ กด Esc แล้วกลับไปที่ปุ่มเดิม', async () => {
    const { act, find, opener } = await open();
    expect(find('main').hasAttribute('inert')).toBe(true);
    await act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
    expect(find<HTMLDialogElement>('dialog').open).toBe(false);
    expect(find('main').hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(opener);
  });
});
