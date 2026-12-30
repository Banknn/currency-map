import { formatInput, formatNumber, formatPercent, formatRate, parseAmount } from './format';

describe('formatNumber', () => {
  it.each([
    [0, '0'],
    [47775.4, '47,775'],
    [293.544, '293.54'],
    [0.29354, '0.2935'],
    // สกุลค่าน้อยมากต้องไม่กลายเป็น 0
    [0.016841, '0.0168'],
    [0.00000015273, '0.000000153'],
  ])('%d → %s', (value, text) => expect(formatNumber(value)).toBe(text));
});

describe('formatRate', () => {
  it.each([
    [34, '34.00'],
    [20.9, '20.90'],
    [1, '1.00'],
    [1337.2, '1,337.20'],
    // ปัดแล้วเป็น 1 พอดี ต้องไม่ขึ้นเป็น "1"
    [0.99998, '1.00'],
    [0.9999, '0.9999'],
    // ต่ำกว่า 1 ต้องไม่กลายเป็น 0.00
    [0.29354, '0.2935'],
    [0.016841, '0.0168'],
    [0.00000015273, '0.000000153'],
  ])('%d → %s', (value, text) => expect(formatRate(value)).toBe(text));
});

describe('formatPercent', () => {
  it.each([
    [0.3, '+0.30%'],
    [-0.35, '−0.35%'],
    [0, '0.00%'],
    [-0.001, '0.00%'],
  ])('%d → %s', (value, text) => expect(formatPercent(value)).toBe(text));
});

describe('ช่องจำนวนเงิน', () => {
  it.each([
    ['', 0],
    ['   ', 0],
    ['0', 0],
    ['abc', 0],
    ['-5', 0],
    ['1,234.56', 1234.56],
    ['.5', 0.5],
    ['10 000', 10000],
  ])('"%s" → %d', (text, value) => expect(parseAmount(text)).toBe(value));

  it('ใส่ลูกน้ำโดยไม่ปัดเลขที่พิมพ์', () => {
    expect(formatInput(1234.56)).toBe('1,234.56');
    expect(formatInput(0)).toBe('0');
  });
});
