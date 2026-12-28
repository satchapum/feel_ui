import { Base, define, emit, ICON, make, say, svg } from '../base.js';
import { switchTheme } from '../motion.js';

const root = () => document.documentElement;
const isDark = () => {
  const s = getComputedStyle(root()).colorScheme;
  return s.includes('dark') && (!s.includes('light') || matchMedia('(prefers-color-scheme: dark)').matches);
};

/**
 * ปุ่มสลับธีมของทั้งหน้า ธีมใหม่กระจายออกจากปุ่ม และจำค่าไว้ให้
 * <feel-theme effect="circle"></feel-theme> ใส่ข้อความข้างในได้ถ้าอยากให้มีชื่อ
 * effect: circle | wipe | curtain | doors | blinds | fade ส่วน duration เป็นมิลลิวินาที
 */
export class FeelTheme extends Base {
  #button; #swap; #name; #watch;
  get value() { return isDark() ? 'dark' : 'light'; }
  get key() { return this.getAttribute('remember') || 'feel-theme'; }

  connectedCallback() {
    if (!this.#button) {
      this.#name = this.textContent.trim();
      this.#button = make('button', this.#name ? 'feel-btn feel-btn--quiet' : 'feel-round', { type: 'button' });
      this.#swap = make('feel-swap', '');
      this.#swap.append(svg(ICON.moon), svg(ICON.sun));
      this.#button.append(this.#swap, this.#name);
      this.replaceChildren(this.#button);
      this.#button.addEventListener('click', () => this.toggle());
    }
    try {
      const kept = localStorage.getItem(this.key);
      if (kept === 'dark' || kept === 'light') root().dataset.theme = kept;
    } catch { /* ไม่จำก็ยังใช้ได้ */ }
    // ปุ่มอื่น ภาษา หรือระบบอาจเปลี่ยนไป ให้ไอคอนและคำอ่านตามเสมอ
    this.#watch = new AbortController();
    const seen = new MutationObserver(() => this.#sync());
    seen.observe(root(), { attributeFilter: ['data-theme', 'lang'] });
    this.#watch.signal.addEventListener('abort', () => seen.disconnect());
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => this.#sync(), { signal: this.#watch.signal });
    this.#sync();
  }
  disconnectedCallback() { this.#watch?.abort(); }

  /** สลับธีม คืน promise ที่จบเมื่อแอนิเมชันจบ */
  toggle() {
    return switchTheme(() => {
      const value = isDark() ? 'light' : 'dark';
      root().dataset.theme = value;
      try { localStorage.setItem(this.key, value); } catch { /* ไม่จำก็ยังใช้ได้ */ }
      this.#sync();
      emit(this, 'feel-change', { value });
    }, { from: this.#button, effect: this.getAttribute('effect') ?? 'circle', duration: Number(this.getAttribute('duration')) || 650 });
  }

  #sync() {
    const dark = isDark(), text = dark ? say(this, 'Use light theme', 'ใช้ธีมสว่าง') : say(this, 'Use dark theme', 'ใช้ธีมมืด');
    this.#swap.toggleAttribute('on', dark);
    this.#button.setAttribute('aria-label', this.#name ? `${this.#name}: ${text}` : text);
  }
}
define('feel-theme', FeelTheme);
