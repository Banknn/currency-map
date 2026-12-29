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
  now: ['ตอนนี้แลกได้เท่าไร', 'What your money gets now'],
  amount: ['จำนวนเงิน', 'Amount'],
  showAll: ['ดูทั้งหมด ({count} สกุล)', 'Show all {count} currencies'],
  showPopular: ['แสดงเฉพาะยอดนิยม', 'Show popular only'],
  per: ['{base} ต่อ {unit} {quote}', '{base} per {unit} {quote}'],
  sinceYesterday: ['จากเมื่อวาน', 'since yesterday'],
  since: ['จาก {date}', 'since {date}'],
  olderRate: ['เรตของสกุลนี้เป็นของวันที่ {date}', 'The rate for this currency is from {date}.'],
  timeIn: ['เวลาที่{city}', 'Time in {city}'],
  localTime: ['เวลาท้องถิ่น', 'Local time'],
  capital: ['เมืองหลวง', 'Capital'],
  centralBank: ['ธนาคารกลาง', 'Central bank'],
  issuer: ['ผู้ออกสกุลเงิน', 'Issued by'],
  usedIn: ['ใช้สกุลนี้ใน', 'Used in'],
  alsoUses: ['สกุลอื่นที่ใช้', 'Also uses'],
  usersOf: ['ประเทศและดินแดนที่ใช้{currency}', 'Where the {currency} is used'],
  close: ['ปิด', 'Close'],

  history: ['ดูกราฟย้อนหลัง 1 ปี', 'Show the past year'],
  historyLoading: ['กำลังโหลดกราฟ', 'Loading the chart'],
  historyFailed: ['โหลดกราฟไม่สำเร็จ', 'Could not load the chart.'],
  range: ['ต่ำสุด {low}  สูงสุด {high}', 'Low {low}  High {high}'],
  chartLabel: [
    'กราฟ {quote} เทียบ {base} ตั้งแต่ {from} ถึง {to} เริ่มที่ {first} ล่าสุด {last} {range}',
    'Chart of {quote} in {base} from {from} to {to}. Started at {first}, latest {last}. {range}',
  ],

  isBase: ['นี่คือสกุลเงินที่เลือกอยู่', 'This is your selected currency'],
  noRateYet: ['ยังไม่มีเรตของประเทศนี้', 'There is no rate for this country yet.'],
} as const satisfies Record<string, Text>;

export type TextKey = keyof typeof TEXTS;
