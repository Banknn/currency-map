import { TestBed } from '@angular/core/testing';
import { CountryService } from './country.service';
import { RatesService } from './rates.service';

const currency = (home: string) => ({ name: ['', ''] as const, symbol: '', home });
const countryStub = {
  load: async () => ({
    countries: {},
    currencies: { THB: currency('TH'), JPY: currency('JP'), USD: currency('US') },
  }),
};
const rows = [
  { date: '2026-12-28', base: 'THB', quote: 'JPY', rate: 4.7 },
  { date: '2026-12-29', base: 'THB', quote: 'JPY', rate: 4.8 },
  { date: '2026-12-29', base: 'THB', quote: 'THB', rate: 1 },
  { date: '2026-12-29', base: 'THB', quote: 'BTC', rate: 0.0000003 },
  { date: '2026-12-29', base: 'THB', quote: 'XDR', rate: 0.02 },
];
const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });
const HOUR = 60 * 60 * 1000;

describe('RatesService', () => {
  const fetchMock = vi.fn();
  let service: RatesService;

  /** service ใหม่ที่ยังเห็น localStorage เดิม เหมือนเปิดหน้าเว็บอีกครั้ง */
  const reopen = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: CountryService, useValue: countryStub }],
    });
    service = TestBed.inject(RatesService);
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-30T03:00:00Z') });
    vi.stubGlobal('fetch', fetchMock.mockReset().mockResolvedValue(ok(rows)));
    localStorage.clear();
    reopen();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('ดึงย้อนหลัง 10 วัน และเก็บเฉพาะเงินของประเทศที่ไม่ใช่สกุลหลัก', async () => {
    const snapshot = await service.getRates('THB');
    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://api.frankfurter.dev/v2/rates?base=THB&from=2026-12-20',
    );
    expect(Object.keys(snapshot.table)).toEqual(['JPY']);
    expect(snapshot).toMatchObject({ latestDate: '2026-12-29', stale: false });
  });

  it('คำขอซ้ำพร้อมกันเรียก API ครั้งเดียว', async () => {
    await Promise.all([service.getRates('THB'), service.getRates('THB')]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('ใช้ cache ภายใน 1 ชั่วโมง แล้วดึงใหม่ และแยกตามสกุลหลัก', async () => {
    await service.getRates('THB');
    reopen();
    vi.setSystemTime(Date.now() + HOUR - 1);
    await service.getRates('THB');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    vi.setSystemTime(Date.now() + 1);
    await service.getRates('THB');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await service.getRates('JPY');
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('API ล่มและมี cache เก่า: ใช้ของเก่าพร้อมบอกว่าเก่า', async () => {
    const first = await service.getRates('THB');
    vi.setSystemTime(Date.now() + 5 * HOUR);
    for (const failure of [
      () => fetchMock.mockRejectedValue(new TypeError('offline')),
      () => fetchMock.mockResolvedValue({ ok: false, status: 503 }),
      () => fetchMock.mockResolvedValue(ok([])),
      () => fetchMock.mockResolvedValue(ok({ message: 'changed' })),
    ]) {
      failure();
      reopen();
      expect(await service.getRates('THB')).toEqual({ ...first, stale: true });
    }
  });

  it('API ล่มและไม่มี cache: เป็น error แล้วลองใหม่ได้', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('offline'));
    await service.load('THB');
    expect(service.state()).toEqual({ status: 'error', base: 'THB' });
    await service.load('THB');
    expect(service.state()).toMatchObject({ status: 'ready', snapshot: { base: 'THB' } });
  });

  it('cache เสียหรือใช้ localStorage ไม่ได้ เว็บยังทำงาน', async () => {
    localStorage.setItem('rates:v1:THB', '{พัง');
    expect((await service.getRates('THB')).stale).toBe(false);

    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('full');
      },
    });
    expect((await service.getRates('THB')).stale).toBe(false);
  });

  it('เปลี่ยนสกุลระหว่างรอ: ผลที่มาช้าไม่ทับสกุลใหม่', async () => {
    let finishSlow: (value: unknown) => void = () => undefined;
    fetchMock
      .mockReturnValueOnce(new Promise((resolve) => (finishSlow = resolve)))
      .mockResolvedValueOnce(ok(rows));
    const slow = service.load('THB');
    await service.load('USD');
    finishSlow(ok(rows));
    await slow;
    expect(service.state()).toMatchObject({ status: 'ready', snapshot: { base: 'USD' } });
  });

  it('กราฟ: ขอรายสัปดาห์ย้อนหลัง 1 ปี เรียงวัน และไม่ดึงซ้ำ', async () => {
    fetchMock.mockResolvedValue(ok([rows[1], rows[0]]));
    const points = await service.getHistory('THB', 'JPY');
    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://api.frankfurter.dev/v2/rates?base=THB&quotes=JPY&from=2025-12-30&group=week',
    );
    expect(points).toEqual([
      { date: '2026-12-28', rate: 4.7 },
      { date: '2026-12-29', rate: 4.8 },
    ]);
    await service.getHistory('THB', 'JPY');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
