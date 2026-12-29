import { Injectable, inject, signal } from '@angular/core';
import { CountryService } from './country.service';
import { RateRow, RateTable, addDays, buildRateTable, latestDate } from './rate-math';

/** ที่เดียวในเว็บที่รู้จัก Frankfurter ถ้าเปลี่ยนเจ้าให้แก้เฉพาะไฟล์นี้ */
const API = 'https://api.frankfurter.dev/v2/rates';
const CACHE_PREFIX = 'rates:v1:';
const CACHE_MS = 60 * 60 * 1000;
const TIMEOUT_MS = 15_000;
/** ย้อนหลังพอให้มีวันก่อนหน้า แม้มีวันหยุดยาวคั่น */
const LOOKBACK_DAYS = 10;

export interface RateSnapshot {
  base: string;
  table: RateTable;
  /** วันที่ล่าสุดในชุดข้อมูล API ไม่ได้บอกเวลา */
  latestDate: string;
  /** เวลาที่เราดึงข้อมูล ไม่ใช่เวลาของเรต */
  fetchedAt: number;
  /** จริงเมื่อดึงใหม่ไม่สำเร็จ และใช้ข้อมูลเก่าที่เก็บไว้ */
  stale: boolean;
}

export type RatesState =
  | { status: 'idle' }
  | { status: 'loading'; base: string }
  | { status: 'ready'; snapshot: RateSnapshot }
  | { status: 'error'; base: string };

export interface HistoryPoint {
  date: string;
  rate: number;
}

type CachedRates = Pick<RateSnapshot, 'table' | 'latestDate' | 'fetchedAt'>;

@Injectable({ providedIn: 'root' })
export class RatesService {
  private readonly countries = inject(CountryService);
  private readonly inFlight = new Map<string, Promise<unknown>>();
  private readonly history = new Map<string, { at: number; points: HistoryPoint[] }>();
  private readonly current = signal<RatesState>({ status: 'idle' });
  private requested?: string;

  readonly state = this.current.asReadonly();

  /** โหลดเรตของสกุลหลักเข้า state ถ้าผู้ใช้เปลี่ยนสกุลระหว่างรอ ผลที่มาช้าจะถูกทิ้ง */
  async load(base: string): Promise<void> {
    this.requested = base;
    this.current.set({ status: 'loading', base });
    let next: RatesState;
    try {
      next = { status: 'ready', snapshot: await this.getRates(base) };
    } catch {
      next = { status: 'error', base };
    }
    if (this.requested === base) this.current.set(next);
  }

  /** เรตล่าสุดของทุกสกุล: cache ที่ยังใหม่ → API → cache เก่า → error */
  async getRates(base: string): Promise<RateSnapshot> {
    const cached = readCache(base);
    const age = cached ? Date.now() - cached.fetchedAt : Infinity;
    // age ติดลบแปลว่านาฬิกาเครื่องเคยเดินผิด อย่าเชื่อ cache นั้น
    if (cached && age >= 0 && age < CACHE_MS) return { base, ...cached, stale: false };
    try {
      return await this.once(`rates:${base}`, () => this.fetchRates(base));
    } catch (error) {
      if (cached) return { base, ...cached, stale: true };
      throw error;
    }
  }

  /** เรตรายสัปดาห์ย้อนหลัง 1 ปีของคู่เดียว เรียกเมื่อผู้ใช้เปิดกราฟเท่านั้น */
  async getHistory(base: string, quote: string): Promise<HistoryPoint[]> {
    const key = `${base}:${quote}`;
    const saved = this.history.get(key);
    if (saved && Date.now() - saved.at < CACHE_MS) return saved.points;
    return this.once(`history:${key}`, async () => {
      const rows = await request({
        base,
        quotes: quote,
        from: addDays(today(), -365),
        group: 'week',
      });
      const points = rows
        .filter((r) => r.quote === quote && r.rate > 0)
        .map(({ date, rate }) => ({ date, rate }))
        .sort((a, b) => a.date.localeCompare(b.date));
      if (!points.length) throw new Error('ไม่มีข้อมูลย้อนหลัง');
      this.history.set(key, { at: Date.now(), points });
      return points;
    });
  }

  private async fetchRates(base: string): Promise<RateSnapshot> {
    const [rows, { currencies }] = await Promise.all([
      request({ base, from: addDays(today(), -LOOKBACK_DAYS) }),
      this.countries.load(),
    ]);
    // เก็บเฉพาะสกุลที่จับคู่กับประเทศได้ คริปโต โลหะ และ XDR จึงหลุดไปเอง แม้ API จะเพิ่มรายการใหม่
    const allowed = new Set(Object.keys(currencies).filter((code) => code !== base));
    const table = buildRateTable(rows, allowed);
    const latest = latestDate(table);
    if (!latest) throw new Error('API ไม่ส่งเรตที่ใช้ได้กลับมา');
    const entry: CachedRates = { table, latestDate: latest, fetchedAt: Date.now() };
    writeCache(base, entry);
    return { base, ...entry, stale: false };
  }

  /** คำขอเดียวกันที่ยังไม่เสร็จใช้ผลร่วมกัน */
  private once<T>(key: string, run: () => Promise<T>): Promise<T> {
    const running = this.inFlight.get(key) as Promise<T> | undefined;
    if (running) return running;
    const started = run().finally(() => this.inFlight.delete(key));
    this.inFlight.set(key, started);
    return started;
  }
}

const today = () => new Date().toISOString().slice(0, 10);

async function request(params: Record<string, string>): Promise<RateRow[]> {
  const res = await fetch(`${API}?${new URLSearchParams(params)}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Frankfurter ตอบ ${res.status}`);
  const rows: unknown = await res.json();
  if (!Array.isArray(rows)) throw new Error('รูปแบบข้อมูลจาก Frankfurter เปลี่ยนไป');
  return rows as RateRow[];
}

// localStorage อาจถูกปิดหรือเต็ม เว็บต้องใช้ได้โดยไม่มี cache
function readCache(base: string): CachedRates | undefined {
  try {
    const entry = JSON.parse(
      localStorage.getItem(CACHE_PREFIX + base) ?? 'null',
    ) as CachedRates | null;
    return entry?.table && entry.latestDate && entry.fetchedAt ? entry : undefined;
  } catch {
    return undefined;
  }
}

function writeCache(base: string, entry: CachedRates): void {
  try {
    localStorage.setItem(CACHE_PREFIX + base, JSON.stringify(entry));
  } catch {
    // ใช้งานต่อได้โดยไม่เก็บ
  }
}
