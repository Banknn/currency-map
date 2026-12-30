import world from '../../../../public/data/world.json';
import json from '../../../../public/data/countries.json';
import { CountryData } from '../../core/country.service';
import { MAX_ZOOM, MapLayout, Point, WorldTopology, size, toFeatures } from './map-geometry';

const data = json as unknown as CountryData;
const features = toFeatures(world as unknown as WorldTopology);
const points: Record<string, Point> = { GI: data.countries['GI'].point as Point };
const layout = new MapLayout(features, points, 890, 625);

describe('แผนที่', () => {
  it('ทุกประเทศในข้อมูลมีรูปหรือจุดให้ซูมไปหา', () => {
    for (const id of Object.keys(data.countries)) {
      const t = layout.focus(id);
      expect([t.x, t.y, t.k].every(Number.isFinite), id).toBe(true);
      expect(layout.mainland(id), id).toBeDefined();
    }
  });

  it('ประเทศเล็กไม่หายไป', () => {
    for (const id of ['MT', 'MC', 'MV', 'VA', 'SG'])
      expect(layout.shapes.find((s) => s.id === id)?.d, id).toMatch(/^M/);
  });

  it('ซูมตามผืนดินที่ใหญ่ที่สุด: ฝรั่งเศสอยู่ในยุโรป และประเทศที่เลือกอยู่กลางจอ', () => {
    const box = layout.mainland('FR')?.box;
    if (!box) throw new Error('ไม่พบฝรั่งเศส');
    const [[x0, y0], [x1, y1]] = box;
    expect(size(box)).toBeLessThan(40);
    const [x, y] = layout.focus('FR').apply([(x0 + x1) / 2, (y0 + y1) / 2]);
    expect(x).toBeCloseTo(layout.width / 2);
    expect(y).toBeCloseTo(layout.height / 2);
  });

  it('ประเทศหมู่เกาะเห็นเกาะใหญ่ครบ: ฮอกไกโดและคิวชูของญี่ปุ่นอยู่ในจอ', () => {
    const t = layout.focus('JP');
    const japan = layout.mainland('JP');
    if (!japan) throw new Error('ไม่พบญี่ปุ่น');
    const [[x0, y0], [x1, y1]] = japan.view;
    expect(size(japan.view)).toBeGreaterThan(size(japan.box));
    const [left, top] = t.apply([x0, y0]);
    const [right, bottom] = t.apply([x1, y1]);
    expect(Math.min(left, top)).toBeGreaterThan(0);
    expect(right).toBeLessThan(layout.width);
    expect(bottom).toBeLessThan(layout.height);
  });

  it('ดินแดนโพ้นทะเลและอะแลสกาไม่ถูกนับในกรอบซูม', () => {
    for (const id of ['FR', 'US', 'NL', 'NO'])
      expect(layout.mainland(id)?.view, id).toEqual(layout.mainland(id)?.box);
  });

  it('ขนาดแผนที่เปลี่ยนแล้วจุดกลางจอยังเป็นที่เดิม', () => {
    const phone = new MapLayout(features, points, 390, 296);
    const center = layout.centerOf(layout.focus('JP'));
    if (!center) throw new Error('หาจุดกลางไม่ได้');
    const moved = phone.centerOf(phone.centerOn(center, 8));
    expect(moved?.[0]).toBeCloseTo(center[0], 3);
    expect(moved?.[1]).toBeCloseTo(center[1], 3);
  });

  it('ไม่ซูมเกินขอบเขต และรหัสที่ไม่รู้จักได้มุมมองทั้งโลก', () => {
    expect(layout.focus('MC').k).toBe(MAX_ZOOM);
    expect(layout.focus('RU').k).toBeGreaterThanOrEqual(1);
    expect(layout.focus('??').k).toBe(1);
  });

  it('พื้นที่ที่ไม่มีรหัสยังถูกวาด แต่ไม่มี id', () => {
    expect(layout.shapes.filter((s) => !s.id)).toHaveLength(4);
  });
});
