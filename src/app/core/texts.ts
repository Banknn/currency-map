import { Text } from './country.service';

/** ข้อความทั้งหมดบนหน้าจอ [ไทย, อังกฤษ] */
export const TEXTS = {
  title: ['แผนที่ค่าเงินโลก', 'World currency map'],
  language: ['ภาษา', 'Language'],
  selectedCurrency: ['สกุลเงินที่เลือก', 'Selected currency'],
  popular: ['ยอดนิยม', 'Popular'],
  allCurrencies: ['ทั้งหมด', 'All currencies'],

  findCountry: ['ค้นหาประเทศ', 'Find a country'],
  noMatch: ['ไม่พบประเทศที่ค้นหา', 'No matching country'],
  noRate: ['ไม่มีเรต', 'No rate'],

  rateDate: ['เรตวันที่ {date}', 'Rates for {date}'],
  fetchedAt: ['ดึงข้อมูลเมื่อ {time} น. ({zone})', 'fetched at {time} ({zone})'],
  staleRates: ['ดึงเรตใหม่ไม่สำเร็จ กำลังใช้เรตที่เก็บไว้', 'Could not get new rates. Showing saved rates.'],
  ratesLoading: ['กำลังโหลดอัตราแลกเปลี่ยน', 'Loading exchange rates'],
  ratesFailed: ['โหลดอัตราแลกเปลี่ยนไม่สำเร็จ', 'Could not load exchange rates.'],
  dataFailed: ['โหลดแผนที่ไม่สำเร็จ', 'Could not load the map.'],
  retry: ['ลองใหม่', 'Try again'],

  map: ['แผนที่', 'Map'],
  mapLabel: ['แผนที่โลกพร้อมอัตราแลกเปลี่ยน', 'World map with exchange rates'],
  zoomIn: ['ซูมเข้า', 'Zoom in'],
  zoomOut: ['ซูมออก', 'Zoom out'],
  wholeWorld: ['ดูทั้งโลก', 'Whole world'],
  isBase: ['นี่คือสกุลเงินที่เลือกอยู่', 'This is your selected currency'],
  noRateYet: ['ยังไม่มีเรตของประเทศนี้', 'There is no rate for this country yet.'],
  pickCountry: ['เลือกประเทศจากแผนที่หรือช่องค้นหา', 'Pick a country on the map or in the search box.'],
} as const satisfies Record<string, Text>;

export type TextKey = keyof typeof TEXTS;
