import { Base, define, emit, ICON, isThai, make, say, svg, uid } from '../base.js';
import { draw, ease, play, pop, reducedMotion } from '../motion.js';

/**
 * ช่องพิมพ์ที่มีรายการให้เลือก เลือกแล้วส่ง "feel-change"
 * <feel-combobox><label>เมือง<input class="feel-input"></label><ul><li data-value="cnx">เชียงใหม่</li></ul></feel-combobox>
 * โฟกัสอยู่ที่ช่องพิมพ์ตลอด ตามแบบ combobox ของ ARIA
 */
export class FeelCombobox extends Base {
  #input; #list; #none; #at = -1; #chosen;
  get value() { return this.#chosen ? this.#chosen.dataset.value ?? this.#chosen.textContent.trim() : ''; }
  get #shown() { return [...this.#list.querySelectorAll('[role=option]:not([hidden])')]; }

  connectedCallback() {
    if (this.#input || !this.querySelector('input') || !this.querySelector('ul')) return;
    const input = this.#input = this.querySelector('input'), list = this.#list = this.querySelector('ul');
    list.id ||= uid('feel-list');
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', input.labels?.[0]?.textContent.trim() || (input.getAttribute('aria-label') ?? ''));
    for (const li of list.children) { li.setAttribute('role', 'option'); li.id ||= uid('feel-option'); li.setAttribute('aria-selected', 'false'); }
    this.#none = make('p', 'feel-combobox__none', { role: 'status' });
    this.append(this.#none);
    for (const [k, v] of Object.entries({ role: 'combobox', autocomplete: 'off', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': list.id })) input.setAttribute(k, v);

    input.addEventListener('input', () => this.#filter(input.value));
    input.addEventListener('click', () => this.#filter(''));
    input.addEventListener('keydown', e => {
      const step = { ArrowDown: 1, ArrowUp: -1 }[e.key], open = this.hasAttribute('open');
      if (step) {
        e.preventDefault();
        if (!open) this.#filter('');
        const n = this.#shown.length;
        if (n) this.#mark(this.#at < 0 && step < 0 ? n - 1 : (this.#at + step + n) % n);
      } else if (e.key === 'Enter' && open && this.#at >= 0) { e.preventDefault(); this.#choose(this.#shown[this.#at]); }
      else if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); this.#restore(); }
    });
    input.addEventListener('blur', () => {
      const typed = input.value.trim().toLowerCase(), same = [...list.children].find(li => li.textContent.trim().toLowerCase() === typed);
      if (same && same !== this.#chosen) this.#choose(same); else this.#restore();
    });
    list.addEventListener('pointerdown', e => e.preventDefault()); // ไม่ให้โฟกัสหลุดจากช่องพิมพ์
    list.addEventListener('click', e => { const li = e.target.closest('[role=option]'); if (li) this.#choose(li); });
  }
  #filter(text) {
    const words = text.trim().toLowerCase();
    for (const li of this.#list.children) li.hidden = !li.textContent.toLowerCase().includes(words);
    const any = this.#shown.length > 0;
    this.#none.textContent = any ? '' : this.getAttribute('empty-label') ?? say(this, 'No match. Check the spelling.', 'ไม่พบ ลองดูตัวสะกดอีกที');
    this.#open(any);
    this.#mark(any && words ? 0 : -1);
  }
  #open(v) { this.toggleAttribute('open', v); this.#input.setAttribute('aria-expanded', String(v)); }
  #mark(i) {
    this.#at = i;
    const at = this.#shown[i];
    for (const li of this.#list.children) li.toggleAttribute('data-at', li === at);
    if (at) { this.#input.setAttribute('aria-activedescendant', at.id); at.scrollIntoView({ block: 'nearest' }); } else this.#input.removeAttribute('aria-activedescendant');
  }
  #choose(li) {
    for (const o of this.#list.children) o.setAttribute('aria-selected', String(o === li));
    this.#chosen = li;
    this.#restore();
    emit(this, 'feel-change', { value: this.value, label: this.#input.value });
  }
  #restore() { this.#input.value = this.#chosen?.textContent.trim() ?? ''; this.#none.textContent = ''; this.#open(false); this.#mark(-1); }
}
define('feel-combobox', FeelCombobox);

/** กล่องข้อความที่สูงขึ้นตามที่พิมพ์ ถ้ามี maxlength จะบอกว่าเหลือกี่ตัว <feel-grow><label>โน้ต<textarea class="feel-input" maxlength="140"></textarea></label></feel-grow> */
export class FeelGrow extends Base {
  #area; #count; #live; #size;
  connectedCallback() {
    if (!this.#area) {
      if (!(this.#area = this.querySelector('textarea'))) return;
      if (this.#area.maxLength > 0) this.append(this.#count = make('span', 'feel-grow__count', { 'aria-hidden': 'true' }), this.#live = make('span', 'feel-sr', { role: 'status' }));
      this.#area.addEventListener('input', () => this.#fit(true));
      let wide = 0;
      this.#size = new ResizeObserver(([e]) => { if (e.contentRect.width !== wide) { wide = e.contentRect.width; this.#fit(false); } });
    }
    this.#size.observe(this);
    this.#fit(false);
  }
  disconnectedCallback() { this.#size?.disconnect(); }
  #fit(animate) {
    const a = this.#area, from = a.offsetHeight;
    a.style.height = 'auto';
    a.style.height = `${a.scrollHeight + a.offsetHeight - a.clientHeight}px`;
    if (animate && from !== a.offsetHeight && !reducedMotion()) play(a, { height: [`${from}px`, a.style.height] }, { duration: 160, easing: ease.out });
    if (!this.#count) return;
    const left = a.maxLength - a.value.length, near = left <= Math.max(10, a.maxLength * 0.15);
    this.#count.textContent = say(this, `${left} left`, `เหลือ ${left}`);
    if (near && !this.hasAttribute('data-near')) pop(this.#count, { from: 0.85 });
    this.toggleAttribute('data-near', near);
    this.#live.textContent = near ? say(this, `${left} characters left`, `เหลือ ${left} ตัวอักษร`) : '';
  }
}
define('feel-grow', FeelGrow);

/** ช่องรหัสผ่านที่กดดูได้ และบอกว่ายาวพอหรือยัง <feel-password min="8"><label>รหัสผ่าน<input class="feel-input" type="password"></label></feel-password> */
export class FeelPassword extends Base {
  #input;
  connectedCallback() {
    if (this.#input || !(this.#input = this.querySelector('input'))) return;
    const input = this.#input, box = make('span', 'feel-password__box'), eye = make('button', 'feel-round', { type: 'button', 'aria-pressed': 'false', 'aria-label': say(this, 'Show password', 'แสดงรหัสผ่าน') });
    const icon = svg(ICON.eye);
    eye.append(icon);
    input.before(box);
    box.append(input, eye);
    eye.onclick = e => {
      e.preventDefault();
      const see = input.type === 'password';
      input.type = see ? 'text' : 'password';
      eye.setAttribute('aria-pressed', String(see));
      input.focus();
    };
    const min = Number(this.getAttribute('min'));
    if (!min) return;
    const track = make('span', 'feel-steps__track'), bar = make('span', 'feel-steps__bar'), text = make('span', 'feel-password__text', { id: uid('feel-hint'), role: 'status' });
    track.append(bar);
    this.append(track, text);
    input.setAttribute('aria-describedby', text.id);
    const mark = svg(ICON.check);
    const tell = () => {
      const n = input.value.length, left = min - n, was = this.hasAttribute('data-ok');
      bar.style.transform = `scaleX(${Math.min(1, n / min)})`;
      this.toggleAttribute('data-ok', left <= 0);
      if (left > 0) text.textContent = n ? say(this, `${left} more to go`, `อีก ${left} ตัว`) : say(this, `At least ${min} characters`, `อย่างน้อย ${min} ตัวอักษร`);
      else if (!was) { text.replaceChildren(mark, say(this, 'Long enough', 'ยาวพอแล้ว')); draw(mark); }
    };
    input.addEventListener('input', tell);
    tell();
  }
}
define('feel-password', FeelPassword);

/** ให้คะแนนเป็นดาว <feel-rating value="3" max="5" aria-label="ให้คะแนนทริป"></feel-rating> */
export class FeelRating extends Base {
  static observedAttributes = ['value'];
  #stars;
  get max() { return Number(this.getAttribute('max')) || 5; }
  get value() { return Number(this.getAttribute('value')) || 0; }
  set value(v) { this.setAttribute('value', v); }
  connectedCallback() {
    if (this.#stars) return;
    this.setAttribute('role', 'radiogroup');
    this.#stars = Array.from({ length: this.max }, (_, i) => {
      const b = make('button', 'feel-rating__star', { type: 'button', role: 'radio', 'aria-label': say(this, `${i + 1} of ${this.max}`, `${i + 1} จาก ${this.max}`) });
      b.append(svg(ICON.star));
      b.onclick = () => this.#set(i + 1);
      b.onpointerenter = e => { if (e.pointerType === 'mouse') this.#paint(i + 1); };
      return b;
    });
    this.append(...this.#stars);
    this.addEventListener('pointerleave', () => this.#paint(this.value));
    this.addEventListener('keydown', e => {
      const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (!by) return;
      e.preventDefault();
      const v = Math.min(this.max, Math.max(1, this.value + by));
      this.#set(v);
      this.#stars[v - 1].focus();
    });
    this.#paint(this.value);
  }
  attributeChangedCallback() { if (this.#stars) this.#paint(this.value); }
  #set(v) {
    const was = this.value;
    if (v === was) return;
    this.value = v;
    // ดาวที่เพิ่งได้มาเด้งไล่กันไปทีละดวง
    this.#stars.slice(Math.min(was, v - 1), v).forEach((s, i) => pop(s.firstChild, { from: 0.6, delay: i * 45 }));
    emit(this, 'feel-change', { value: v });
  }
  #paint(n) {
    this.#stars.forEach((s, i) => {
      s.toggleAttribute('data-on', i < n);
      s.setAttribute('aria-checked', String(i + 1 === this.value));
      s.tabIndex = i + 1 === (this.value || 1) ? 0 : -1;
    });
  }
}
define('feel-rating', FeelRating);

/** เลือกช่วง สองหัวจับ <feel-dual min="0" max="5000" step="100" values="800,3200" prefix="฿"></feel-dual> */
export class FeelDual extends Base {
  #ends;
  get values() { return this.#ends.map(i => Number(i.value)); }
  connectedCallback() {
    if (this.#ends) return;
    const at = (n, d) => this.getAttribute(n) ?? d, min = Number(at('min', 0)), max = Number(at('max', 100)), start = at('values', `${min},${max}`).split(',').map(Number);
    this.setAttribute('role', 'group');
    const out = make('output', ''), track = make('span', 'feel-dual__track'), fmt = new Intl.NumberFormat(isThai(this) ? 'th-TH' : 'en-US'), show = v => at('prefix', '') + fmt.format(v) + at('unit', '');
    this.#ends = [say(this, 'Lowest', 'ต่ำสุด'), say(this, 'Highest', 'สูงสุด')].map((name, i) => {
      const input = make('input', '', { type: 'range', min, max, step: at('step', 1), 'aria-label': name });
      input.value = start[i];
      return input;
    });
    const [lo, hi] = this.#ends, paint = () => {
      const p = i => (i.value - min) / (max - min || 1);
      this.style.setProperty('--feel-a', p(lo)); this.style.setProperty('--feel-b', p(hi));
      lo.style.zIndex = p(lo) > 0.5 ? 2 : 1; // ตอนสองหัวชิดกันยังจับตัวที่ขยับได้
      out.textContent = `${show(lo.value)} – ${show(hi.value)}`;
      for (const i of this.#ends) i.setAttribute('aria-valuetext', show(i.value));
    };
    lo.addEventListener('input', () => { if (+lo.value > +hi.value) lo.value = hi.value; paint(); });
    hi.addEventListener('input', () => { if (+hi.value < +lo.value) hi.value = lo.value; paint(); });
    this.addEventListener('change', () => emit(this, 'feel-change', { values: this.values }));
    this.append(out, track, lo, hi);
    paint();
  }
}
define('feel-dual', FeelDual);

/** ช่องค้นหาที่มีปุ่มล้าง ใส่ hotkey="/" ให้กดแล้วมาที่ช่องนี้ <feel-search><input type="search" class="feel-input" aria-label="ค้นหา"></feel-search> */
export class FeelSearch extends Base {
  #input; #off;
  connectedCallback() {
    if (!this.#input) {
      const input = this.#input = this.querySelector('input'), key = this.getAttribute('hotkey');
      if (!input) return;
      const clear = make('button', 'feel-round feel-search__clear', { type: 'button', 'aria-label': say(this, 'Clear', 'ล้าง') });
      clear.append(svg(ICON.close));
      const show = () => { const on = input.value !== ''; clear.inert = !on; this.toggleAttribute('filled', on); };
      const empty = () => { input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); input.focus(); };
      clear.onclick = empty;
      input.addEventListener('input', show);
      input.addEventListener('keydown', e => { if (e.key === 'Escape' && input.value) { e.preventDefault(); empty(); } });
      this.prepend(svg(ICON.find));
      this.append(clear);
      if (key) { const k = make('kbd', 'feel-kbd', { 'aria-hidden': 'true' }); k.textContent = key; this.append(k); }
      show();
    }
    const key = this.getAttribute('hotkey');
    if (!key) return;
    this.#off = new AbortController();
    document.addEventListener('keydown', e => {
      if (e.key !== key || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, textarea, select, [contenteditable], dialog[open]')) return;
      e.preventDefault();
      this.#input.focus();
    }, { signal: this.#off.signal });
  }
  disconnectedCallback() { this.#off?.abort(); }
}
define('feel-search', FeelSearch);
