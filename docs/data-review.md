# รายการข้อมูลที่ต้องตรวจ

ไฟล์นี้สร้างจาก `npm run data:build` อย่าแก้ตรงนี้ ให้แก้ที่ `scripts/overrides.mjs`

ข้อมูลต้นทางดึงเมื่อ 2026-12-29 มี 237 ประเทศและดินแดน 153 สกุลเงิน

## สกุลที่ตัดออก

**จับคู่กับประเทศหรือดินแดนไม่ได้ (8)**

- **ANG** กิลเดอร์แอนทิลลิส เลิกใช้แล้ว กือราเซาและซินต์มาร์เทินเปลี่ยนเป็น XCG ในปี 2025
- **CMD** หน่วยบัญชีของกลุ่มการค้า COMESA ไม่ใช่เงินของประเทศใด
- **CNH** เงินหยวนที่ซื้อขายนอกจีน เป็นเงินเดียวกับ CNY ซึ่งแสดงอยู่แล้ว
- **GGP** ปอนด์ของเกิร์นซีย์ ตรึง 1:1 กับ GBP และไม่มีรหัส ISO; CLDR ให้เกิร์นซีย์ใช้ GBP
- **IMP** ปอนด์ของเกาะแมน ตรึง 1:1 กับ GBP และไม่มีรหัส ISO; CLDR ให้เกาะแมนใช้ GBP
- **JEP** ปอนด์ของเจอร์ซีย์ ตรึง 1:1 กับ GBP และไม่มีรหัส ISO; CLDR ให้เจอร์ซีย์ใช้ GBP
- **SVC** โกลอนเอลซัลวาดอร์ เลิกใช้ในทางปฏิบัติ เอลซัลวาดอร์ใช้ USD ตั้งแต่ปี 2001
- **XDR** สิทธิพิเศษถอนเงินของ IMF ไม่ใช่เงินของประเทศ

**คริปโต (35):** AAVE, ADA, ALGO, APT, ARB, ATOM, AVAX, AXS, BCH, BTC, CHZ, CRV, DOT, ENA, ETC, ETH, FIL, HBAR, ICP, LINK, LTC, MANA, NEAR, ONDO, POL, SNX, SOL, SUI, UNI, USDC, USDT, XLM, XRP, XTZ, ZEC

**โลหะ (4):** XAG, XAU, XPD, XPT

## จุดที่เลือกแทนแหล่งข้อมูล

**ประเทศที่มีหลายสกุล**

- ปานามา: สกุลหลัก USD สกุลอื่น PAB (ตามกลุ่มดอลลาร์ใน demo: ธนบัตรที่ใช้คือดอลลาร์ ส่วนบัลบัวมีแต่เหรียญ)
- ซิมบับเว: สกุลหลัก ZWG สกุลอื่น USD (เงินที่ประเทศออกเอง ใช้คู่กับดอลลาร์)
- เฮติ: สกุลหลัก HTG สกุลอื่น USD (เงินที่ประเทศออกเอง)
- นามิเบีย: สกุลหลัก NAD สกุลอื่น ZAR (เงินที่ประเทศออกเอง ใช้คู่กับแรนด์)
- เลโซโท: สกุลหลัก LSL สกุลอื่น ZAR (เงินที่ประเทศออกเอง ใช้คู่กับแรนด์)
- ภูฏาน: สกุลหลัก BTN สกุลอื่น INR (เงินที่ประเทศออกเอง ใช้คู่กับรูปีอินเดีย)
- ดินแดนปาเลสไตน์: สกุลหลัก ILS สกุลอื่น JOD (ใช้แพร่หลายที่สุด ใช้คู่กับดีนาร์จอร์แดน)

**เมืองหลวงที่มีหลายคำตอบ**

- โบลิเวีย: ซูเกร (เมืองหลวงตามรัฐธรรมนูญ ส่วนรัฐบาลอยู่ลาปาซ)
- ศรีลังกา: ศรีชยวรรธนปุระโกฏเฏ (เมืองหลวงทางการและที่ตั้งรัฐสภา ส่วนโคลัมโบเป็นศูนย์กลางการค้า)
- มอนต์เซอร์รัต: เบรดส์ (ที่ทำการรัฐบาลจริง เพราะพลิมัทถูกทิ้งร้างจากภูเขาไฟ)
- เอสวาตีนี: อึมบาบานี (ที่ตั้งฝ่ายบริหาร ส่วนโลบัมบาเป็นที่ตั้งรัฐสภาและราชสำนัก)
- เยเมน: ซานา (เมืองหลวงตามรัฐธรรมนูญ ส่วนเอเดนเป็นที่ทำการชั่วคราว)
- แอฟริกาใต้: พริทอเรีย (ที่ตั้งฝ่ายบริหาร ประเทศนี้มีเมืองหลวงสามเมือง)

**ไม่แสดงเมืองหลวง**

- อิสราเอล: สถานะของเยรูซาเลมเป็นข้อพิพาทระหว่างประเทศ
- ดินแดนปาเลสไตน์: Wikidata ให้ทั้งรอมัลลอฮ์และเยรูซาเลมตะวันออก

