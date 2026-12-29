import {
  addDays,
  buildRateTable,
  changePercent,
  convert,
  displayUnit,
  invert,
  isSinceYesterday,
  latestDate,
  startAmount,
  unitPrice,
} from './rate-math';

const allowed = new Set(['JPY', 'USD', 'ZAR']);
const row = (date: string, quote: string, rate: number) => ({ date, quote, rate });

describe('แปลงเงินและเรตกลับด้าน', () => {
  it('แปลงจำนวนเงินด้วยเรต', () => {
    expect(convert(10_000, 4.7775)).toBeCloseTo(47_775);
    expect(convert(0, 4.7775)).toBe(0);
  });

  it('แปลงไปแล้วแปลงกลับได้จำนวนเดิม', () => {
    expect(convert(convert(10_000, 0.029354), invert(0.029354))).toBeCloseTo(10_000);
  });
});

describe('ตารางเรต', () => {
  it('ใช้วันล่าสุดของแต่ละสกุล แม้เป็นคนละวันกัน', () => {
    const table = buildRateTable(
      [
        row('2026-12-29', 'JPY', 4.8),
        row('2026-12-28', 'JPY', 4.7),
        row('2026-12-28', 'ZAR', 0.5),
        row('2026-12-24', 'ZAR', 0.4),
        row('2026-12-23', 'ZAR', 0.1),
      ],
      allowed,
    );
    expect(table['JPY']).toEqual({
      date: '2026-12-29',
      rate: 4.8,
      prevDate: '2026-12-28',
      prevRate: 4.7,
    });
    expect(table['ZAR']).toEqual({
      date: '2026-12-28',
      rate: 0.5,
      prevDate: '2026-12-24',
      prevRate: 0.4,
    });
    expect(latestDate(table)).toBe('2026-12-29');
  });

  it('ตัดสกุลที่ไม่รู้จักและเรตที่ใช้ไม่ได้', () => {
    const table = buildRateTable(
      [
        row('2026-12-29', 'BTC', 1),
        row('2026-12-29', 'XAU', 1),
        row('2026-12-29', 'USD', 0),
        row('2026-12-29', 'JPY', Number.NaN),
      ],
      allowed,
    );
    expect(table).toEqual({});
    expect(latestDate(table)).toBeUndefined();
  });
});

describe('% เปลี่ยนแปลง', () => {
  it('ค่าบวกเมื่อสกุลหลักแลกได้มากขึ้น', () => {
    const q = { date: '2026-12-29', rate: 4.8, prevDate: '2026-12-28', prevRate: 4.7 };
    expect(changePercent(q)).toBeCloseTo(2.1277, 3);
    expect(changePercent({ ...q, rate: 4.7, prevRate: 4.8 })).toBeLessThan(0);
  });

  it('ไม่มีค่าเมื่อมีข้อมูลวันเดียว', () => {
    expect(changePercent({ date: '2026-12-29', rate: 1 })).toBeUndefined();
  });

  it('มีวันหยุดคั่น: เทียบกับวันก่อนหน้าที่มีข้อมูล และไม่เรียกว่าเมื่อวาน', () => {
    const table = buildRateTable(
      [row('2026-12-24', 'USD', 0.02), row('2026-12-28', 'USD', 0.03)],
      allowed,
    );
    expect(changePercent(table['USD'])).toBeCloseTo(50);
    expect(table['USD'].prevDate).toBe('2026-12-24');
    expect(isSinceYesterday(table['USD'], '2026-12-28')).toBe(false);
  });

  it('เรียกว่าเมื่อวานเมื่อเป็นวันติดกันและเรตยังใหม่', () => {
    const q = { date: '2026-12-29', rate: 1, prevDate: '2026-12-28', prevRate: 1 };
    expect(isSinceYesterday(q, '2026-12-29')).toBe(true);
    expect(isSinceYesterday(q, '2026-12-30')).toBe(true);
    expect(isSinceYesterday(q, '2026-12-31')).toBe(false);
    expect(isSinceYesterday({ date: '2026-12-29', rate: 1 }, '2026-12-29')).toBe(false);
  });

  it('เลื่อนวันข้ามเดือนและปีได้', () => {
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });
});

describe('หน่วยที่อ่านง่าย', () => {
  // เรตจริงเทียบบาทจาก Frankfurter วันที่ 29 ธ.ค. 2026 (ยกเว้น USD และ JPY ที่ปัดแล้ว)
  it.each([
    ['USD', 0.02935, 1, 34.07],
    ['JPY', 4.7775, 100, 20.93],
    ['VND', 1 / 0.001309, 1000, 1.309],
    ['IRR', 1 / 0.000016841, 1000, 0.016841],
  ])('%s', (_, rate, unit, price) => {
    expect(displayUnit(rate)).toBe(unit);
    expect(unitPrice(rate)).toBeCloseTo(price, 2);
  });

  it('เปลี่ยนหน่วยตรงขอบพอดี', () => {
    expect(displayUnit(1)).toBe(1);
    expect(displayUnit(1.01)).toBe(100);
    expect(displayUnit(10)).toBe(100);
    expect(displayUnit(10.1)).toBe(1000);
  });
});

describe('จำนวนเงินเริ่มต้น', () => {
  it('ใช้ค่าของ demo และเลขกลมสำหรับสกุลอื่น', () => {
    expect(startAmount('THB', 0.0294)).toBe(10_000);
    expect(startAmount('IRR', 4.9506e-7)).toBe(500_000_000);
    expect(startAmount('KWD', 3.2126)).toBe(100);
    expect(startAmount('IRR', undefined)).toBe(1000);
  });
});
