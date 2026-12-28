import { Base, define, emit, ICON, make, say, svg } from '../base.js';
import { draw, ease, play, reducedMotion, shake } from '../motion.js';

const STATES = ['idle', 'loading', 'done', 'error'];

/**
 * ปุ่มที่เปลี่ยนรูปตามสถานะ: พร้อมส่ง → กำลังส่ง → สำเร็จหรือพลาด
 * <feel-submit done-label="ส่งแล้ว"><button class="feel-btn">ส่ง</button></feel-submit>
 */
export class FeelSubmit extends Base {
  static observedAttributes = ['state'];
  #btn; #face; #live; #timer;

  get state() { const s = this.getAttribute('state'); return STATES.includes(s) ? s : 'idle'; }
  set state(v) { this.setAttribute('state', v); }

  connectedCallback() {
    if (this.#btn || !(this.#btn = this.querySelector('button'))) return;
    // วางหน้าใหม่ทับป้ายเดิมแทนการแก้ข้อความ เพื่อไม่ชนกับ framework ที่ดูแลปุ่มอยู่
    this.#face = make('span', 'feel-submit__face', { 'aria-hidden': 'true' });
    this.#live = make('span', 'feel-sr', { role: 'status' });
    this.#btn.append(this.#face);
    this.append(this.#live);
    this.addEventListener('click', e => {
      if (this.state !== 'idle') { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    this.#render(false);
  }

  disconnectedCallback() { clearTimeout(this.#timer); }

  attributeChangedCallback(_, before, after) {
    if (!this.#btn || before === after) return;
    clearTimeout(this.#timer);
    this.#render(true);
    emit(this, 'feel-state', { state: this.state });
  }

  /** รับ promise หรือฟังก์ชัน async แล้วเดินสถานะให้เอง กลับเป็น idle หลังแสดงผล */
  async run(task) {
    if (this.state !== 'idle') return;
    this.state = 'loading';
    try {
      const result = await (typeof task === 'function' ? task() : task);
      this.state = 'done';
      return result;
    } catch (err) {
      this.state = 'error';
      throw err;
    } finally {
      this.#timer = setTimeout(() => { this.state = 'idle'; }, 1800);
    }
  }

  #render(animate) {
    const b = this.#btn, face = this.#face, state = this.state, from = b.offsetWidth;
    const text = {
      loading: this.getAttribute('loading-label') ?? say(this, 'Sending', 'กำลังส่ง'),
      done: this.getAttribute('done-label') ?? say(this, 'Done', 'สำเร็จ'),
      error: this.getAttribute('error-label') ?? say(this, 'Failed, try again', 'ไม่สำเร็จ ลองอีกครั้ง'),
    }[state] ?? '';
    b.style.width = b.style.minWidth = '';
    b.toggleAttribute('aria-busy', false);
    this.#live.textContent = text;
    face.hidden = state === 'idle';
    if (state !== 'idle') {
      const inner = make('span', state === 'loading' ? 'feel-spinner' : 'feel-submit__result');
      if (state === 'loading') b.setAttribute('aria-busy', 'true'); else inner.append(...(state === 'done' ? [svg(ICON.check)] : []), text);
      face.replaceChildren(inner);
      b.style.minWidth = '0';
      b.style.width = `${state === 'loading' ? b.offsetHeight : inner.offsetWidth + 40}px`;
    }
    if (!animate || reducedMotion()) return;
    play(b, { width: [`${from}px`, `${b.offsetWidth}px`] }, { duration: 350, easing: ease.inOut });
    if (face.firstElementChild) play(face.firstElementChild, { opacity: [0, 1] }, 250);
    if (state === 'done') draw(face.querySelector('svg'), { delay: 150 });
    if (state === 'error') shake(b, { distance: 6 });
  }
}
define('feel-submit', FeelSubmit);
