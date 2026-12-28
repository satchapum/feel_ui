import { Base, define, make, say } from '../base.js';
import { bendEdges, flatten } from '../glass.js';
import { play, reducedMotion } from '../motion.js';

/** เลนส์กระจกที่ลากไปบนภาพหรือข้อความได้ ขอบหักเหสิ่งที่อยู่ข้างหลัง <feel-lens size="120" bend="100"><img src="lake.jpg" alt=""></feel-lens> */
export class FeelLens extends Base {
  static observedAttributes = ['size', 'bend'];
  #drop; #watch; #x = 0.5; #y = 0.5; #slow = { x: 0, y: 0 }; #frame;
  connectedCallback() {
    if (!this.#drop) {
      const d = this.#drop = make('div', 'feel-lens__drop', { role: 'button', tabindex: 0, 'aria-label': say(this, 'Glass lens, move it with the arrow keys', 'เลนส์กระจก เลื่อนด้วยปุ่มลูกศร') });
      this.append(d);
      let from;
      d.addEventListener('pointerdown', e => {
        if (e.button) return;
        e.preventDefault(); d.focus({ focusVisible: false }); d.setPointerCapture(e.pointerId);
        from = { x: e.clientX - this.#x * this.#room.x, y: e.clientY - this.#y * this.#room.y };
        d.toggleAttribute('data-held', true);
      });
      d.addEventListener('pointermove', e => {
        if (!from) return;
        const { x: rx, y: ry } = this.#room;
        this.#slow = { x: this.#slow.x * 0.6 + e.movementX * 0.4, y: this.#slow.y * 0.6 + e.movementY * 0.4 };
        this.#go((e.clientX - from.x) / rx, (e.clientY - from.y) / ry);
        this.#jelly();
      });
      const end = () => {
        if (!from) return;
        from = null;
        d.toggleAttribute('data-held', false);
        const was = getComputedStyle(d).scale;
        cancelAnimationFrame(this.#frame); this.#frame = null; this.#slow = { x: 0, y: 0 };
        d.style.scale = '';
        if (!reducedMotion()) play(d, { scale: [was === 'none' ? '1.06' : was, '1'] }, { duration: 700, easing: 'linear(0, .5 9%, 1.12 20%, 1.2 27%, .94 44%, 1.03 62%, .99 80%, 1)' }, this);
      };
      d.addEventListener('pointerup', end); d.addEventListener('pointercancel', end);
      d.addEventListener('keydown', e => {
        const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!by) return;
        e.preventDefault();
        const { x: a, y: b } = this.#room;
        this.#go(this.#x + by[0] * 24 / a, this.#y + by[1] * 24 / b);
      });
      this.#watch = new ResizeObserver(() => { this.#go(this.#x, this.#y); this.#bend(); });
    }
    this.#watch.observe(this); this.#watch.observe(this.#drop);
  }
  disconnectedCallback() { this.#watch?.disconnect(); cancelAnimationFrame(this.#frame); if (this.#drop) flatten(this.#drop); }
  attributeChangedCallback() { if (this.#drop) this.#bend(); }
  get #room() { return { x: Math.max(1, this.clientWidth - this.#drop.offsetWidth), y: Math.max(1, this.clientHeight - this.#drop.offsetHeight) }; }
  #bend() {
    const size = Number(this.getAttribute('size')) || 120, bend = this.getAttribute('bend');
    this.#drop.style.setProperty('--feel-lens-size', `${size}px`);
    bendEdges(this.#drop, bend === null ? 1 : Math.max(0, Math.min(150, Number(bend) || 0)) / 100);
  }
  #go(x, y) {
    this.#x = Math.max(0, Math.min(1, x)); this.#y = Math.max(0, Math.min(1, y));
    const { x: a, y: b } = this.#room;
    this.#drop.style.translate = `${this.#x * a}px ${this.#y * b}px`;
  }
  /** ยืดตามทิศที่ลาก ยิ่งเร็วยิ่งยืด แล้วค่อย ๆ คืนรูปเมื่อช้าลง */
  #jelly() {
    if (reducedMotion() || this.#frame) return;
    const step = () => {
      const { x, y } = this.#slow, k = v => Math.min(0.22, Math.abs(v) / 90);
      this.#drop.style.scale = `${1.06 + k(x) - k(y) / 2} ${1.06 + k(y) - k(x) / 2}`;
      this.#slow = { x: x * 0.86, y: y * 0.86 };
      this.#frame = Math.abs(x) + Math.abs(y) > 0.2 ? requestAnimationFrame(step) : null;
    };
    this.#frame = requestAnimationFrame(step);
  }
}
define('feel-lens', FeelLens);
