import { TestBed } from '@angular/core/testing';
import json from '../../../public/data/countries.json';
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

describe('ข้อมูลที่เจ้าของยืนยันแล้ว', () => {
  const real = json as unknown as CountryData;

  it.each([
    ['BI', 'กีเตกา'],
    ['TZ', 'โดโดมา'],
    ['CI', 'ยามูซูโกร'],
    ['BJ', 'ปอร์โต-โนโว'],
    ['MM', 'เนปยีดอ'],
    ['KZ', 'อัสตานา'],
    ['GQ', 'ซิวดัดเดลาปัซ'],
    ['MP', 'ไซปัน'],
  ])('เมืองหลวงของ %s คือ %s', (id, capital) => {
    expect(real.countries[id].capital?.[0]).toBe(capital);
  });

  it('ชื่อกือราเซาและซินต์มาร์เทินสะกดตรงกันทั้งประเทศและธนาคาร', () => {
    const [curacao, sintMaarten] = ['CW', 'SX'].map((id) => real.countries[id].name[0]);
    expect([curacao, sintMaarten]).toEqual(['กือราเซา', 'ซินต์มาร์เทิน']);
    expect(real.currencies['XCG'].bank?.[0]).toBe(`ธนาคารกลาง${curacao}และ${sintMaarten}`);
  });

  it('ธนาคารทุกแห่งมีชื่อไทย', () => {
    const missing = Object.entries(real.currencies).filter(([, c]) => c.bank && !c.bank[0]);
    expect(missing.map(([code]) => code)).toEqual([]);
  });

  it.each([
    ['CNY', 'ธนาคารกลางจีน (PBOC)', "People's Bank of China"],
    ['HKD', 'องค์การเงินตราฮ่องกง (HKMA)', 'Hong Kong Monetary Authority'],
    ['SGD', 'องค์การเงินตราสิงคโปร์ (MAS)', 'Monetary Authority of Singapore'],
    ['KHR', 'ธนาคารกลางกัมพูชา', 'National Bank of Cambodia'],
    ['SDG', 'ธนาคารกลางซูดาน', 'Central Bank of Sudan'],
    ['FKP', 'คณะกรรมาธิการเงินตราหมู่เกาะฟอล์กแลนด์', 'Falkland Islands Commissioners of Currency'],
    ['TWD', 'ธนาคารกลางไต้หวัน', 'Central Bank of the Republic of China (Taiwan)'],
  ])('ชื่อธนาคารของ %s', (code, thai, english) => {
    expect(real.currencies[code].bank).toEqual([thai, english]);
  });

  it('ชื่อธนาคารกลางตุรกีสะกดตรงกับชื่อประเทศ', () => {
    expect(real.currencies['TRY'].bank?.[1]).toBe(
      `Central Bank of the Republic of ${real.countries['TR'].name[1]}`,
    );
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
