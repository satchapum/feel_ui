import { Base, define, emit, ICON, make, say, svg, uid } from '../base.js';
import { draw, ease, play, reducedMotion } from '../motion.js';

const enter = (el, by) => play(el, { opacity: [0, 1], transform: [reducedMotion() ? 'none' : `translateX(${by * 18}px)`, 'none'] }, { duration: 260, easing: ease.out });
/** กล่องยืดหรือหดไปหาความสูงใหม่หลังจาก change() */
const resize = (el, change) => {
  const from = el.offsetHeight;
  change();
  if (!reducedMotion() && el.offsetHeight !== from) play(el, { height: [`${from}px`, `${el.offsetHeight}px`] }, { duration: 260, easing: ease.out });
};

/** แท็บ: ปุ่มคู่กับ section ตามลำดับ <feel-tabs aria-label="รายละเอียด"><button>A</button><button>B</button><section>…</section><section>…</section></feel-tabs> */
export class FeelTabs extends Base {
  #tabs; #panels; #line; #size; #at = 0;
  get index() { return this.#at; }
  set index(i) { this.#show(i); }
  connectedCallback() {
    if (!this.#tabs) {
      this.#tabs = [...this.querySelectorAll(':scope > button')]; this.#panels = [...this.querySelectorAll(':scope > section')];
      const list = make('div', 'feel-tabs__list', { role: 'tablist', 'aria-label': this.getAttribute('aria-label') ?? '' });
      this.prepend(list);
      list.append(...this.#tabs, this.#line = make('span', 'feel-tabs__line', { 'aria-hidden': 'true' }));
      this.#tabs.forEach((b, i) => {
        const p = this.#panels[i];
        b.type = 'button'; b.id ||= uid('feel-tab'); p.id ||= uid('feel-panel');
        b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', p.id);
        p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', b.id); p.tabIndex = 0;
        b.onclick = () => this.#show(i, true);
      });
      list.addEventListener('keydown', e => {
        const n = this.#tabs.length, to = { ArrowRight: this.#at + 1, ArrowLeft: this.#at - 1, Home: 0, End: n - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        this.#show((to + n) % n, true);
        this.#tabs[this.#at].focus();
      });
      this.#size = new ResizeObserver(() => this.#place(false));
      this.#mark();
    }
    this.#size.observe(this);
    this.#place(false);
  }
  disconnectedCallback() { this.#size?.disconnect(); }
  #show(i, tell) {
    if (i === this.#at || !this.#tabs[i]) return;
    const by = Math.sign(i - this.#at);
    this.#at = i;
    this.#mark();
    this.#place(true);
    enter(this.#panels[i], by);
    if (tell) emit(this, 'feel-change', { index: i });
  }
  #mark() {
    this.#tabs.forEach((b, i) => { const on = i === this.#at; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; this.#panels[i].hidden = !on; });
  }
  #place(animate) {
    const b = this.#tabs[this.#at];
    this.#line.style.transition = animate && !reducedMotion() ? '' : 'none';
    this.#line.style.width = `${b.offsetWidth - 20}px`;
    this.#line.style.transform = `translateX(${b.offsetLeft + 10}px)`;
  }
}
define('feel-tabs', FeelTabs);

/**
 * กล่องค้นหาคำสั่ง เปิดด้วย show() หรือ hotkey="k" (Ctrl หรือ ⌘ + K) เลือกแล้วส่ง "feel-select"
 * <feel-palette placeholder="ไปที่ไหน"><button value="new" data-group="ไฟล์">สร้างไฟล์</button></feel-palette>
 * หรือกำหนดเป็นข้อมูล: palette.items = [{ value, label, group, hint, words }]
 */
export class FeelPalette extends Base {
  static observedAttributes = ['placeholder'];
  #dialog; #input; #list; #items; #at = 0; #off; #found = [];
  get items() { return this.#items; }
  set items(v) { this.#items = v; if (this.#dialog?.open) this.#draw(); }
  connectedCallback() {
    if (!this.#dialog) {
      this.#items ??= [...this.querySelectorAll(':scope > button')].map(b => ({ value: b.value, label: b.textContent.trim(), group: b.dataset.group, hint: b.dataset.hint }));
      const id = uid('feel-palette'), name = this.getAttribute('placeholder') ?? say(this, 'Search', 'ค้นหา');
      this.#dialog = make('dialog', 'feel-dialog feel-palette', { 'aria-label': name, closedby: 'any' });
      this.#input = make('input', '', { type: 'text', role: 'combobox', autocomplete: 'off', spellcheck: 'false', placeholder: name, 'aria-label': name, 'aria-expanded': 'true', 'aria-autocomplete': 'list', 'aria-controls': id });
      this.#list = make('div', 'feel-palette__list', { role: 'listbox', id, 'aria-label': name });
      const row = make('div', 'feel-palette__top');
      row.append(svg(ICON.find), this.#input);
      this.#dialog.append(row, this.#list);
      this.append(this.#dialog);
      this.#input.addEventListener('input', () => { this.#at = 0; this.#draw(); });
      this.#input.addEventListener('keydown', e => {
        const by = { ArrowDown: 1, ArrowUp: -1 }[e.key], n = this.#found.length;
        if (by && n) { e.preventDefault(); this.#mark((this.#at + by + n) % n, true); }
        else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); this.#pick(this.#at); }
      });
      this.#list.addEventListener('pointermove', e => { const o = e.target.closest('[role=option]'); if (o) this.#mark(Number(o.dataset.i)); });
      this.#list.addEventListener('click', e => { const o = e.target.closest('[role=option]'); if (o) this.#pick(Number(o.dataset.i)); });
      this.#dialog.addEventListener('click', e => { if (e.target === this.#dialog) this.hide(); });
    }
    const key = this.getAttribute('hotkey');
    if (!key) return;
    this.#off = new AbortController();
    document.addEventListener('keydown', e => {
      if (e.key.toLowerCase() !== key || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (this.#dialog.open) this.hide(); else if (!document.querySelector('dialog[open]')) this.show({ instant: true });
    }, { signal: this.#off.signal });
  }
  disconnectedCallback() { this.#off?.abort(); }
  attributeChangedCallback(_, before, text) {
    if (!this.#dialog || !text) return;
    this.#input.placeholder = text;
    for (const el of [this.#dialog, this.#input, this.#list]) el.setAttribute('aria-label', text);
  }
  show({ instant = false } = {}) {
    if (this.#dialog.open) return;
    this.#input.value = '';
    this.#at = 0;
    this.#dialog.toggleAttribute('data-instant', instant); // เปิดด้วยคีย์ลัดบ่อย จึงไม่ต้องรอแอนิเมชัน
    this.#dialog.showModal();
    this.#draw();
  }
  hide() { this.#dialog.close(); }
  #draw() {
    const words = this.#input.value.toLowerCase().split(/\s+/).filter(Boolean), first = words[0] ?? '';
    const rank = i => i.label.toLowerCase().startsWith(first) ? 0 : i.label.toLowerCase().includes(first) ? 1 : 2;
    this.#found = this.#items.filter(i => { const all = `${i.label} ${i.hint ?? ''} ${i.words ?? ''} ${i.group ?? ''}`.toLowerCase(); return words.every(w => all.includes(w)); });
    if (first) this.#found.sort((a, b) => rank(a) - rank(b));
    this.#found = this.#found.slice(0, 60);
    let group;
    const rows = this.#found.flatMap((item, i) => {
      const o = make('div', 'feel-palette__item', { role: 'option', id: `${this.#list.id}-${i}`, 'data-i': i }), label = make('span', '');
      label.textContent = item.label;
      o.append(label);
      if (item.hint) { const h = make('small', ''); h.textContent = item.hint; o.append(h); }
      if (first || !item.group || item.group === group) return [o];
      group = item.group;
      const head = make('p', '', { role: 'presentation' });
      head.textContent = group;
      return [head, o];
    });
    if (!rows.length) { const p = make('p', '', { role: 'presentation' }); p.textContent = say(this, 'Nothing found. Try another word.', 'ไม่พบ ลองคำอื่น'); rows.push(p); }
    this.#list.replaceChildren(...rows);
    this.#list.scrollTop = 0;
    this.#mark(this.#at);
  }
  #mark(i, scroll) {
    this.#at = i;
    this.#input.removeAttribute('aria-activedescendant');
    for (const o of this.#list.querySelectorAll('[role=option]')) {
      const on = Number(o.dataset.i) === i;
      o.setAttribute('aria-selected', String(on));
      if (on) { this.#input.setAttribute('aria-activedescendant', o.id); if (scroll) o.scrollIntoView({ block: 'nearest' }); }
    }
  }
  #pick(i) { const item = this.#found[i]; if (!item) return; this.hide(); emit(this, 'feel-select', { value: item.value, item }); }
}
define('feel-palette', FeelPalette);

/**
 * ฟอร์มที่แบ่งเป็นขั้น ตรวจช่องในขั้นนั้นก่อนไปต่อ จบแล้วส่ง "feel-finish"
 * <feel-wizard done-label="จอง"><section aria-label="วัน">…</section><section aria-label="ติดต่อ">…</section></feel-wizard>
 */
export class FeelWizard extends Base {
  #parts; #dots; #body; #back; #next; #at = 0;
  get step() { return this.#at; }
  connectedCallback() {
    if (this.#parts) return;
    this.#parts = [...this.querySelectorAll(':scope > section')];
    const list = make('ol', 'feel-wizard__steps');
    this.#dots = this.#parts.map((p, i) => {
      const li = make('li', ''), dot = make('span', '', { 'aria-hidden': 'true' }), name = make('small', '');
      dot.textContent = i + 1;
      name.textContent = p.getAttribute('aria-label') ?? '';
      p.tabIndex = -1;
      li.append(dot, name);
      list.append(li);
      return li;
    });
    this.#body = make('div', 'feel-wizard__body');
    this.#body.append(...this.#parts);
    const foot = make('div', 'feel-wizard__foot');
    this.#back = make('button', 'feel-btn feel-btn--quiet', { type: 'button' }); this.#next = make('button', 'feel-btn', { type: 'button' });
    this.#back.textContent = say(this, 'Back', 'ย้อนกลับ');
    this.#back.onclick = () => this.go(this.#at - 1);
    this.#next.onclick = () => {
      const bad = [...this.#parts[this.#at].querySelectorAll('input, select, textarea')].find(f => !f.reportValidity());
      if (bad) return;
      if (this.#at < this.#parts.length - 1) this.go(this.#at + 1); else emit(this, 'feel-finish');
    };
    foot.append(this.#back, this.#next);
    this.append(list, this.#body, foot);
    this.#render();
  }
  go(i) {
    if (i === this.#at || !this.#parts[i]) return;
    const by = Math.sign(i - this.#at), left = this.#dots[this.#at];
    this.#at = i;
    resize(this.#body, () => this.#render());
    if (by > 0) draw(left.querySelector('svg'));
    enter(this.#parts[i], by);
    this.#parts[i].focus({ preventScroll: true });
  }
  #render() {
    const at = this.#at;
    this.#parts.forEach((p, i) => { p.hidden = i !== at; });
    this.#dots.forEach((li, i) => {
      li.toggleAttribute('data-done', i < at);
      if (i === at) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      if (i < at) li.firstChild.replaceChildren(svg(ICON.check)); else li.firstChild.textContent = i + 1;
    });
    this.#back.style.visibility = at ? '' : 'hidden';
    this.#next.textContent = at < this.#parts.length - 1 ? say(this, 'Next', 'ต่อไป') : this.getAttribute('done-label') ?? say(this, 'Finish', 'เสร็จ');
  }
}
define('feel-wizard', FeelWizard);

/** ปุ่มกลับขึ้นบน วงรอบบอกว่าอ่านถึงไหน อยู่ในกล่อง [data-scroll] จะตามกล่องนั้น นอกนั้นตามทั้งหน้า <feel-top></feel-top> */
export class FeelTop extends Base {
  #ready; #off;
  connectedCallback() {
    const box = this.closest('[data-scroll]'), el = box ?? document.documentElement;
    if (!this.#ready) {
      this.#ready = true;
      const b = make('button', 'feel-round', { type: 'button', 'aria-label': say(this, 'Back to top', 'กลับขึ้นบน') });
      b.append(svg('<circle cx="12" cy="12" r="10.5" pathLength="100"/><path d="M12 16V8.5M8.8 11.5L12 8.3l3.2 3.2"/>'));
      b.onclick = () => el.scrollTo({ top: 0, behavior: reducedMotion() ? 'instant' : 'smooth' });
      this.append(b);
    }
    this.#off = new AbortController();
    const move = () => {
      const all = el.scrollHeight - el.clientHeight, on = el.scrollTop > (box ? 40 : el.clientHeight);
      this.style.setProperty('--feel-read', all > 0 ? Math.min(100, el.scrollTop / all * 100) : 0);
      this.toggleAttribute('on', on);
      this.firstChild.inert = !on;
    };
    (box ?? document).addEventListener('scroll', move, { passive: true, signal: this.#off.signal });
    move();
  }
  disconnectedCallback() { this.#off?.abort(); }
}
define('feel-top', FeelTop);

let warm = 0; // เวลาที่คำอธิบายล่าสุดเพิ่งปิด
/** คำอธิบายสั้น ๆ เมื่อชี้หรือโฟกัส อันแรกรอนิดหนึ่ง อันถัดไปขึ้นทันที <feel-tip text="ทำสำเนา"><button>…</button></feel-tip> */
export class FeelTip extends Base {
  #tip; #timer;
  connectedCallback() {
    const target = this.firstElementChild;
    if (this.#tip || !target) return;
    this.#tip = make('span', 'feel-tip__text', { role: 'tooltip', id: uid('feel-tip') });
    this.#tip.textContent = this.getAttribute('text') ?? '';
    this.append(this.#tip);
    target.setAttribute('aria-describedby', this.#tip.id);
    this.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') this.#show(performance.now() - warm < 400 ? 0 : 450); });
    this.addEventListener('pointerleave', () => this.#hide());
    this.addEventListener('focusin', () => { if (target.matches(':focus-visible')) this.#show(0); });
    this.addEventListener('focusout', () => this.#hide());
    this.addEventListener('click', () => this.#hide());
    this.addEventListener('keydown', e => { if (e.key === 'Escape') this.#hide(); });
  }
  disconnectedCallback() { clearTimeout(this.#timer); }
  #show(wait) {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => {
      const r = this.getBoundingClientRect(), half = this.#tip.offsetWidth / 2, mid = r.left + r.width / 2;
      this.toggleAttribute('data-down', r.top < this.#tip.offsetHeight + 12);
      // เลื่อนหลบขอบจอ
      this.style.setProperty('--feel-nudge', `${Math.max(8 + half - mid, 0) + Math.min(document.documentElement.clientWidth - 8 - half - mid, 0)}px`);
      this.toggleAttribute('data-instant', !wait);
      this.toggleAttribute('open', true);
    }, wait);
  }
  #hide() { clearTimeout(this.#timer); if (this.hasAttribute('open')) warm = performance.now(); this.toggleAttribute('open', false); }
}
define('feel-tip', FeelTip);

/** กล่องลอยที่ใส่อะไรก็ได้ โตออกจากปุ่ม <feel-popover align="end"><button>แชร์</button><div data-pop>…</div></feel-popover> */
export class FeelPopover extends Base {
  #btn; #box; #off;
  get open() { return this.hasAttribute('open'); }
  connectedCallback() {
    if (this.#btn) return;
    const b = this.querySelector(':scope > button'), box = this.#box = this.querySelector(':scope > [data-pop]');
    if (!b || !box) return;
    this.#btn = b;
    b.type = 'button'; box.id ||= uid('feel-pop');
    for (const [k, v] of Object.entries({ 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-controls': box.id })) b.setAttribute(k, v);
    box.setAttribute('role', 'dialog');
    if (!box.hasAttribute('aria-label')) box.setAttribute('aria-label', b.textContent.trim());
    b.addEventListener('click', e => { if (this.open) this.hide(); else this.show(!e.detail); });
    box.addEventListener('click', e => { if (e.target.closest('[data-close]')) { this.hide(); b.focus(); } });
    this.addEventListener('keydown', e => { if (e.key === 'Escape' && this.open) { e.preventDefault(); e.stopPropagation(); this.hide(); b.focus(); } });
    this.addEventListener('focusout', e => { if (e.relatedTarget && !this.contains(e.relatedTarget)) this.hide(); });
  }
  disconnectedCallback() { this.#off?.abort(); }
  show(focus = false) {
    const r = this.#btn.getBoundingClientRect(), need = this.#box.offsetHeight + 8;
    this.toggleAttribute('data-up', r.bottom + need > innerHeight && r.top > need);
    this.toggleAttribute('open', true);
    this.#btn.setAttribute('aria-expanded', 'true');
    if (focus) this.#box.querySelector('input, button, a[href], select, textarea')?.focus();
    this.#off?.abort();
    this.#off = new AbortController();
    document.addEventListener('pointerdown', e => { if (!this.contains(e.target)) this.hide(); }, { signal: this.#off.signal });
  }
  hide() { this.#off?.abort(); this.toggleAttribute('open', false); this.#btn.setAttribute('aria-expanded', 'false'); }
}
define('feel-popover', FeelPopover);
