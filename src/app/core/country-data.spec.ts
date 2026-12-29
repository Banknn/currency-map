import json from '../../../public/data/countries.json';
import { CountryData, currencyGroups, usageLabel, usersOf } from './country.service';

// ตรวจไฟล์จริงที่เว็บใช้ ไม่ใช่ข้อมูลจำลอง
const data = json as unknown as CountryData;
const codes = Object.keys(data.currencies);
const shared = codes.filter((code) => usersOf(data, code).length > 1);

describe('สกุลที่ใช้ร่วมกันหลายที่', () => {
  it('มีสกุลที่บรีฟระบุครบ', () => {
    expect(shared).toEqual(
      expect.arrayContaining(['EUR', 'USD', 'XOF', 'XAF', 'XCD', 'AUD', 'NZD', 'CHF']),
    );
  });

  it.each(shared)('%s: ทุกประเทศที่ใช้อยู่ในรายชื่อครบ ไม่ซ้ำ และไม่มีเกิน', (code) => {
    const listed = currencyGroups(data, code).flatMap((g) => g.ids);
    expect([...listed].sort()).toEqual(usersOf(data, code).sort());
  });

  it('จำนวนในข้อความลิงก์นับจากรายชื่อจริง', () => {
    const count = (code: string) => usersOf(data, code).length;
    expect(currencyGroups(data, 'EUR')[0].ids).toHaveLength(21);
    expect(usageLabel(data, 'EUR')).toEqual([
      `ยูโรโซน 21 ประเทศ และอีก ${count('EUR') - 21} แห่ง`,
      `21 eurozone countries and ${count('EUR') - 21} others`,
    ]);
    expect(usageLabel(data, 'USD')[0]).toBe(`สหรัฐฯ และอีก ${count('USD') - 1} แห่ง`);
    expect(usageLabel(data, 'XOF')[0]).toBe(`เซเนกัล และอีก ${count('XOF') - 1} แห่ง`);
    expect(usageLabel(data, 'CHF')[1]).toBe('Switzerland and 1 other');
    expect(usageLabel(data, 'THB')).toEqual(['ไทย', 'Thailand']);
  });

  it('รวมดินแดนที่เพิ่มจาก demo', () => {
    const territories = currencyGroups(data, 'EUR').find((g) => g.name?.[0] === 'ดินแดน');
    expect(territories?.ids).toEqual(['AX', 'BL', 'MF', 'PM', 'TF']);
    expect(currencyGroups(data, 'USD').flatMap((g) => g.ids)).toContain('IO');
  });
});

describe('ข้อมูลที่เจ้าของตัดสินใจแล้ว', () => {
  it.each(['IL', 'PS'])('%s: ไม่มีเมืองหลวง แต่ยังมีเวลา', (id) => {
    expect(data.countries[id].capital).toBeUndefined();
    expect(data.countries[id].tz).toBeTruthy();
  });

  it('อิเควทอเรียลกินีใช้ซิวดัดเดลาปัซ และยิบรอลตาร์เป็นจุด', () => {
    expect(data.countries['GQ'].capital?.[0]).toBe('ซิวดัดเดลาปัซ');
    expect(data.countries['GI']).toMatchObject({ currency: 'GIP', point: [-5.35, 36.14] });
  });

  it('ทุกสกุลมีประเทศหลักที่มีอยู่จริง', () => {
    for (const code of codes) {
      const home = data.countries[data.currencies[code].home];
      expect([home.currency, ...(home.also ?? [])], code).toContain(code);
    }
  });
});
