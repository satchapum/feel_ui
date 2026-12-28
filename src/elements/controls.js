import { Base, define, emit, ICON, make, say, svg } from '../base.js';
import { draw, ease, flip, pop, reducedMotion, shake } from '../motion.js';

const iconButton = (icon, label, className = 'feel-round') => {
  const b = make('button', className, { type: 'button', 'aria-label': label });
  b.append(svg(ICON[icon]));
  return b;
};

/**
 * ตัวเลือกที่แผ่นพื้นเลื่อนตามไปหาตัวที่เลือก แล้วส่ง event "feel-change"
 * <feel-segmented value="board" aria-label="มุมมอง"><button value="list">List</button>…</feel-segmented>
 * vertical = เรียงลง (sidebar), nav = ใช้เป็นเมนูนำทาง (aria-current) แทนตัวเลือก
 */
export class FeelSegmented extends Base {
  static observedAttributes = ['value'];
  #thumb; #resize;
  get value() { return this.getAttribute('value') ?? ''; }
  set value(v) { this.setAttribute('value', v); }
  get #buttons() { return [...this.querySelectorAll(':scope > button')]; }

  connectedCallback() {
    if (!this.#thumb) {
      this.prepend(this.#thumb = make('span', 'feel-segmented__thumb', { 'aria-hidden': 'true' }));
      const nav = this.hasAttribute('nav');
      this.setAttribute('role', nav ? 'navigation' : 'radiogroup');
      for (const b of this.#buttons) { b.type = 'button'; if (!nav) b.setAttribute('role', 'radio'); }
      this.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (b?.parentNode === this) this.#pick(b);
      });
      this.addEventListener('keydown', e => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], all = this.#buttons;
        if (!step || nav) return;
        e.preventDefault();
        const next = all.at((all.indexOf(document.activeElement) + step) % all.length);
        next.focus(); this.#pick(next);
      });
      this.#resize = new ResizeObserver(() => this.#place(false));
    }
    this.#resize.observe(this);
    this.#place(false);
  }
  disconnectedCallback() { this.#resize?.disconnect(); }
  attributeChangedCallback(_, a, b) { if (this.#thumb && a !== b) this.#place(true); }

  #pick(b) {
    if (b.value === this.value) return;
    this.value = b.value;
    const icon = b.querySelector('svg');
    if (icon) pop(icon);
    emit(this, 'feel-change', { value: b.value });
  }
  #place(animate) {
    const all = this.#buttons, on = all.find(b => b.value === this.value), t = this.#thumb, nav = this.hasAttribute('nav');
    for (const b of all) {
      b.toggleAttribute('data-on', b === on);
      if (!nav) { b.setAttribute('aria-checked', String(b === on)); b.tabIndex = b === (on ?? all[0]) ? 0 : -1; }
      else if (b === on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    }
    t.hidden = !on;
    if (!on) return;
    t.style.transition = animate && !reducedMotion() ? '' : 'none';
    t.style.width = `${on.offsetWidth}px`;
    t.style.height = `${on.offsetHeight}px`;
    t.style.transform = `translate(${on.offsetLeft}px,${on.offsetTop}px)`;
  }
}
define('feel-segmented', FeelSegmented);

/** ช่องเลื่อนที่บอกค่าและระบายส่วนที่เลือก <feel-range unit="%"><label>Tint<input type="range"></label></feel-range> */
export class FeelRange extends Base {
  #out;
  connectedCallback() {
    const input = this.querySelector('input');
    if (this.#out || !input) return;
    this.append(this.#out = make('output', ''));
    const draw = () => {
      const lo = Number(input.min || 0), hi = Number(input.max || 100);
      this.style.setProperty('--feel-v', (input.value - lo) / (hi - lo || 1));
      this.#out.textContent = input.value + (this.getAttribute('unit') ?? '');
    };
    input.addEventListener('input', draw);
    draw();
  }
}
define('feel-range', FeelRange);

/** เพิ่มลดจำนวน <feel-stepper value="4" min="1" max="9" aria-label="จำนวนคน"></feel-stepper> */
export class FeelStepper extends Base {
  static observedAttributes = ['value', 'min', 'max'];
  #num; #less; #more;
  #attr(name, fallback) { return this.hasAttribute(name) ? Number(this.getAttribute(name)) : fallback; }
  get min() { return this.#attr('min', 0); }
  get max() { return this.#attr('max', Infinity); }
  get value() { return Math.min(this.max, Math.max(this.min, this.#attr('value', this.min) || 0)); }
  set value(v) { this.setAttribute('value', v); }
  connectedCallback() {
    if (this.#num) return;
    this.setAttribute('role', 'group');
    this.#less = iconButton('minus', say(this, 'Decrease', 'ลด'));
    this.#more = iconButton('plus', say(this, 'Increase', 'เพิ่ม'));
    this.append(this.#less, this.#num = make('output', ''), this.#more);
    this.#less.onclick = () => this.#step(-1);
    this.#more.onclick = () => this.#step(1);
    this.#render();
  }
  attributeChangedCallback() { if (this.#num) this.#render(); }
  #step(by) {
    const before = this.value;
    this.value = before + by;
    if (this.value === before) { if (!reducedMotion()) shake(this.#num, { distance: 4 }); return; } // สุดทางแล้ว
    if (!reducedMotion()) this.#num.animate({ transform: [`translateY(${by * 10}px)`, 'none'], opacity: [0, 1] }, { duration: 200, easing: ease.out });
    emit(this, 'feel-change', { value: this.value });
  }
  #render() {
    this.#num.textContent = this.value;
    // aria-disabled แทน disabled เพื่อไม่ให้โฟกัสหลุดเมื่อสุดทาง
    this.#less.setAttribute('aria-disabled', String(this.value <= this.min));
    this.#more.setAttribute('aria-disabled', String(this.value >= this.max));
  }
}
define('feel-stepper', FeelStepper);

/** แบ่งหน้า <feel-pages page="5" total="12"></feel-pages> เลขหน้าที่ไกลถูกย่อเป็นจุด */
export class FeelPages extends Base {
  static observedAttributes = ['page', 'total'];
  get total() { return Math.max(1, Math.floor(Number(this.getAttribute('total'))) || 1); }
  get page() { return Math.min(this.total, Math.max(1, Math.floor(Number(this.getAttribute('page'))) || 1)); }
  set page(v) { this.setAttribute('page', v); }
  connectedCallback() {
    this.setAttribute('role', 'navigation');
    if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', say(this, 'Pages', 'หน้า'));
    this.#render();
  }
  attributeChangedCallback() { if (this.isConnected) this.#render(); }
  #go(p, focus) {
    if (p < 1 || p > this.total || p === this.page) return;
    const was = this.querySelector('[aria-current]').getBoundingClientRect().left;
    this.page = p;
    // พื้นของหน้าปัจจุบันเลื่อนจากเลขเดิมไปเลขใหม่
    const on = this.querySelector('[aria-current]'), by = was - on.getBoundingClientRect().left;
    if (!reducedMotion()) on.animate({ transform: [`translateX(${by}px)`, 'none'] }, { duration: 300, easing: ease.out, pseudoElement: '::before' });
    (this.querySelector(`[data-k="${focus}"]`) ?? this.querySelector('[aria-current]')).focus();
    emit(this, 'feel-change', { page: p });
  }
  #render() {
    const { page, total } = this, list = [];
    const near = total <= 7 ? [1, total] : [Math.max(1, Math.min(page - 1, total - 4)), Math.min(total, Math.max(page + 1, 5))];
    for (let i = 1; i <= total; i++) if (i === 1 || i === total || (i >= near[0] && i <= near[1])) list.push(i); else if (list.at(-1) !== 0) list.push(0);
    const arrow = (icon, label, key, to) => {
      const b = iconButton(icon, label);
      b.dataset.k = key;
      b.setAttribute('aria-disabled', String(to < 1 || to > total));
      b.onclick = () => this.#go(to, key);
      return b;
    };
    this.replaceChildren(arrow('left', say(this, 'Previous page', 'หน้าก่อน'), 'prev', page - 1), ...list.map(n => {
      if (!n) { const dots = make('span', 'feel-pages__gap', { 'aria-hidden': 'true' }); dots.textContent = '…'; return dots; }
      const b = make('button', 'feel-round', { type: 'button', 'data-k': n });
      b.textContent = n;
      if (n === page) b.setAttribute('aria-current', 'page');
      b.onclick = () => this.#go(n, n);
      return b;
    }), arrow('right', say(this, 'Next page', 'หน้าถัดไป'), 'next', page + 1));
  }
}
define('feel-pages', FeelPages);

/** ช่องรหัสยืนยัน วางรหัสที่มีเว้นวรรคได้ ครบแล้วส่ง "feel-complete" <feel-code length="6"></feel-code> */
export class FeelCode extends Base {
  #input; #cells; #last = '';
  get length() { return Number(this.getAttribute('length')) || 6; }
  get value() { return this.#input?.value ?? ''; }
  set value(v) { this.#input.value = v; this.#draw(); }
  connectedCallback() {
    if (this.#input) return;
    const input = this.#input = make('input', '', {
      inputmode: 'numeric', autocomplete: 'one-time-code', name: this.getAttribute('name') ?? '',
      'aria-label': this.getAttribute('aria-label') ?? say(this, `${this.length}-digit code`, `รหัส ${this.length} หลัก`),
    });
    this.#cells = Array.from({ length: this.length }, () => make('span', 'feel-code__cell', { 'aria-hidden': 'true' }));
    input.value = this.#last = this.getAttribute('value') ?? '';
    this.append(input, ...this.#cells);
    input.addEventListener('input', () => {
      this.#draw();
      if (this.value.length === this.length) emit(this, 'feel-complete', { value: this.value });
    });
    this.#draw();
  }
  #draw() {
    const v = this.#input.value = this.#input.value.replace(/\D/g, '').slice(0, this.length);
    let fresh = 0; // วางหลายหลักพร้อมกันจะเด้งไล่กันไป
    this.#cells.forEach((c, i) => {
      c.textContent = v[i] ?? '';
      if (v[i] && v[i] !== this.#last[i]) pop(c, { from: 0.85, delay: fresh++ * 40 });
      c.toggleAttribute('data-next', i === Math.min(v.length, this.length - 1));
    });
    this.#last = v;
  }
}
define('feel-code', FeelCode);

/** ช่องใส่แท็ก Enter หรือจุลภาคเพื่อเพิ่ม Backspace เพื่อลบ <feel-tags value="Swift,Glass"></feel-tags> */
export class FeelTags extends Base {
  #input;
  // ไม่นับตัวที่กำลังจางออก
  get #tags() { return [...this.querySelectorAll('.feel-tag:not([inert])')]; }
  get values() { return this.#tags.map(t => t.dataset.value); }
  connectedCallback() {
    if (this.#input) return;
    this.#input = make('input', '', {
      'aria-label': this.getAttribute('aria-label') ?? say(this, 'Add a tag', 'เพิ่มแท็ก'),
      placeholder: this.getAttribute('placeholder') ?? say(this, 'Add a tag', 'เพิ่มแท็ก'), autocomplete: 'off',
    });
    this.append(this.#input);
    for (const v of (this.getAttribute('value') ?? '').split(',')) this.#add(v, false);
    this.#input.addEventListener('keydown', e => {
      if (e.isComposing) return;
      if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); this.#add(this.#input.value); this.#input.value = ''; }
      else if (e.key === 'Backspace' && !this.#input.value) this.#remove(this.#tags.at(-1));
    });
    this.addEventListener('click', e => { if (e.target === this) this.#input.focus(); });
  }
  #add(text, tell = true) {
    const v = text.trim();
    if (!v) return;
    const same = this.#tags.find(t => t.dataset.value === v);
    if (same) { if (tell) pop(same, { from: 0.9 }); return; } // มีอยู่แล้ว ชี้ให้เห็นตัวเดิม
    const tag = make('span', 'feel-tag', { 'data-value': v });
    const x = iconButton('close', `${say(this, 'Remove', 'ลบ')} ${v}`, 'feel-tag__x feel-hit');
    x.onclick = () => { this.#remove(tag); this.#input.focus(); };
    tag.append(v, x);
    this.#input.before(tag);
    if (!tell) return;
    tag.animate({ opacity: [0, 1], transform: [reducedMotion() ? 'none' : 'scale(.8)', 'none'] }, { duration: 200, easing: ease.out });
    emit(this, 'feel-change', { values: this.values });
  }
  #remove(tag) {
    if (!tag) return;
    const { offsetLeft, offsetTop } = tag;
    // ตัวที่ลบหดหายอยู่กับที่ ส่วนตัวที่เหลือเลื่อนมาปิดช่องว่าง
    flip(this.#tags.filter(t => t !== tag), () => {
      tag.inert = true;
      tag.style.cssText = `position:absolute;left:${offsetLeft}px;top:${offsetTop}px`;
    });
    tag.animate({ opacity: [1, 0], scale: [1, reducedMotion() ? 1 : 0.8] }, { duration: 150, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {}).then(() => tag.remove());
    emit(this, 'feel-change', { values: this.values });
  }
}
define('feel-tags', FeelTags);

/** คำสั่งพร้อมปุ่มคัดลอก <feel-copy><code>npm i</code></feel-copy> */
export class FeelCopy extends Base {
  #ready;
  connectedCallback() {
    if (this.#ready) return;
    this.#ready = true;
    const b = make('button', 'feel-round', { type: 'button', 'aria-label': say(this, 'Copy', 'คัดลอก') });
    const swap = document.createElement('feel-swap'), live = make('span', 'feel-sr', { role: 'status' });
    swap.append(svg(ICON.copy), svg(ICON.check));
    b.append(swap);
    this.append(b, live);
    let timer;
    b.onclick = async () => {
      let ok = true;
      try { await navigator.clipboard.writeText(this.querySelector('code').textContent); } catch { ok = false; }
      if (!ok) getSelection().selectAllChildren(this.querySelector('code')); // คัดลอกไม่ได้ เลือกข้อความไว้ให้
      swap.on = ok;
      if (ok) draw(swap.lastChild, { delay: 80 });
      live.textContent = ok ? say(this, 'Copied', 'คัดลอกแล้ว') : say(this, 'Selected, copy it yourself', 'เลือกข้อความให้แล้ว คัดลอกเองได้เลย');
      clearTimeout(timer);
      timer = setTimeout(() => { swap.on = false; live.textContent = ''; }, 1500);
    };
  }
}
define('feel-copy', FeelCopy);
