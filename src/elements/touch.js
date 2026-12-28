import { Base, define, emit, ICON, make, say, svg, uid } from '../base.js';
import { damp, ease, flip, pop, reducedMotion } from '../motion.js';

/** พับหายไปทั้งความสูง แล้วของข้างล่างเลื่อนขึ้นมาแทน */
const collapse = async el => {
  el.inert = true;
  el.style.overflow = 'clip';
  await el.animate(
    { height: [`${el.offsetHeight}px`, '0px'], opacity: [1, 0], marginBlock: [getComputedStyle(el).marginBlock, '0px'], paddingBlock: [getComputedStyle(el).paddingBlock, '0px'] },
    { duration: reducedMotion() ? 0 : 240, easing: ease.out, fill: 'forwards' }).finished.catch(() => {});
};

const TONES = { info: ICON.info, good: ICON.check, warn: ICON.warn, bad: ICON.close };
/** ข้อความแจ้งในหน้า tone คือ info, good, warn, bad ใส่ closable ให้ปิดได้ <feel-alert tone="warn" closable>…</feel-alert> */
export class FeelAlert extends Base {
  #ready;
  connectedCallback() {
    if (this.#ready) return;
    this.#ready = true;
    const tone = this.getAttribute('tone') ?? 'info', body = make('div', '');
    body.append(...this.childNodes);
    if (!this.hasAttribute('role')) this.setAttribute('role', tone === 'bad' ? 'alert' : 'status');
    this.append(svg(TONES[tone] ?? TONES.info), body);
    if (!this.hasAttribute('closable')) return;
    const x = make('button', 'feel-round', { type: 'button', 'aria-label': say(this, 'Dismiss', 'ปิด') });
    x.append(svg(ICON.close));
    x.onclick = () => this.hide();
    this.append(x);
  }
  async hide() {
    if (this.hidden) return;
    await collapse(this);
    this.hidden = true;
    emit(this, 'feel-close');
  }
  show() {
    if (!this.hidden) return;
    this.hidden = this.inert = false;
    this.style.overflow = '';
    for (const a of this.getAnimations()) a.cancel();
    this.animate({ opacity: [0, 1], transform: [reducedMotion() ? 'none' : 'translateY(-8px)', 'none'] }, { duration: 260, easing: ease.out });
    pop(this.firstChild, { delay: 80 });
  }
}
define('feel-alert', FeelAlert);

/** ลากเส้นเทียบภาพก่อนและหลัง <feel-compare value="50" aria-label="ก่อนและหลัง"><img alt="ก่อน"><img alt="หลัง"></feel-compare> */
export class FeelCompare extends Base {
  #range;
  get value() { return Number(this.#range.value); }
  set value(v) { this.#range.value = v; this.#draw(); }
  connectedCallback() {
    if (this.#range) return;
    const r = this.#range = make('input', '', { type: 'range', min: 0, max: 100, step: 'any', 'aria-label': this.getAttribute('aria-label') ?? say(this, 'Compare', 'เปรียบเทียบ') });
    r.value = this.getAttribute('value') ?? 50;
    const line = make('span', 'feel-compare__line', { 'aria-hidden': 'true' }), knob = make('i', '');
    knob.append(svg('<path d="M9.5 8L6 12l3.5 4M14.5 8L18 12l-3.5 4"/>'));
    line.append(knob);
    this.append(line, r);
    // กดที่ไหนเส้นเลื่อนไปหา แต่ตอนลากต้องติดนิ้วทันที
    r.addEventListener('pointermove', e => { if (e.buttons) this.toggleAttribute('data-drag', true); });
    for (const type of ['pointerup', 'pointercancel']) r.addEventListener(type, () => this.toggleAttribute('data-drag', false));
    r.addEventListener('keydown', e => {
      const by = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key];
      if (by) { e.preventDefault(); this.value += by; }
    });
    r.addEventListener('input', () => this.#draw());
    this.#draw();
  }
  #draw() { this.style.setProperty('--feel-at', `${this.#range.value}%`); this.#range.setAttribute('aria-valuetext', `${Math.round(this.#range.value)}%`); }
}
define('feel-compare', FeelCompare);

/** รายการที่จัดลำดับได้ ลากที่จับ หรือโฟกัสที่จับแล้วกดลูกศร <feel-reorder><ul><li data-value="a">…</li></ul></feel-reorder> */
export class FeelReorder extends Base {
  #list; #live;
  get order() { return [...this.#list.children].map(li => li.dataset.value ?? li.querySelector('.feel-reorder__text').textContent.trim()); }
  connectedCallback() {
    if (this.#list || !(this.#list = this.querySelector('ul, ol'))) return;
    this.append(this.#live = make('span', 'feel-sr', { role: 'status' }));
    for (const li of this.#list.children) {
      const text = make('span', 'feel-reorder__text');
      text.append(...li.childNodes);
      const grip = make('button', 'feel-round feel-reorder__grip', { type: 'button', 'aria-label': `${say(this, 'Move', 'ย้าย')} ${text.textContent.trim()}`, 'aria-description': say(this, 'Use the up and down arrows', 'ใช้ลูกศรขึ้นลง') });
      grip.append(svg(ICON.grip));
      li.append(text, grip);
      this.#wire(li, grip);
    }
  }
  #wire(li, grip) {
    let start = null, before;
    const others = () => [...this.#list.children].filter(o => o !== li);
    grip.addEventListener('keydown', e => {
      const to = { ArrowUp: li.previousElementSibling, ArrowDown: li.nextElementSibling }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      if (!to) return;
      flip(this.#list.children, () => { if (e.key === 'ArrowUp') to.before(li); else to.after(li); }, { duration: 200 });
      grip.focus();
      this.#tell(li);
    });
    grip.addEventListener('pointerdown', e => { if (e.button) return; grip.setPointerCapture(e.pointerId); start = e.clientY; before = this.order.join(); li.toggleAttribute('data-lift', true); });
    grip.addEventListener('pointermove', e => {
      if (start === null) return;
      const put = () => { li.style.transform = `translateY(${e.clientY - start}px)`; };
      put();
      const up = li.previousElementSibling, down = li.nextElementSibling, r = li.getBoundingClientRect(), mid = o => { const b = o.getBoundingClientRect(); return b.top + b.height / 2; };
      const swap = up && r.top < mid(up) ? () => up.before(li) : down && r.bottom > mid(down) ? () => down.after(li) : null;
      if (!swap) return;
      const was = li.offsetTop;
      flip(others(), swap, { duration: 200 });
      start += li.offsetTop - was; // ที่อยู่จริงเปลี่ยน แต่ของต้องอยู่ใต้นิ้วเหมือนเดิม
      put();
    });
    const end = () => {
      if (start === null) return;
      start = null;
      li.toggleAttribute('data-lift', false);
      flip([li], () => { li.style.transform = ''; }, { duration: 220 });
      if (this.order.join() !== before) this.#tell(li);
    };
    // การย้ายใน DOM ทำให้หลุด capture ได้ จึงฟังทั้งสองทาง
    for (const type of ['pointerup', 'pointercancel']) grip.addEventListener(type, end);
  }
  #tell(li) {
    const all = [...this.#list.children], n = all.indexOf(li) + 1;
    this.#live.textContent = say(this, `${n} of ${all.length}`, `ลำดับ ${n} จาก ${all.length}`);
    emit(this, 'feel-change', { order: this.order });
  }
}
define('feel-reorder', FeelReorder);

/** แถวที่ปัดซ้ายเพื่อเห็นปุ่ม มีปุ่มสามจุดให้คนที่ปัดไม่ได้ <feel-swipe><div>ข้อความ</div><button value="delete">ลบ</button></feel-swipe> */
export class FeelSwipe extends Base {
  #front; #acts; #dots; #x = 0;
  connectedCallback() {
    if (this.#front || !(this.#front = this.querySelector(':scope > div'))) return;
    const f = this.#front, acts = this.#acts = make('span', 'feel-swipe__acts');
    acts.append(...this.querySelectorAll(':scope > button'));
    acts.inert = true;
    f.classList.add('feel-swipe__front');
    this.#dots = make('button', 'feel-round', { type: 'button', 'aria-expanded': 'false', 'aria-label': `${say(this, 'Actions for', 'ตัวเลือกของ')} ${f.textContent.trim()}` });
    this.#dots.append(svg(ICON.dots));
    this.#dots.onclick = () => this.toggle();
    f.append(this.#dots);
    this.prepend(acts);
    acts.addEventListener('click', e => { const b = e.target.closest('button'); if (b) emit(this, 'feel-select', { value: b.value }); });
    let from = null, start = 0;
    f.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button, a, input')) return; f.setPointerCapture(e.pointerId); from = e.clientX; start = this.#x; });
    f.addEventListener('pointermove', e => {
      if (from === null) return;
      const v = start + e.clientX - from, w = acts.offsetWidth;
      this.#put(v > 0 ? damp(v, 30) : v < -w ? -w - damp(-w - v, 60) : v, false);
    });
    const end = () => { if (from === null) return; from = null; this.toggle(start ? this.#x < -acts.offsetWidth * 0.75 : this.#x < -acts.offsetWidth * 0.3); };
    f.addEventListener('pointerup', end); f.addEventListener('pointercancel', end);
  }
  toggle(open = !this.hasAttribute('open')) {
    this.toggleAttribute('open', open);
    this.#acts.inert = !open;
    this.#dots.setAttribute('aria-expanded', String(open));
    this.#put(open ? -this.#acts.offsetWidth : 0, true);
  }
  /** พับแถวแล้วเอาออก */
  async dismiss() { await collapse(this); this.remove(); }
  #put(x, soft) { this.#x = x; this.#front.style.transition = soft && !reducedMotion() ? '' : 'none'; this.#front.style.transform = `translateX(${x}px)`; }
}
define('feel-swipe', FeelSwipe);

/** ข้อความยาวที่ย่อไว้ก่อน <feel-more lines="2"><p>…</p></feel-more> */
export class FeelMore extends Base {
  #body; #btn; #size;
  connectedCallback() {
    if (!this.#body) {
      if (!(this.#body = this.firstElementChild)) return;
      this.#body.classList.add('feel-more__body');
      this.#body.id ||= uid('feel-more');
      this.#body.style.setProperty('--feel-lines', this.getAttribute('lines') ?? 3);
      const b = this.#btn = make('button', 'feel-more__btn', { type: 'button', 'aria-expanded': 'false', 'aria-controls': this.#body.id });
      b.onclick = () => this.#toggle();
      this.append(b);
      this.#label();
      this.#size = new ResizeObserver(() => { if (!this.hasAttribute('open')) b.hidden = this.#body.scrollHeight <= this.#body.clientHeight + 1; });
    }
    this.#size.observe(this.#body);
  }
  disconnectedCallback() { this.#size?.disconnect(); }
  #label() { this.#btn.textContent = this.hasAttribute('open') ? say(this, 'Show less', 'ย่อ') : say(this, 'Read more', 'อ่านต่อ'); }
  #toggle() {
    const p = this.#body, from = p.offsetHeight, open = this.toggleAttribute('open'), to = p.offsetHeight;
    this.#btn.setAttribute('aria-expanded', String(open));
    this.#label();
    if (reducedMotion()) return;
    // ตอนย่อ เปิดข้อความเต็มไว้จนพับเสร็จ ไม่ให้บรรทัดหายไปก่อน
    p.classList.add('feel-more__moving');
    p.animate({ height: [`${from}px`, `${to}px`] }, { duration: 300, easing: ease.out }).finished.catch(() => {}).then(() => p.classList.remove('feel-more__moving'));
  }
}
define('feel-more', FeelMore);

/** ปุ่มหยิบใส่ตะกร้าที่กลายเป็นตัวเพิ่มลด เหลือศูนย์แล้วกลับเป็นปุ่ม <feel-add max="9"><button class="feel-btn">หยิบใส่ตะกร้า</button></feel-add> */
export class FeelAdd extends Base {
  #btn; #step;
  get value() { return this.#step.hidden ? 0 : this.#step.value; }
  set value(v) { if (v > 0) this.#step.value = v; this.#swap(v > 0); }
  connectedCallback() {
    if (this.#btn || !(this.#btn = this.querySelector('button'))) return;
    this.#btn.type = 'button';
    this.#step = make('feel-stepper', '', { min: 0, max: this.getAttribute('max') ?? 99, value: 1, 'aria-label': say(this, 'Quantity', 'จำนวน') });
    this.#step.hidden = true;
    this.append(this.#step);
    this.#btn.addEventListener('click', () => { this.value = 1; this.#step.lastElementChild.focus({ focusVisible: false }); this.#tell(1); });
    this.#step.addEventListener('feel-change', e => { e.stopPropagation(); const v = e.detail.value; if (!v) { this.value = 0; this.#btn.focus({ focusVisible: false }); } this.#tell(v); });
  }
  #tell(value) { emit(this, 'feel-change', { value }); }
  #swap(on) {
    const from = on ? this.#btn : this.#step, to = on ? this.#step : this.#btn;
    if (from.hidden) return;
    const was = from.offsetWidth;
    from.hidden = true; to.hidden = false;
    if (!reducedMotion()) to.animate({ width: [`${was}px`, `${to.offsetWidth}px`] }, { duration: 280, easing: ease.out });
    to.animate({ opacity: [0.3, 1] }, 200);
  }
}
define('feel-add', FeelAdd);
