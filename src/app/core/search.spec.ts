import json from '../../../public/data/countries.json';
import { CountryData, NameText } from './country.service';
import { searchCountries } from './search';

const data = json as unknown as CountryData;
const search = (text: string, lang: 'th' | 'en' = 'th') =>
  searchCountries(data, text, lang, ([th, en]: NameText) => (lang === 'th' ? (th ?? en) : en));

describe('ค้นหาประเทศ', () => {
  it.each(['th', 'en'] as const)('ค้นได้ทั้งไทยและอังกฤษ เมื่อเว็บเป็นภาษา %s', (lang) => {
    expect(search('ญี่ปุ่น', lang)[0]).toBe('JP');
    expect(search('japan', lang)[0]).toBe('JP');
    expect(search('  JAPAN ', lang)[0]).toBe('JP');
    expect(search('เยน', lang)[0]).toBe('JP');
    expect(search('jpy', lang)[0]).toBe('JP');
  });

  it('ชื่อที่ขึ้นต้นด้วยคำค้นมาก่อนชื่อที่มีคำค้นอยู่ข้างใน', () => {
    const ids = search('ni', 'en');
    const starts = ids.map((id) => data.countries[id].name[1].toLowerCase().startsWith('ni'));
    expect(starts.slice(0, 4)).toEqual([true, true, true, true]);
    expect(starts.lastIndexOf(true)).toBeLessThan(starts.indexOf(false));
  });

  it('รหัสสกุลที่ใช้ร่วมกันให้ประเทศหลักมาก่อน แล้วตามด้วยประเทศอื่น', () => {
    const ids = search('eur');
    expect(ids[0]).toBe('FR');
    expect(ids).toEqual(expect.arrayContaining(['DE', 'XK', 'MT']));
  });

  it('ชื่อที่คนใช้เรียก และชื่อที่มีเครื่องหมายบนตัวอักษร', () => {
    expect(search('อังกฤษ')[0]).toBe('GB');
    expect(search('usa')[0]).toBe('US');
    expect(search('turkey')[0]).toBe('TR');
    expect(search('turkiye')[0]).toBe('TR');
    expect(search("cote d'ivoire")[0]).toBe('CI');
  });

  it('วรรณยุกต์ไทยยังมีความหมาย', () => {
    expect(search('มาลี')[0]).toBe('ML');
    expect(search('มาเลเซีย')[0]).toBe('MY');
    expect(search('ไทย')[0]).toBe('TH');
  });

  it('ไม่พบ และคำค้นว่าง', () => {
    expect(search('zzzz')).toEqual([]);
    expect(search(' ').slice(0, 3)).toEqual(['US', 'FR', 'JP']);
  });

  it('ทุกประเทศหาเจอด้วยชื่อเต็มทั้งสองภาษา', () => {
    for (const [id, { name }] of Object.entries(data.countries))
      for (const n of name) expect(search(n).slice(0, 2), n).toContain(id);
  });
});
