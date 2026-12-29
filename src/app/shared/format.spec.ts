import { formatNumber, formatPercent } from './format';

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
