import { Base, define, emit, ICON, isThai, make, say, svg } from '../base.js';
import { ease, play, pop, reducedMotion } from '../motion.js';

const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s ?? ''); return m ? new Date(m[1], m[2] - 1, m[3]) : null; };
const shift = (d, days) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
// เลื่อนเดือนโดยไม่ข้ามไปอีกเดือน เช่น 31 ม.ค. ไปเป็น 28 ก.พ.
const shiftMonth = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate()));

/**
 * ปฏิทินเลือกวัน เลือกแล้วส่ง "feel-change" <feel-calendar value="2027-02-12"></feel-calendar>
 * ลูกศรเลื่อนวัน PageUp และ PageDown เลื่อนเดือน ใช้ปี พ.ศ. เมื่ออยู่ใต้ lang="th"
 */
export class FeelCalendar extends Base {
  static observedAttributes = ['value'];
  #at; #title; #grid;
  get value() { return this.getAttribute('value') ?? ''; }
  set value(v) { this.setAttribute('value', v); }

  connectedCallback() {
    if (!this.#grid) {
      const head = make('div', 'feel-calendar__head'), nav = (icon, label, by) => {
        const b = make('button', 'feel-round', { type: 'button', 'aria-label': label });
        b.append(svg(ICON[icon]));
        b.onclick = () => { this.#at = shiftMonth(this.#at, by); this.#render(); this.#slide(by); };
        return b;
      };
      this.#title = make('span', '', { 'aria-live': 'polite' });
      head.append(this.#title, nav('left', say(this, 'Previous month', 'เดือนก่อน'), -1), nav('right', say(this, 'Next month', 'เดือนถัดไป'), 1));
      this.append(head, this.#grid = make('div', 'feel-calendar__grid'));
      this.#at = parse(this.value) ?? new Date();
      this.#grid.addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.#pick(b.dataset.day); });
      this.#grid.addEventListener('keydown', e => {
        const days = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], months = { PageUp: -1, PageDown: 1 }[e.key];
        if (!days && !months) return;
        e.preventDefault();
        this.#at = days ? shift(this.#at, days) : shiftMonth(this.#at, months);
        this.#render();
        this.#grid.querySelector('[tabindex="0"]').focus();
      });
    }
    this.#render();
  }
  attributeChangedCallback() { if (this.#grid) { this.#at = parse(this.value) ?? this.#at; this.#render(); } }

  #pick(day) {
    this.value = day;
    const b = this.#grid.querySelector('[tabindex="0"]');
    b.focus();
    pop(b);
    emit(this, 'feel-change', { value: day });
  }
  /** เดือนถัดไปเข้ามาจากขวา เดือนก่อนเข้ามาจากซ้าย ส่วนปุ่มลูกศรบนคีย์บอร์ดเปลี่ยนทันที */
  #slide(by) {
    const frames = { opacity: [0, 1], transform: [reducedMotion() ? 'none' : `translateX(${by * 18}px)`, 'none'] };
    for (const el of [this.#title, ...this.#grid.querySelectorAll('button')]) play(el, frames, { duration: 260, easing: ease.out });
  }
  #render() {
    const at = this.#at, y = at.getFullYear(), m = at.getMonth(), first = new Date(y, m, 1), today = iso(new Date());
    const locale = isThai(this) ? 'th-TH' : 'en-US', fmt = o => new Intl.DateTimeFormat(locale, o), long = fmt({ dateStyle: 'full' }), short = fmt({ weekday: isThai(this) ? 'narrow' : 'short' });
    this.#title.textContent = fmt({ month: 'long', year: 'numeric' }).format(first);
    const names = Array.from({ length: 7 }, (_, i) => {
      const s = make('span', '', { 'aria-hidden': 'true' });
      s.textContent = short.format(new Date(2023, 0, 1 + i));
      return s;
    });
    const days = Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => {
      const d = new Date(y, m, i + 1), key = iso(d);
      const b = make('button', '', { type: 'button', 'data-day': key, 'aria-label': long.format(d), tabindex: i + 1 === at.getDate() ? 0 : -1 });
      b.textContent = i + 1;
      b.setAttribute('aria-pressed', String(key === this.value));
      if (key === today) b.setAttribute('aria-current', 'date');
      if (!i) b.style.gridColumnStart = first.getDay() + 1;
      return b;
    });
    this.#grid.replaceChildren(...names, ...days);
  }
}
define('feel-calendar', FeelCalendar);
