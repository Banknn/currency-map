import { chartShape, nearest } from './chart-geometry';

const point = (date: string, value: number) => ({ date, value });

describe('กราฟ', () => {
  it('ค่าสูงอยู่บน ค่าต่ำอยู่ล่าง และเว้นระยะตามวันที่จริง', () => {
    const { spots, low, high } = chartShape(
      [point('2026-01-01', 1), point('2026-01-08', 3), point('2026-01-29', 2)],
      292,
    );
    expect([low, high]).toEqual([1, 3]);
    expect(spots.map((s) => s.x)).toEqual([6, 76, 286]);
    expect(spots[1].y).toBeLessThan(spots[2].y);
    expect(spots[2].y).toBeLessThan(spots[0].y);
  });

  it('สกุลที่ตรึงค่า หรือมีจุดเดียว ไม่ทำให้เส้นพัง', () => {
    expect(chartShape([point('2026-01-01', 5), point('2026-01-08', 5)], 300).line).not.toContain(
      'NaN',
    );
    expect(chartShape([point('2026-01-01', 5)], 300).area).not.toContain('NaN');
  });

  it('หาจุดที่ใกล้เมาส์ที่สุด', () => {
    const spots = [{ x: 0 }, { x: 10 }, { x: 20 }];
    expect(nearest(spots, 14).x).toBe(10);
    expect(nearest(spots, 99).x).toBe(20);
  });
});