**เขตเวลาที่ระบุเอง**

- ออสเตรเลีย: Australia/Sydney (แคนเบอร์ราใช้เวลาเดียวกับซิดนีย์)
- บราซิล: America/Sao_Paulo (บราซิเลียใช้เวลาเดียวกับเซาเปาลู)
- แคนาดา: America/Toronto (ออตตาวาใช้เวลาเดียวกับโทรอนโต)
- คองโก - กินชาซา: Africa/Lagos (กินชาซาอยู่ฝั่งตะวันตกของประเทศ (GMT+1))
- จีน: Asia/Shanghai (เวลาทางการของปักกิ่ง)
- เอกวาดอร์: America/Guayaquil (กีโตอยู่บนแผ่นดินใหญ่ ไม่ใช่กาลาปาโกส)
- ไมโครนีเซีย: Pacific/Guadalcanal (ปาลีกีร์อยู่บนเกาะโปนเปย์ (GMT+11))
- คิริบาส: Pacific/Tarawa (เซาท์ตาราวาอยู่บนเกาะตาราวา)
- นิวซีแลนด์: Pacific/Auckland (เวลลิงตันใช้เวลาเดียวกับออกแลนด์)
- เฟรนช์โปลินีเซีย: Pacific/Tahiti (ปาเปเอเตอยู่บนเกาะตาฮีตี)
- เฟรนช์เซาเทิร์นเทร์ริทอรีส์: Indian/Maldives (ปอโรฟร็องแซอยู่บนหมู่เกาะแกร์เกแลน (GMT+5))
- สหรัฐอเมริกา: America/New_York (วอชิงตัน ดี.ซี. ใช้เวลาฝั่งตะวันออก)
- โคโซโว: Europe/Belgrade (countries-and-timezones ไม่มีโคโซโว ซึ่งใช้เวลายุโรปกลางเหมือนเบลเกรด)

**แสดงเป็นจุด เพราะไม่มีรูปในแผนที่:** ยิบรอลตาร์

## ข้อมูลที่ขาด

**ไม่มีเมืองหลวง หรือไม่มีชื่ออังกฤษ (ซ่อนแถว):** แอนตาร์กติกา, ซาฮาราตะวันตก, ฮ่องกง, เกาะเฮิร์ดและหมู่เกาะแมกดอนัลด์, บริติชอินเดียนโอเชียนเทร์ริทอรี, มาเก๊า

**ไม่มีเขตเวลา (ซ่อนแถว):** แอนตาร์กติกา, เกาะเฮิร์ดและหมู่เกาะแมกดอนัลด์

**เมืองหลวงที่ไม่มีชื่อไทย (ใช้ชื่ออังกฤษ):** หมู่เกาะนอร์เทิร์นมาเรียนา: Saipan

**สกุลเงินหรือเรต**

- แอนตาร์กติกา (AQ): CLDR ไม่มีสกุลเงิน

**ธนาคารกลางหรือผู้ออกเงิน**

- SHP: Wikidata ให้ Bank of St. Helena ซึ่งเป็นธนาคารพาณิชย์ จึงไม่แน่ใจว่าเป็นผู้ออกเงิน จึงซ่อนแถวนี้
- SAR: Wikidata ยังใช้ชื่อเดิม "องค์การเงินตราซาอุดีอาระเบีย" แต่เปลี่ยนเป็น Saudi Central Bank แล้วเมื่อปี 2020

**ธนาคารกลางที่ไม่มีชื่อไทยใน Wikidata (132) ใช้ชื่ออังกฤษแทน**

