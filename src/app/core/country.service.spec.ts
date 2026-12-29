import { TestBed } from '@angular/core/testing';
import { CountryData, CountryService, relationOf, usersOf } from './country.service';

const data: CountryData = {
  countries: {
    AQ: { name: ['แอนตาร์กติกา', 'Antarctica'] },
    DE: { name: ['เยอรมนี', 'Germany'], currency: 'EUR' },
    FR: { name: ['ฝรั่งเศส', 'France'], currency: 'EUR' },
    TH: { name: ['ไทย', 'Thailand'], currency: 'THB' },
  },
  currencies: {
    EUR: { name: ['ยูโร', 'Euro'], symbol: '€', home: 'FR' },
    THB: { name: ['บาท', 'Thai baht'], symbol: '฿', home: 'TH' },
  },
};

afterEach(() => vi.unstubAllGlobals());

describe('ความสัมพันธ์กับสกุลที่เลือก', () => {
  it('ประเทศที่ใช้สกุลเดียวกับที่เลือก แม้ไม่ใช่ประเทศหลักของสกุล', () => {
    expect(relationOf(data.countries['DE'].currency, 'EUR', { THB: {} })).toBe('base');
    expect(relationOf(data.countries['TH'].currency, 'THB', { EUR: {} })).toBe('base');
  });

  it('มีเรต ไม่มีเรต และไม่มีสกุลเงิน', () => {
    expect(relationOf(data.countries['TH'].currency, 'EUR', { THB: {} })).toBe('rate');
    expect(relationOf(data.countries['TH'].currency, 'EUR', {})).toBe('none');
    expect(relationOf(data.countries['AQ'].currency, 'EUR', { THB: {} })).toBe('none');
  });

  it('รายชื่อประเทศที่ใช้สกุลเดียวกัน', () => {
    expect(usersOf(data, 'EUR')).toEqual(['DE', 'FR']);
  });
});

describe('CountryService', () => {
  it('โหลดครั้งเดียว และลองใหม่ได้หลังล้มเหลว', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('offline'))
      .mockResolvedValue({ ok: true, json: async () => data });
    vi.stubGlobal('fetch', fetchMock);
    const service = TestBed.inject(CountryService);

    await expect(service.load()).rejects.toThrow('offline');
    expect(service.data()).toBeUndefined();
    await Promise.all([service.load(), service.load()]);
    expect(service.data()).toEqual(data);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
