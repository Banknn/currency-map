import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it('แสดงชื่อเว็บ', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toBe('แผนที่ค่าเงินโลก');
  });
});
