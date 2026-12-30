# รายการข้อมูลที่ต้องตรวจ

ไฟล์นี้สร้างจาก `npm run data:build` อย่าแก้ตรงนี้ ให้แก้ที่ `scripts/overrides.mjs`

ข้อมูลต้นทางดึงเมื่อ 2026-12-29 มี 236 ประเทศและดินแดน 153 สกุลเงิน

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

**ไม่แสดงเมืองหลวง** (แถวเวลายังอยู่ ใช้คำว่า "เวลาท้องถิ่น")

- อิสราเอล: สถานะของเยรูซาเลมเป็นข้อพิพาทระหว่างประเทศ
- ดินแดนปาเลสไตน์: Wikidata ให้ทั้งรอมัลลอฮ์และเยรูซาเลมตะวันออก

**เจ้าของยืนยันแล้ว**

- อิเควทอเรียลกินี: เมืองหลวงคือซิวดัดเดลาปัซ ตามกฤษฎีกา 2 ม.ค. 2026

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

**ไม่มีเมืองหลวง หรือไม่มีชื่ออังกฤษ (ซ่อนแถว):** ซาฮาราตะวันตก, ฮ่องกง, เกาะเฮิร์ดและหมู่เกาะแมกดอนัลด์, บริติชอินเดียนโอเชียนเทร์ริทอรี, มาเก๊า

**ไม่มีเขตเวลา (ซ่อนแถว):** เกาะเฮิร์ดและหมู่เกาะแมกดอนัลด์

**เมืองหลวงที่ไม่มีชื่อไทย (ใช้ชื่ออังกฤษ):** หมู่เกาะนอร์เทิร์นมาเรียนา: Saipan

**สกุลเงินหรือเรต**

- ไม่มี

**ธนาคารกลางหรือผู้ออกเงิน**

- SHP: Wikidata ให้ Bank of St. Helena ซึ่งเป็นธนาคารพาณิชย์ จึงไม่แน่ใจว่าเป็นผู้ออกเงิน จึงซ่อนแถวนี้

## ชื่อไทยของธนาคารกลาง

แก้ชื่อที่ `BANK_THAI` ใน `scripts/overrides.mjs`

**⚠️ รอยืนยัน (9)** เว็บใช้ชื่ออังกฤษไปก่อน

| สกุล    | ไทย                              | อังกฤษ                                     | หมายเหตุ                                                                              |
| ------ | -------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------ |
| ⚠️ BMD | องค์การเงินตราเบอร์มิวดา             | Bermuda Monetary Authority                | ชื่อจริงคือ Monetary Authority จึงแปลแบบเดียวกับฮ่องกงและสิงคโปร์ หรือจะใช้ "ธนาคารกลางเบอร์มิวดา" |
| ⚠️ BTN | องค์การเงินตราแห่งภูฏาน              | Royal Monetary Authority of Bhutan        | ชื่อจริงคือ Royal Monetary Authority หรือจะใช้ "ธนาคารกลางภูฏาน"                            |
| ⚠️ CDF | ธนาคารกลางคองโก                  | Central Bank of Congo                     | ไม่ได้ระบุว่าเป็นคองโกไหน (นี่คือคองโก - กินชาซา)                                             |
| ⚠️ FKP | คณะกรรมาธิการเงินตราหมู่เกาะฟอล์กแลนด์ | Falkland Island Commissioners of Currency | แปลเอง ไม่พบชื่อไทยที่ใช้กัน                                                                |
| ⚠️ KYD | องค์การเงินตราหมู่เกาะเคย์แมน         | Cayman Islands Monetary Authority         | ชื่อจริงคือ Monetary Authority หรือจะใช้ "ธนาคารกลางหมู่เกาะเคย์แมน"                          |
| ⚠️ MVR | องค์การเงินตรามัลดีฟส์                | Maldives Monetary Authority               | ชื่อจริงคือ Monetary Authority หรือจะใช้ "ธนาคารกลางมัลดีฟส์"                                 |
| ⚠️ PAB | ธนาคารแห่งชาติปานามา               | National Bank of Panama                   | เป็นธนาคารของรัฐ ปานามาไม่มีธนาคารกลาง                                                   |
| ⚠️ TWD | ธนาคารกลางไต้หวัน                  | Central Bank of the Republic of China     | ชื่อทางการคือธนาคารกลางสาธารณรัฐจีน (ไต้หวัน)                                               |
| ⚠️ XPF | สถาบันผู้ออกเงินโพ้นทะเล (IEOM)       | Institut d'émission d'outre-mer           | แปลเอง ไม่พบชื่อไทยที่ใช้กัน                                                                |

