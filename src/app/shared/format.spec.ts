import { formatInput, formatNumber, formatPercent, parseAmount } from './format';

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
