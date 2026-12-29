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
  /** จุดศูนย์กลางของพื้นที่ ใช้ชี้ป้าย */
  anchor: Point;
}

export const MAX_ZOOM = 30;
/** ที่ที่มีแต่จุด ซูมเท่านี้พอให้เห็นประเทศรอบๆ */
const POINT_ZOOM = 14;
/** ประเทศที่เลือกกินพื้นที่ราว 60% ของแผนที่ */
const FILL = 0.6;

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
    const [[x0, y0], [x1, y1]] = land.box;
    const fit = FILL * Math.min(this.width / (x1 - x0), this.height / (y1 - y0));
    const k = Number.isFinite(fit) ? Math.max(1, Math.min(MAX_ZOOM, fit)) : POINT_ZOOM;
    return zoomIdentity
      .translate(this.width / 2 - (k * (x0 + x1)) / 2, this.height / 2 - (k * (y0 + y1)) / 2)
      .scale(k);
  }

  private findMainland(id: string): Mainland | undefined {
    const point = this.points[id];
    if (point) {
      const at = this.projection([...point]);
      return at ? { box: [at, at], anchor: at } : undefined;
    }
    let largest: Polygon | undefined;
    let largestArea = -1;
    for (const f of this.features) {
      if (f.id !== id) continue;
      const { type, coordinates } = f.geometry;
      for (const rings of type === 'Polygon' ? [coordinates] : coordinates) {
        const polygon: Polygon = { type: 'Polygon', coordinates: rings };
        const area = geoArea(polygon);
        if (area > largestArea) [largest, largestArea] = [polygon, area];
      }
    }
    return largest && { box: this.path.bounds(largest), anchor: this.path.centroid(largest) };
  }
}

export const size = ([[x0, y0], [x1, y1]]: Box): number => Math.max(x1 - x0, y1 - y0);
