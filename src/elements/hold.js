import { Base, define, emit, make, say } from '../base.js';
import { pulse } from '../motion.js';

/**
 * กดค้างเพื่อยืนยันเรื่องอันตราย ครบเวลาแล้วส่ง event "feel-confirm"
 * <feel-hold duration="1500"><button class="feel-btn">กดค้างเพื่อลบ</button></feel-hold>
 * โปรแกรมอ่านจอกดค้างไม่ได้ จึงให้กดสองครั้งแทน
 */
export class FeelHold extends Base {
  #btn; #fill; #live; #timer; #armed;

  get duration() { return Number(this.getAttribute('duration')) || 1500; }

  connectedCallback() {
    if (this.#btn || !(this.#btn = this.querySelector('button'))) return;
    const b = this.#btn;
    if (!b.hasAttribute('type')) b.type = 'button';
    this.#fill = make('span', 'feel-hold__fill', { 'aria-hidden': 'true' });
    this.#fill.textContent = b.textContent;
    this.#live = make('span', 'feel-sr', { role: 'status' });
    b.append(this.#fill);
    this.append(this.#live);

    const isKey = e => e.key === ' ' || e.key === 'Enter';
    b.addEventListener('pointerdown', e => { if (!e.button) this.#down(); });
    for (const type of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) b.addEventListener(type, () => this.#up());
    b.addEventListener('contextmenu', e => e.preventDefault());
    b.addEventListener('keydown', e => { if (isKey(e)) { e.preventDefault(); if (!e.repeat) this.#down(); } });
    b.addEventListener('keyup', e => { if (isKey(e)) { e.preventDefault(); this.#up(); } });
    b.addEventListener('click', e => {
      if (e.detail) return; // คลิกจริงจากเมาส์หรือนิ้วใช้การกดค้างแล้ว
      if (this.#armed) return this.#confirm();
      this.#armed = setTimeout(() => this.#disarm(), 5000);
      this.#live.textContent = this.getAttribute('again-label') ?? say(this, 'Press again to confirm', 'กดอีกครั้งเพื่อยืนยัน');
    });
  }

  disconnectedCallback() { this.#up(); this.#disarm(); }

  #down() {
    if (this.#btn.disabled) return;
    this.#up();
    this.style.setProperty('--feel-hold', `${this.duration}ms`);
    this.toggleAttribute('holding', true);
    this.#timer = setTimeout(() => this.#confirm(), this.duration);
  }

  #up() { clearTimeout(this.#timer); this.toggleAttribute('holding', false); }

  #disarm() { clearTimeout(this.#armed); this.#armed = 0; if (this.#live) this.#live.textContent = ''; }

  #confirm() {
    this.#up();
    this.#disarm();
    pulse(this.#btn, { color: 'var(--feel-danger)' });
    emit(this, 'feel-confirm');
  }
}
define('feel-hold', FeelHold);
