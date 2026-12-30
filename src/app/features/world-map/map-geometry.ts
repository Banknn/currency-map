import { GeoPath, GeoProjection, geoArea, geoNaturalEarth1, geoPath } from 'd3-geo';
import { ZoomTransform, zoomIdentity } from 'd3-zoom';
import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';

export type WorldFeatures = FeatureCollection<Polygon | MultiPolygon>['features'];
export type Point = readonly [number, number];
export type Box = readonly [Point, Point];

export interface Shape {
  /** ไม่มีค่าเมื่อเป็นพื้นที่ที่ไม่มีรหัสประเทศ แสดงเฉยๆ กดไม่ได้ */
  id?: string;
  d: string;
}

/** ผืนดินที่ใหญ่ที่สุดของประเทศ */
export interface Mainland {
  box: Box;
  /** กรอบที่ใช้ซูม รวมเกาะใหญ่ที่อยู่ติดกัน เช่น ฮอกไกโดกับคิวชูของญี่ปุ่น */
  view: Box;
  /** จุดศูนย์กลางของพื้นที่ ใช้ชี้ป้าย */
  anchor: Point;
}

export const MAX_ZOOM = 30;
/** ที่ที่มีแต่จุด ซูมเท่านี้พอให้เห็นประเทศรอบๆ */
const POINT_ZOOM = 14;
/** ประเทศที่เลือกกินพื้นที่ราว 60% ของแผนที่ */
const FILL = 0.6;
/** เกาะที่นับรวมในกรอบซูม: ใหญ่อย่างน้อยเท่านี้เมื่อเทียบกับผืนดินหลัก */
const NEARBY_AREA = 0.03;
/** และห่างไม่เกินสัดส่วนนี้ของขนาดผืนดินหลัก ดินแดนโพ้นทะเลกับอะแลสกาจึงไม่ถูกนับ */
const NEARBY_GAP = 0.08;

export type WorldTopology = Topology<{ countries: GeometryCollection }>;

export function toFeatures(world: WorldTopology): WorldFeatures {
  return feature(world, world.objects.countries).features as WorldFeatures;
}

/** แผนที่ที่ฉายลงบนขนาดจอหนึ่งๆ */
export class MapLayout {
  readonly shapes: readonly Shape[];
  private readonly projection: GeoProjection;
  private readonly path: GeoPath;
  private readonly mainlands = new Map<string, Mainland | undefined>();

  constructor(
    private readonly features: WorldFeatures,
    private readonly points: Readonly<Record<string, Point>>,
    readonly width: number,
    readonly height: number,
  ) {
    // จุดอ้างอิงจาก demo: เห็นทุกทวีปที่มีคนอยู่ และตัดขอบบนล่างที่ว่างออก
    this.projection = geoNaturalEarth1()
      .rotate([-11, 0])
      .fitExtent(
        [
          [8, 8],
          [width - 8, height - 8],
        ],
        {
          type: 'MultiPoint',
          coordinates: [
            [-168, 60],
            [-130, 72],
            [190, 60],
            [178, -40],
            [-70, -55],
            [100, 77],
          ],
        },
      );
    this.path = geoPath(this.projection).digits(2);
    this.shapes = features.map((f) => ({
      id: f.id as string | undefined,
      d: this.path(f) ?? '',
    }));
  }

  /** กรอบของผืนดินที่ใหญ่ที่สุด ไม่นับดินแดนโพ้นทะเล ที่ที่มีแต่จุดจะได้กรอบขนาดศูนย์ */
  mainland(id: string): Mainland | undefined {
    if (!this.mainlands.has(id)) this.mainlands.set(id, this.findMainland(id));
    return this.mainlands.get(id);
  }

  /** มุมมองที่ซูมไปหาประเทศ */
  focus(id: string): ZoomTransform {
    const land = this.mainland(id);
    if (!land) return zoomIdentity;
    const [[x0, y0], [x1, y1]] = land.view;
    const fit = FILL * Math.min(this.width / (x1 - x0), this.height / (y1 - y0));
    const k = Number.isFinite(fit) ? Math.max(1, Math.min(MAX_ZOOM, fit)) : POINT_ZOOM;
    return zoomIdentity
      .translate(this.width / 2 - (k * (x0 + x1)) / 2, this.height / 2 - (k * (y0 + y1)) / 2)
      .scale(k);
  }

  /** พิกัดโลกที่อยู่กลางจอของมุมมองนี้ */
  centerOf(t: ZoomTransform): Point | undefined {
    return this.projection.invert?.(t.invert([this.width / 2, this.height / 2])) ?? undefined;
  }

  /** มุมมองที่ให้พิกัดโลกนี้อยู่กลางจอ */
  centerOn(at: Point, k: number): ZoomTransform {
    const [x, y] = this.projection([...at]) ?? [this.width / 2, this.height / 2];
    return zoomIdentity.translate(this.width / 2 - k * x, this.height / 2 - k * y).scale(k);
  }

  private findMainland(id: string): Mainland | undefined {
    const point = this.points[id];
    if (point) {
      const at = this.projection([...point]);
      return at ? { box: [at, at], view: [at, at], anchor: at } : undefined;
    }
    const lands = this.features
      .filter((f) => f.id === id)
      .flatMap(({ geometry: { type, coordinates } }) =>
        type === 'Polygon' ? [coordinates] : coordinates,
      )
      .map((rings) => {
        const polygon: Polygon = { type: 'Polygon', coordinates: rings };
        return { polygon, area: geoArea(polygon), box: this.path.bounds(polygon) };
      })
      .sort((a, b) => b.area - a.area);
    const [largest, ...rest] = lands;
    if (!largest) return undefined;
    const near = NEARBY_GAP * size(largest.box);
    let islands = rest.filter((land) => land.area >= NEARBY_AREA * largest.area);
    let view: Box = largest.box;
    // ไล่ทีละทอด เพราะเกาะหนึ่งอาจติดกับอีกเกาะที่เพิ่งรวมเข้ามา
    for (;;) {
      const next = islands.find((land) => gap(view, land.box) <= near);
      if (!next) break;
      view = union(view, next.box);
      islands = islands.filter((land) => land !== next);
    }
    return { box: largest.box, view, anchor: this.path.centroid(largest.polygon) };
  }
}

function gap([[ax0, ay0], [ax1, ay1]]: Box, [[bx0, by0], [bx1, by1]]: Box): number {
  return Math.hypot(Math.max(0, bx0 - ax1, ax0 - bx1), Math.max(0, by0 - ay1, ay0 - by1));
}

function union([[ax0, ay0], [ax1, ay1]]: Box, [[bx0, by0], [bx1, by1]]: Box): Box {
  return [
    [Math.min(ax0, bx0), Math.min(ay0, by0)],
    [Math.max(ax1, bx1), Math.max(ay1, by1)],
  ];
}

export const size = ([[x0, y0], [x1, y1]]: Box): number => Math.max(x1 - x0, y1 - y0);
