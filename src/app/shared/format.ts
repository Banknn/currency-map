/** ใช้รูปแบบตัวเลขเดียวกันทั้งสองภาษาตาม demo ค่าที่เล็กมากแสดงเลขนัยสำคัญเพื่อไม่ให้กลายเป็น 0 */
export function formatNumber(value: number): string {
  const size = Math.abs(value);
  if (size > 0 && size < 0.1) return value.toLocaleString('en-US', { maximumSignificantDigits: 3 });
  const maximumFractionDigits = size >= 1000 ? 0 : size >= 1 ? 2 : 4;
  return value.toLocaleString('en-US', { maximumFractionDigits });
}

/** เช่น +0.30% หรือ −0.35% (ใช้เครื่องหมายลบจริง) ค่าที่ปัดแล้วเป็นศูนย์ไม่มีเครื่องหมาย */
export function formatPercent(value: number): string {
  const text = Math.abs(value).toFixed(2);
  const sign = Number(text) === 0 ? '' : value > 0 ? '+' : '−';
  return `${sign}${text}%`;
}