AED: Central Bank of the United Arab Emirates · AFN: Da Afghanistan Bank · ALL: Bank of Albania · AMD: Central Bank of Armenia · ARS: Central Bank of Argentina · AUD: Reserve Bank of Australia · AWG: Central Bank of Aruba · AZN: Central Bank of Azerbaijan · BAM: Central Bank of Bosnia and Herzegovina · BBD: Central Bank of Barbados · BDT: Bangladesh Bank · BHD: Central Bank of Bahrain · BIF: Bank of the Republic of Burundi · BMD: Bermuda Monetary Authority · BND: Brunei Darussalam Central Bank · BOB: Central Bank of Bolivia · BRL: Central Bank of Brazil · BSD: Central Bank of The Bahamas · BTN: Royal Monetary Authority of Bhutan · BWP: Bank of Botswana · BYN: National Bank of the Republic of Belarus · BZD: Central Bank of Belize · CDF: Central Bank of Congo · CLP: Central Bank of Chile · COP: Banco de la República · CRC: Central Bank of Costa Rica · CUP: Central Bank of Cuba · CVE: Bank of Cape Verde · CZK: Czech National Bank · DJF: Central Bank of Djibouti · DKK: Danmarks Nationalbank · DOP: Central Bank of the Dominican Republic · DZD: Bank of Algeria · EGP: Central Bank of Egypt · ERN: Bank of Eritrea · ETB: National Bank of Ethiopia · FJD: Reserve Bank of Fiji · FKP: Falkland Island Commissioners of Currency · GEL: National Bank of Georgia · GHS: Bank of Ghana · GIP: Government of Gibraltar · GMD: Central Bank of The Gambia · GNF: Central Bank of the Republic of Guinea · GTQ: Bank of Guatemala · GYD: Bank of Guyana · HNL: Central Bank of Honduras · HTG: Bank of the Republic of Haiti · HUF: Hungarian National Bank · ILS: Bank of Israel · IQD: Central Bank of Iraq · IRR: Central Bank of Iran · ISK: Central Bank of Iceland · JMD: Bank of Jamaica · JOD: Central Bank of Jordan · KES: Central Bank of Kenya · KGS: National Bank of the Kyrgyz Republic · KMF: Central Bank of the Comoros · KWD: Central Bank of Kuwait · KYD: Cayman Islands Monetary Authority · KZT: National Bank of Kazakhstan · LBP: Banque du Liban · LKR: Central Bank of Sri Lanka · LRD: Central Bank of Liberia · LSL: Central Bank of Lesotho · LYD: Central Bank of Libya · MAD: Bank Al-Maghrib · MDL: National Bank of Moldova · MGA: Central Bank of Madagascar · MKD: National Bank of North Macedonia · MMK: Central Bank of Myanmar · MNT: Bank of Mongolia · MRU: Central Bank of Mauritania · MUR: Bank of Mauritius · MVR: Maldives Monetary Authority · MWK: Reserve Bank of Malawi · MXN: Bank of Mexico · MYR: Bank Negara Malaysia · MZN: Bank of Mozambique · NAD: Bank of Namibia · NGN: Central Bank of Nigeria · NOK: Norges Bank · NPR: Nepal Rastra Bank · NZD: Reserve Bank of New Zealand · OMR: Central Bank of Oman · PAB: National Bank of Panama · PEN: Central Reserve Bank of Peru · PGK: Bank of Papua New Guinea · PHP: Bangko Sentral ng Pilipinas · PKR: State Bank of Pakistan · PLN: Narodowy Bank Polski · PYG: Central Bank of Paraguay · QAR: Qatar Central Bank · RON: National Bank of Romania · RSD: National Bank of Serbia · RUB: Central Bank of Russia · RWF: National Bank of Rwanda · SAR: Saudi Central Bank · SBD: Central Bank of Solomon Islands · SCR: Central Bank of Seychelles · SDG: Bank of Sudan · SEK: Sveriges Riksbank · SLE: Bank of Sierra Leone · SOS: Central Bank of Somalia · SRD: Centrale Bank van Suriname · SSP: Bank of South Sudan · STN: Central Bank of São Tomé and Príncipe · SYP: Central Bank of Syria · SZL: Central Bank of Eswatini · TJS: National Bank of Tajikistan · TMT: Central Bank of Turkmenistan · TND: Central Bank of Tunisia · TOP: National Reserve Bank of Tonga · TRY: Central Bank of the Republic of Turkey · TTD: Central Bank of Trinidad and Tobago · TWD: Central Bank of the Republic of China · TZS: Bank of Tanzania · UAH: National Bank of Ukraine · UGX: Bank of Uganda · UYU: Central Bank of Uruguay · UZS: Central Bank of Uzbekistan · VES: Central Bank of Venezuela · VUV: Reserve Bank of Vanuatu · WST: Central Bank of Samoa · XAF: Bank of Central African States · XCD: Eastern Caribbean Central Bank · XCG: Central Bank of Curaçao and Sint Maarten · XOF: Central Bank of West African States · XPF: Institut d'émission d'outre-mer · YER: Central Bank of Yemen · ZAR: South African Reserve Bank · ZMW: Bank of Zambia · ZWG: Reserve Bank of Zimbabwe

## น่าสงสัย ควรดูอีกที

**ข้อมูลที่อาจเปลี่ยน**

- อิเควทอเรียลกินี: Wikidata ระบุว่าเมืองหลวงย้ายจากมาลาโบไปซิวดัดเดลาปัซแล้ว
- อินโดนีเซีย: Wikidata ยังให้จาการ์ตา ส่วนนูซันตาราถูกทำเครื่องหมายว่ายังไม่ใช้

**CLDR กับ Wikidata ไม่ตรงกัน**

- ไม่มี

**เวลาห่างจากลองจิจูดของเมืองหลวงเกิน 2 ชั่วโมง** (อาจถูกต้อง เพราะบางประเทศเลือกเขตเวลาเอง)

- ไม่มี

**ใช้สกุลนี้ แต่ไม่อยู่ในกลุ่มของ demo**

- EUR: หมู่เกาะโอลันด์, เซนต์บาร์เธเลมี, เซนต์มาร์ติน, แซงปีแยร์และมีเกอลง, เฟรนช์เซาเทิร์นเทร์ริทอรีส์
- USD: บริติชอินเดียนโอเชียนเทร์ริทอรี
