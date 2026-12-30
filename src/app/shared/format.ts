/** ใช้รูปแบบตัวเลขเดียวกันทั้งสองภาษาตาม demo ค่าที่เล็กมากแสดงเลขนัยสำคัญเพื่อไม่ให้กลายเป็น 0 */
export function formatNumber(value: number): string {
  const size = Math.abs(value);
  if (size > 0 && size < 0.1) return value.toLocaleString('en-US', { maximumSignificantDigits: 3 });
  const maximumFractionDigits = size >= 1000 ? 0 : size >= 1 ? 2 : 4;
  return value.toLocaleString('en-US', { maximumFractionDigits });
}

/**
 * เรตต่อหน่วยมีทศนิยม 2 ตำแหน่งเสมอ เช่น 34.00 ให้ตัวเลขในรายการเทียบกันง่าย
 * ต่ำกว่า 1 ใช้แบบเดิม เพราะ 2 ตำแหน่งทำให้สกุลค่าน้อยมากกลายเป็น 0.00
 */
export function formatRate(value: number): string {
  if (value < 0.99995) return formatNumber(value);
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** ตัวเลขในช่องจำนวนเงิน: ใส่ลูกน้ำให้ แต่ไม่ปัดเลขที่ผู้ใช้พิมพ์ */
export const formatInput = (value: number): string =>
  value.toLocaleString('en-US', { maximumFractionDigits: 8 });

/** ช่องว่าง ตัวอักษร หรือค่าติดลบ นับเป็น 0 */
export function parseAmount(text: string): number {
  const value = Number.parseFloat(text.replace(/[,\s]/g, ''));
  return Number.isFinite(value) && value > 0 ? value : 0;
}

/** เช่น +0.30% หรือ −0.35% (ใช้เครื่องหมายลบจริง) ค่าที่ปัดแล้วเป็นศูนย์ไม่มีเครื่องหมาย */
export function formatPercent(value: number): string {
  const text = Math.abs(value).toFixed(2);
  const sign = Number(text) === 0 ? '' : value > 0 ? '+' : '−';
  return `${sign}${text}%`;
}
