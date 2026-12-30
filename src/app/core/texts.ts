import { Text } from './country.service';

/** ข้อความทั้งหมดบนหน้าจอ [ไทย, อังกฤษ] */
export const TEXTS = {
  title: ['แผนที่ค่าเงินโลก', 'World currency map'],
  language: ['ภาษา', 'Language'],
  selectedCurrency: ['สกุลเงินที่เลือก', 'Selected currency'],
  popular: ['ยอดนิยม', 'Popular'],
  allCurrencies: ['ทั้งหมด', 'All currencies'],

  findCountry: ['ค้นหาประเทศ', 'Find a country'],
  noMatch: ['ไม่พบประเทศที่ค้นหา', 'No countries found'],
  noRate: ['ไม่มีเรต', 'No rate'],

  rateDate: ['เรตวันที่ {date}', 'Rates for {date}'],
  fetchedAt: ['ดึงข้อมูลเมื่อ {time} น. ({zone})', 'last checked at {time} ({zone})'],
  staleRates: [
    'ดึงเรตใหม่ไม่สำเร็จ กำลังใช้เรตที่เก็บไว้',
    'We couldn’t get the latest rates, so you’re seeing the last saved ones.',
  ],
  ratesLoading: ['กำลังโหลดอัตราแลกเปลี่ยน', 'Loading exchange rates…'],
  ratesFailed: ['โหลดอัตราแลกเปลี่ยนไม่สำเร็จ', 'Exchange rates didn’t load.'],
  dataFailed: ['โหลดแผนที่ไม่สำเร็จ', 'The map didn’t load.'],
  retry: ['ลองใหม่', 'Try again'],

  map: ['แผนที่', 'Map'],
  mapLabel: ['แผนที่โลกพร้อมอัตราแลกเปลี่ยน', 'World map with exchange rates'],
  zoomIn: ['ซูมเข้า', 'Zoom in'],
  zoomOut: ['ซูมออก', 'Zoom out'],

  wholeWorld: ['ดูทั้งโลก', 'Whole world'],
  now: ['ตอนนี้แลกได้เท่าไร', 'What your money is worth'],
  amount: ['จำนวนเงิน', 'Amount'],
  showAll: ['ดูทั้งหมด ({count} สกุล)', 'Show all {count} currencies'],
  showPopular: ['แสดงเฉพาะยอดนิยม', 'Show popular currencies only'],
  per: ['{base} ต่อ {unit} {quote}', '{base} per {unit} {quote}'],
  perOne: ['{base} ต่อ 1 {quote}', '{base} per {quote}'],
  sinceYesterday: ['จากเมื่อวาน', 'since yesterday'],
  since: ['จาก {date}', 'since {date}'],
  olderRate: ['เรตของสกุลนี้เป็นของวันที่ {date}', 'This rate is from {date}.'],
  timeIn: ['เวลาที่{city}', 'Time in {city}'],
  localTime: ['เวลาท้องถิ่น', 'Local time'],
  capital: ['เมืองหลวง', 'Capital'],
  centralBank: ['ธนาคารกลาง', 'Central bank'],
  issuer: ['ผู้ออกสกุลเงิน', 'Issued by'],
  usedIn: ['ใช้สกุลนี้ใน', 'Used in'],
  alsoUses: ['สกุลอื่นที่ใช้', 'Also uses'],
  usersOf: ['ประเทศและดินแดนที่ใช้{currency}', 'Where {code} is used'],
  close: ['ปิด', 'Close'],

  history: ['ดูกราฟย้อนหลัง 1 ปี', 'Show 1-year chart'],
  historyLoading: ['กำลังโหลดกราฟ', 'Loading chart…'],
  historyFailed: ['โหลดกราฟไม่สำเร็จ', 'The chart didn’t load.'],
  range: ['ต่ำสุด {low}  สูงสุด {high}', 'Low {low}  High {high}'],
  chartLabel: [
    'กราฟ {quote} เทียบ {base} ตั้งแต่ {from} ถึง {to} เริ่มที่ {first} ล่าสุด {last} {range}',
    'Chart of {quote} in {base} from {from} to {to}. Started at {first}, latest {last}. {range}',
  ],

  isBase: ['นี่คือสกุลเงินที่เลือกอยู่', 'This is your selected currency'],
  noRateYet: ['ยังไม่มีเรตของประเทศนี้', 'We don’t have a rate for this country yet.'],

  ratesCredit: ['อัตราแลกเปลี่ยน', 'Exchange rates'],
  about: ['เกี่ยวกับข้อมูล', 'About the data'],
  aboutRates: [
    'เรตในเว็บนี้เป็นเรตกลางเพื่อใช้อ้างอิงเท่านั้น อาจล่าช้าหรือคลาดเคลื่อน และไม่ใช่เรตที่ธนาคารหรือร้านแลกเงินใช้จริง',
    'These are mid-market rates, for reference only. They can be late or slightly off, and a bank or exchange counter will offer you a different rate.',
  ],
  aboutService: [
    'เว็บนี้ไม่ได้ให้บริการแลกเงิน ไม่ใช่คำแนะนำการลงทุน และไม่เกี่ยวข้องกับธนาคารกลางที่กล่าวถึง',
    'This site doesn’t exchange money or give investment advice, and it isn’t affiliated with any of the central banks it mentions.',
  ],
  aboutBorders: [
    'เส้นเขตแดนมาจากชุดข้อมูลแผนที่ ใช้แสดงผลเท่านั้น ไม่ได้แสดงจุดยืนเรื่องดินแดน',
    'Borders come from the map dataset. They’re shown for display only and don’t reflect a position on any territory.',
  ],
  sources: ['แหล่งข้อมูลและ license', 'Sources and licences'],
  countryData: ['ข้อมูลประเทศ', 'Country data'],
  libraries: ['ไลบรารี', 'Libraries'],
  typeface: ['ฟอนต์', 'Typeface'],
  publicDomain: ['สาธารณสมบัติ', 'public domain'],
  fullLicences: ['อ่าน license ฉบับเต็ม', 'Read the full licences'],

  report: ['แจ้งปัญหา', 'Report a problem'],
  topic: ['เรื่องที่พบ', 'What’s it about?'],
  topicPick: ['เลือกเรื่อง', 'Choose a topic'],
  topicRate: ['เรตหรือข้อมูลไม่ถูกต้อง', 'A rate or fact is wrong'],
  topicMap: ['แผนที่หรือการใช้งานมีปัญหา', 'The map or something else isn’t working'],
  topicText: ['คำแปลหรือข้อความ', 'Wording or translation'],
  topicOther: ['อื่นๆ', 'Something else'],
  details: ['รายละเอียด', 'Details'],
  detailsMissing: ['กรุณาเขียนรายละเอียด', 'Please add some details.'],
  email: ['อีเมล หากต้องการให้ติดต่อกลับ (ไม่บังคับ)', 'Email, if you’d like a reply (optional)'],
  reportContext: [
    'ระบบจะส่งสกุลเงินและประเทศที่ดูอยู่ ภาษา ขนาดหน้าจอ และเบราว์เซอร์ไปด้วย',
    'We’ll also include the currency and country you’re viewing, your language, screen size and browser.',
  ],
  reportPrivacy: [
    'ข้อความส่งผ่าน Web3Forms และใช้เพื่อแก้ปัญหาเท่านั้น ใช้ hCaptcha กันสแปม',
    'Messages are sent through Web3Forms and only used to fix problems. hCaptcha helps block spam.',
  ],
  reportOff: ['ฟอร์มนี้ยังไม่เปิดใช้งาน', 'This form isn’t available yet.'],
  captchaMissing: ['กรุณายืนยันว่าไม่ใช่บอตก่อนส่ง', 'Please confirm you’re not a bot before sending.'],
  captchaFailed: [
    'โหลดตัวกันสแปมไม่สำเร็จ จึงยังส่งไม่ได้',
    'The spam check didn’t load, so the form can’t be sent yet.',
  ],
  send: ['ส่ง', 'Send'],
  sending: ['กำลังส่ง', 'Sending…'],
  sent: ['ส่งแล้ว ขอบคุณที่ช่วยแจ้ง', 'Sent. Thanks for letting us know!'],
  sendFailed: [
    'ส่งไม่สำเร็จ ข้อความที่พิมพ์ยังอยู่ ลองส่งอีกครั้ง',
    'Your message wasn’t sent, but it’s still here. Please try again.',
  ],
  sendTooOften: [
    'มีการส่งถี่เกินไป ข้อความที่พิมพ์ยังอยู่ รอสักครู่แล้วลองใหม่',
    'Too many messages at once. Yours is still here, so please try again in a moment.',
  ],
} as const satisfies Record<string, Text>;

export type TextKey = keyof typeof TEXTS;
