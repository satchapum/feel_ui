import { Base, define, make, say, uid } from '../base.js';
import { ease, play, pulse, reducedMotion, shake } from '../motion.js';

/**
 * สลับไอคอนสองตัวด้วยการจางและเบลอ ใส่ลูกสองตัว ตัวที่สองแสดงเมื่อมี attribute "on"
 * <feel-swap><svg>…</svg><svg>…</svg></feel-swap>
 */
export class FeelSwap extends Base {
  get on() { return this.hasAttribute('on'); }
  set on(v) { this.toggleAttribute('on', !!v); }
}
define('feel-swap', FeelSwap);

/** การ์ดที่เอียงตามเมาส์ เงาและแสงไปทางเดียวกัน <feel-tilt max="12"><div>…</div></feel-tilt> */
export class FeelTilt extends Base {
  #ready;
  connectedCallback() {
    if (this.#ready) return;
    this.#ready = true;
    this.addEventListener('pointermove', e => {
      if (reducedMotion()) return;
      const r = this.getBoundingClientRect();
      this.tilt((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
    });
    this.addEventListener('pointerleave', () => this.tilt(0, 0));
  }
  /** x และ y คือ -0.5 ถึง 0.5 นับจากกลางการ์ด */
  tilt(x, y) {
    const max = Number(this.getAttribute('max')) || 12;
    for (const [k, v] of Object.entries({
      rx: `${-y * 2 * max}deg`, ry: `${x * 2 * max}deg`, sx: `${-x * 40}px`, sy: `${16 - y * 22}px`,
      gx: `${50 + x * 100}%`, gy: `${50 + y * 100}%`, glare: x || y ? 0.45 : 0,
    })) this.style.setProperty(`--feel-${k}`, v);
  }
}
define('feel-tilt', FeelTilt);

/**
 * ช่องกรอกที่บอกข้อผิดพลาดด้วยการสั่นคู่กับข้อความ และล้างให้เองเมื่อพิมพ์ใหม่
 * <feel-field><label>รหัส<input class="feel-input"></label></feel-field>
 */
export class FeelField extends Base {
  #input; #msg;
  connectedCallback() {
    if (this.#input || !(this.#input = this.querySelector('input, textarea, select'))) return;
    this.#msg = make('span', 'feel-field__msg', { id: uid('feel-msg'), role: 'alert' });
    this.append(this.#msg);
    this.#input.addEventListener('input', () => this.clearError());
  }
  /** ไม่ใส่ข้อความจะใช้ attribute error */
  setError(message = this.getAttribute('error') ?? '') {
    this.#msg.textContent = message;
    this.#input.setAttribute('aria-invalid', 'true');
    this.#input.setAttribute('aria-describedby', this.#msg.id);
    shake(this.#input);
    play(this.#msg, { opacity: [0, 1], transform: [reducedMotion() ? 'none' : 'translateY(-6px)', 'none'] }, { duration: 220, easing: ease.out });
  }
  clearError() {
    this.#msg.textContent = '';
    this.#input.removeAttribute('aria-invalid');
    this.#input.removeAttribute('aria-describedby');
  }
}
define('feel-field', FeelField);

/**
 * แถบความคืบหน้าที่บอกว่าเหลืออีกกี่ขั้น <feel-steps max="4" value="1"></feel-steps>
 * แก้ข้อความได้ที่ remaining-label="เหลืออีก {n} ขั้น" และ complete-label
 */
export class FeelSteps extends Base {
  static observedAttributes = ['value', 'max', 'remaining-label', 'complete-label'];
  #track; #bar; #text;
  get max() { return Math.max(1, Number(this.getAttribute('max')) || 1); }
  set max(v) { this.setAttribute('max', v); }
  get value() { return Math.min(this.max, Math.max(0, Number(this.getAttribute('value')) || 0)); }
  set value(v) { this.setAttribute('value', v); }
  connectedCallback() {
    if (!this.#bar) {
      const track = make('span', 'feel-steps__track');
      track.append(this.#bar = make('span', 'feel-steps__bar'));
      this.#track = track;
      this.append(track, this.#text = make('span', 'feel-steps__text'));
      this.setAttribute('role', 'progressbar');
      this.setAttribute('aria-valuemin', '0');
      if (!this.hasAttribute('aria-label') && !this.hasAttribute('aria-labelledby')) this.setAttribute('aria-label', say(this, 'Progress', 'ความคืบหน้า'));
    }
    this.#render();
  }
  attributeChangedCallback() { if (this.#bar) this.#render(); }
  #render() {
    const left = this.max - this.value;
    const text = left
      ? (this.getAttribute('remaining-label') ?? say(this, left === 1 ? '{n} step left' : '{n} steps left', 'เหลืออีก {n} ขั้น')).replace('{n}', left)
      : this.getAttribute('complete-label') ?? say(this, 'All done', 'ครบแล้ว');
    this.#bar.style.transform = `scaleX(${this.value / this.max})`;
    const was = this.#text.textContent;
    this.#text.textContent = text;
    if (was && was !== text) {
      play(this.#text, { opacity: [0, 1], transform: [reducedMotion() ? 'none' : 'translateY(6px)', 'none'] }, { duration: 220, easing: ease.out });
      if (!left) pulse(this.#track, { size: 8 }); // ถึงเส้นชัย
    }
    this.setAttribute('aria-valuemax', this.max);
    this.setAttribute('aria-valuenow', this.value);
    this.setAttribute('aria-valuetext', text);
  }
}
define('feel-steps', FeelSteps);
