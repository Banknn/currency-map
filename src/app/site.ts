import { InjectionToken } from '@angular/core';

export interface Site {
  /** ลิงก์ที่ว่างไว้จะไม่แสดง */
  github: string;
  linkedin: string;
  /** ขอได้ที่ https://web3forms.com ใส่ในโค้ดฝั่งหน้าเว็บได้ ถ้าว่าง ฟอร์มแจ้งปัญหาจะปิดอยู่ */
  web3formsKey: string;
  hcaptchaSiteKey: string;
}

/** ค่าที่เจ้าของเว็บเติมเอง */
export const SITE = new InjectionToken<Site>('Site', {
  factory: () => ({
    github: 'https://github.com/Banknn/currency-map',
    linkedin: 'https://www.linkedin.com/in/thanaphon-ruchikanchanarat-157571302/',
    web3formsKey: '2f8e625c-9c0b-4ed3-b038-65645a303a4c',
    // key กลางที่ Web3Forms ให้ใช้กับแผนฟรี ต้องเปิด hCaptcha ในหน้าตั้งค่าฟอร์มของ Web3Forms ด้วย
    // ลองในเครื่องต้องเปิดผ่าน 127.0.0.1 เพราะ hCaptcha ไม่ทำงานบน localhost: npm start -- --host 127.0.0.1
    hcaptchaSiteKey: '50b2fe65-b00b-4b9e-ad62-3ba471098be2',
  }),
});