**เจ้าของตรวจแล้ว (129)** ใช้อยู่ตอนนี้

| สกุล | ไทย                                 | อังกฤษ                                                     | หมายเหตุ |
| --- | ----------------------------------- | --------------------------------------------------------- | ------- |
| AED | ธนาคารกลางสหรัฐอาหรับเอมิเรตส์          | Central Bank of the United Arab Emirates                  |         |
| AFN | ธนาคารกลางอัฟกานิสถาน                 | Da Afghanistan Bank                                       |         |
| ALL | ธนาคารกลางแอลเบเนีย                  | Bank of Albania                                           |         |
| AMD | ธนาคารกลางอาร์เมเนีย                  | Central Bank of Armenia                                   |         |
| AOA | ธนาคารกลางแองโกลา                   | National Bank of Angola                                   |         |
| ARS | ธนาคารกลางอาร์เจนตินา                 | Central Bank of Argentina                                 |         |
| AUD | ธนาคารกลางออสเตรเลีย (RBA)           | Reserve Bank of Australia                                 |         |
| AWG | ธนาคารกลางอารูบา                     | Central Bank of Aruba                                     |         |
| AZN | ธนาคารกลางอาเซอร์ไบจาน               | Central Bank of Azerbaijan                                |         |
| BAM | ธนาคารกลางบอสเนียและเฮอร์เซโกวีนา      | Central Bank of Bosnia and Herzegovina                    |         |
| BBD | ธนาคารกลางบาร์เบโดส                  | Central Bank of Barbados                                  |         |
| BDT | ธนาคารกลางบังกลาเทศ                  | Bangladesh Bank                                           |         |
| BHD | ธนาคารกลางบาห์เรน                    | Central Bank of Bahrain                                   |         |
| BIF | ธนาคารกลางบุรุนดี                      | Bank of the Republic of Burundi                           |         |
| BND | ธนาคารกลางบรูไน                      | Brunei Darussalam Central Bank                            |         |
| BOB | ธนาคารกลางโบลิเวีย                    | Central Bank of Bolivia                                   |         |
| BRL | ธนาคารกลางบราซิล                     | Central Bank of Brazil                                    |         |
| BSD | ธนาคารกลางบาฮามาส                   | Central Bank of The Bahamas                               |         |
| BWP | ธนาคารกลางบอตสวานา                  | Bank of Botswana                                          |         |
| BYN | ธนาคารกลางเบลารุส                    | National Bank of the Republic of Belarus                  |         |
| BZD | ธนาคารกลางเบลีซ                      | Central Bank of Belize                                    |         |
| CAD | ธนาคารกลางแคนาดา                    | Bank of Canada                                            |         |
| CHF | ธนาคารกลางสวิตเซอร์แลนด์ (SNB)         | Swiss National Bank                                       |         |
| CLP | ธนาคารกลางชิลี                        | Central Bank of Chile                                     |         |
| COP | ธนาคารกลางโคลอมเบีย                  | Banco de la República                                     |         |
| CRC | ธนาคารกลางคอสตาริกา                  | Central Bank of Costa Rica                                |         |
| CUP | ธนาคารกลางคิวบา                      | Central Bank of Cuba                                      |         |
| CVE | ธนาคารกลางเคปเวิร์ด                   | Bank of Cape Verde                                        |         |
| CZK | ธนาคารกลางเช็ก                       | Czech National Bank                                       |         |
| DJF | ธนาคารกลางจิบูตี                       | Central Bank of Djibouti                                  |         |
| DKK | ธนาคารกลางเดนมาร์ก                   | Danmarks Nationalbank                                     |         |
| DOP | ธนาคารกลางสาธารณรัฐโดมินิกัน            | Central Bank of the Dominican Republic                    |         |
| DZD | ธนาคารกลางแอลจีเรีย                   | Bank of Algeria                                           |         |
| EGP | ธนาคารกลางอียิปต์                      | Central Bank of Egypt                                     |         |
| ERN | ธนาคารกลางเอริเทรีย                   | Bank of Eritrea                                           |         |
| ETB | ธนาคารกลางเอธิโอเปีย                  | National Bank of Ethiopia                                 |         |
| FJD | ธนาคารกลางฟิจิ                        | Reserve Bank of Fiji                                      |         |
| GEL | ธนาคารกลางจอร์เจีย                    | National Bank of Georgia                                  |         |
| GHS | ธนาคารกลางกานา                      | Bank of Ghana                                             |         |
| GIP | รัฐบาลยิบรอลตาร์                       | Government of Gibraltar                                   |         |
| GMD | ธนาคารกลางแกมเบีย                    | Central Bank of The Gambia                                |         |
| GNF | ธนาคารกลางกินี                        | Central Bank of the Republic of Guinea                    |         |
| GTQ | ธนาคารกลางกัวเตมาลา                  | Bank of Guatemala                                         |         |
| GYD | ธนาคารกลางกายอานา                   | Bank of Guyana                                            |         |
| HNL | ธนาคารกลางฮอนดูรัส                    | Central Bank of Honduras                                  |         |
| HTG | ธนาคารกลางเฮติ                       | Bank of the Republic of Haiti                             |         |
| HUF | ธนาคารกลางฮังการี                     | Hungarian National Bank                                   |         |
| IDR | ธนาคารกลางอินโดนีเซีย                  | Bank Indonesia                                            |         |
| ILS | ธนาคารกลางอิสราเอล                   | Bank of Israel                                            |         |
| INR | ธนาคารกลางอินเดีย (RBI)               | Reserve Bank of India                                     |         |
| IQD | ธนาคารกลางอิรัก                       | Central Bank of Iraq                                      |         |
| IRR | ธนาคารกลางอิหร่าน                     | Central Bank of Iran                                      |         |
| ISK | ธนาคารกลางไอซ์แลนด์                   | Central Bank of Iceland                                   |         |
| JMD | ธนาคารกลางจาเมกา                    | Bank of Jamaica                                           |         |
| JOD | ธนาคารกลางจอร์แดน                    | Central Bank of Jordan                                    |         |
| KES | ธนาคารกลางเคนยา                     | Central Bank of Kenya                                     |         |
| KGS | ธนาคารกลางคีร์กีซสถาน                  | National Bank of the Kyrgyz Republic                      |         |
| KMF | ธนาคารกลางคอโมโรส                   | Central Bank of the Comoros                               |         |
| KPW | ธนาคารกลางเกาหลีเหนือ                 | Central Bank of the Democratic People's Republic of Korea |         |
| KWD | ธนาคารกลางคูเวต                      | Central Bank of Kuwait                                    |         |
| KZT | ธนาคารกลางคาซัคสถาน                  | National Bank of Kazakhstan                               |         |
| LBP | ธนาคารกลางเลบานอน                   | Banque du Liban                                           |         |
| LKR | ธนาคารกลางศรีลังกา                    | Central Bank of Sri Lanka                                 |         |
| LRD | ธนาคารกลางไลบีเรีย                    | Central Bank of Liberia                                   |         |
| LSL | ธนาคารกลางเลโซโท                    | Central Bank of Lesotho                                   |         |
| LYD | ธนาคารกลางลิเบีย                      | Central Bank of Libya                                     |         |
| MAD | ธนาคารกลางโมร็อกโก                   | Bank Al-Maghrib                                           |         |
| MDL | ธนาคารกลางมอลโดวา                   | National Bank of Moldova                                  |         |
| MGA | ธนาคารกลางมาดากัสการ์                 | Central Bank of Madagascar                                |         |
| MKD | ธนาคารกลางมาซิโดเนียเหนือ              | National Bank of North Macedonia                          |         |
| MMK | ธนาคารกลางเมียนมา                    | Central Bank of Myanmar                                   |         |
| MNT | ธนาคารกลางมองโกเลีย                  | Bank of Mongolia                                          |         |
| MRU | ธนาคารกลางมอริเตเนีย                  | Central Bank of Mauritania                                |         |
| MUR | ธนาคารกลางมอริเชียส                   | Bank of Mauritius                                         |         |
| MWK | ธนาคารกลางมาลาวี                     | Reserve Bank of Malawi                                    |         |
| MXN | ธนาคารกลางเม็กซิโก                    | Bank of Mexico                                            |         |
| MYR | ธนาคารกลางมาเลเซีย (BNM)             | Bank Negara Malaysia                                      |         |
| MZN | ธนาคารกลางโมซัมบิก                    | Bank of Mozambique                                        |         |
| NAD | ธนาคารกลางนามิเบีย                    | Bank of Namibia                                           |         |
| NGN | ธนาคารกลางไนจีเรีย                    | Central Bank of Nigeria                                   |         |
| NOK | ธนาคารกลางนอร์เวย์                    | Norges Bank                                               |         |
| NPR | ธนาคารกลางเนปาล                     | Nepal Rastra Bank                                         |         |
| NZD | ธนาคารกลางนิวซีแลนด์ (RBNZ)            | Reserve Bank of New Zealand                               |         |
| OMR | ธนาคารกลางโอมาน                     | Central Bank of Oman                                      |         |
| PEN | ธนาคารกลางเปรู                       | Central Reserve Bank of Peru                              |         |
| PGK | ธนาคารกลางปาปัวนิวกินี                  | Bank of Papua New Guinea                                  |         |
| PHP | ธนาคารกลางฟิลิปปินส์ (BSP)              | Bangko Sentral ng Pilipinas                               |         |
| PKR | ธนาคารกลางปากีสถาน                   | State Bank of Pakistan                                    |         |
| PLN | ธนาคารกลางโปแลนด์                    | Narodowy Bank Polski                                      |         |
| PYG | ธนาคารกลางปารากวัย                   | Central Bank of Paraguay                                  |         |
| QAR | ธนาคารกลางกาตาร์                     | Qatar Central Bank                                        |         |
| RON | ธนาคารกลางโรมาเนีย                   | National Bank of Romania                                  |         |
| RSD | ธนาคารกลางเซอร์เบีย                   | National Bank of Serbia                                   |         |
| RUB | ธนาคารกลางรัสเซีย                     | Central Bank of Russia                                    |         |
| RWF | ธนาคารกลางรวันดา                     | National Bank of Rwanda                                   |         |
| SAR | ธนาคารกลางซาอุดีอาระเบีย (SAMA)        | Saudi Central Bank                                        |         |
| SBD | ธนาคารกลางหมู่เกาะโซโลมอน             | Central Bank of Solomon Islands                           |         |
| SCR | ธนาคารกลางเซเชลส์                    | Central Bank of Seychelles                                |         |
| SDG | ธนาคารกลางซูดาน                      | Bank of Sudan                                             |         |
| SEK | ธนาคารกลางสวีเดน                     | Sveriges Riksbank                                         |         |
| SLE | ธนาคารกลางเซียร์ราลีโอน                | Bank of Sierra Leone                                      |         |
| SOS | ธนาคารกลางโซมาเลีย                   | Central Bank of Somalia                                   |         |
| SRD | ธนาคารกลางซูรินาเม                    | Centrale Bank van Suriname                                |         |
| SSP | ธนาคารกลางซูดานใต้                    | Bank of South Sudan                                       |         |
| STN | ธนาคารกลางเซาตูเมและปรินซิปี            | Central Bank of São Tomé and Príncipe                     |         |
| SYP | ธนาคารกลางซีเรีย                      | Central Bank of Syria                                     |         |
| SZL | ธนาคารกลางเอสวาตีนี                   | Central Bank of Eswatini                                  |         |
| TJS | ธนาคารกลางทาจิกิสถาน                  | National Bank of Tajikistan                               |         |
| TMT | ธนาคารกลางเติร์กเมนิสถาน               | Central Bank of Turkmenistan                              |         |
| TND | ธนาคารกลางตูนิเซีย                     | Central Bank of Tunisia                                   |         |
| TOP | ธนาคารกลางตองกา                     | National Reserve Bank of Tonga                            |         |
| TRY | ธนาคารกลางตุรกี                       | Central Bank of the Republic of Turkey                    |         |
| TTD | ธนาคารกลางตรินิแดดและโตเบโก           | Central Bank of Trinidad and Tobago                       |         |
| TZS | ธนาคารกลางแทนซาเนีย                  | Bank of Tanzania                                          |         |
| UAH | ธนาคารกลางยูเครน                     | National Bank of Ukraine                                  |         |
| UGX | ธนาคารกลางยูกันดา                     | Bank of Uganda                                            |         |
| UYU | ธนาคารกลางอุรุกวัย                     | Central Bank of Uruguay                                   |         |
| UZS | ธนาคารกลางอุซเบกิสถาน                 | Central Bank of Uzbekistan                                |         |
| VES | ธนาคารกลางเวเนซุเอลา                 | Central Bank of Venezuela                                 |         |
| VUV | ธนาคารกลางวานูอาตู                    | Reserve Bank of Vanuatu                                   |         |
| WST | ธนาคารกลางซามัว                      | Central Bank of Samoa                                     |         |
| XAF | ธนาคารแห่งรัฐแอฟริกากลาง (BEAC)        | Bank of Central African States                            |         |
| XCD | ธนาคารกลางแคริบเบียนตะวันออก (ECCB)    | Eastern Caribbean Central Bank                            |         |
| XCG | ธนาคารกลางคูราเซาและซินต์มาร์เทน        | Central Bank of Curaçao and Sint Maarten                  |         |
| XOF | ธนาคารกลางแห่งรัฐแอฟริกาตะวันตก (BCEAO) | Central Bank of West African States                       |         |
| YER | ธนาคารกลางเยเมน                     | Central Bank of Yemen                                     |         |
| ZAR | ธนาคารกลางแอฟริกาใต้                  | South African Reserve Bank                                |         |
| ZMW | ธนาคารกลางแซมเบีย                    | Bank of Zambia                                            |         |
| ZWG | ธนาคารกลางซิมบับเว                    | Reserve Bank of Zimbabwe                                  |         |

## น่าสงสัย ควรดูอีกที

**ข้อมูลที่อาจเปลี่ยน**

- อินโดนีเซีย: Wikidata ยังให้จาการ์ตา ส่วนนูซันตาราถูกทำเครื่องหมายว่ายังไม่ใช้

**CLDR กับ Wikidata ไม่ตรงกัน**

- ไม่มี

**เวลาห่างจากลองจิจูดของเมืองหลวงเกิน 2 ชั่วโมง** (อาจถูกต้อง เพราะบางประเทศเลือกเขตเวลาเอง)

- ไม่มี
