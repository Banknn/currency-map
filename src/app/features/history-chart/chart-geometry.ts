export interface ChartPoint {
  date: string;
  value: number;
}

export interface ChartShape {
  line: string;
  area: string;
  low: number;
  high: number;
  spots: readonly (ChartPoint & { x: number; y: number })[];
}

export const CHART_HEIGHT = 170;
const TOP = 26;
const BOTTOM = CHART_HEIGHT - 46;
const FLOOR = CHART_HEIGHT - 24;
const PAD = 6;

/** แปลงราคาเป็นเส้นกราฟ แกนเวลาใช้วันที่จริง ไม่ใช่ลำดับ เผื่อบางสัปดาห์ไม่มีข้อมูล */
export function chartShape(points: readonly ChartPoint[], width: number): ChartShape {
  const values = points.map((p) => p.value);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const start = Date.parse(points[0].date);
  const span = Date.parse(points[points.length - 1].date) - start || 1;
  const round = (n: number) => Math.round(n * 10) / 10;
  const spots = points.map((p) => ({
    ...p,
    x: round(PAD + ((Date.parse(p.date) - start) / span) * (width - 2 * PAD)),
    // สกุลที่ตรึงค่าไว้ได้เส้นตรงกลางกราฟ
    y: round(
      high > low ? BOTTOM - ((p.value - low) / (high - low)) * (BOTTOM - TOP) : (TOP + BOTTOM) / 2,
    ),
  }));
  const line = `M${spots.map((s) => `${s.x},${s.y}`).join('L')}`;
  const area = `${line}L${spots[spots.length - 1].x},${FLOOR}L${spots[0].x},${FLOOR}Z`;
  return { line, area, low, high, spots };
}

/** จุดที่ใกล้ตำแหน่งเมาส์ที่สุด */
export function nearest<T extends { x: number }>(spots: readonly T[], x: number): T {
  return spots.reduce((best, s) => (Math.abs(s.x - x) < Math.abs(best.x - x) ? s : best));
}
