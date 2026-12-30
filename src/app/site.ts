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
    github: '',
    linkedin: '',
    web3formsKey: '',
    // key กลางที่ Web3Forms ให้ใช้กับแผนฟรี ต้องเปิด hCaptcha ในหน้าตั้งค่าฟอร์มของ Web3Forms ด้วย
    hcaptchaSiteKey: '50b2fe65-b00b-4b9e-ad62-3ba471098be2',
  }),
});
