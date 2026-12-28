import { Base, define, emit, ICON, isThai, make, say, svg, uid } from '../base.js';
import { ease, flip, play, pop, reducedMotion, stagger } from '../motion.js';

const money = (el, n, currency) => new Intl.NumberFormat(isThai(el) ? 'th-TH' : 'en-US', { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }).format(n);

/**
 * แถบบนของเว็บ พื้นหลังเลื่อนตามลิงก์ที่ชี้ พอที่แคบลิงก์จะไปอยู่ใต้ปุ่มเมนู
 * <feel-navbar aria-label="หลัก"><a href="/">ชื่อเว็บ</a><nav><a href="/a" aria-current="page">A</a><a href="/b">B</a></nav><button class="feel-btn">จอง</button></feel-navbar>
 */
export class FeelNavbar extends Base {
  #nav; #pill; #btn; #off;
  connectedCallback() {
    this.#off = new AbortController();
    if (!this.#nav) {
      const nav = this.#nav = this.querySelector(':scope > nav');
      if (!nav) return;
      nav.id ||= uid('feel-nav');
      if (!nav.hasAttribute('aria-label')) nav.setAttribute('aria-label', this.getAttribute('aria-label') ?? say(this, 'Main', 'หลัก'));
      nav.prepend(this.#pill = make('i', 'feel-navbar__pill', { 'aria-hidden': 'true' }));
      this.#btn = make('button', 'feel-round feel-navbar__open', { type: 'button', 'aria-label': say(this, 'Menu', 'เมนู'), 'aria-controls': nav.id, 'aria-expanded': 'false' });
      this.#btn.append(svg('<path d="M5 9h14"/><path d="M5 15h14"/>'));
      this.append(this.#btn);
      this.#btn.onclick = () => this.#open(!this.hasAttribute('open'));
      nav.addEventListener('pointerover', e => { const a = e.target.closest('a'); if (a) this.#move(a, true); });
      nav.addEventListener('pointerleave', () => this.#rest(true));
      nav.addEventListener('focusin', e => { if (e.target.matches('a')) this.#move(e.target, true); });
      nav.addEventListener('focusout', () => this.#rest(true));
      nav.addEventListener('click', e => {
        const a = e.target.closest('a');
        if (!a) return;
        for (const other of nav.querySelectorAll('a')) if (other === a) other.setAttribute('aria-current', 'page'); else other.removeAttribute('aria-current');
        this.#move(a, true);
        this.#open(false);
        emit(this, 'feel-select', { href: a.getAttribute('href') });
      });
      this.addEventListener('keydown', e => { if (e.key === 'Escape' && this.hasAttribute('open')) { e.stopPropagation(); this.#open(false); this.#btn.focus(); } });
    }
    document.addEventListener('pointerdown', e => { if (!this.contains(e.target)) this.#open(false); }, { signal: this.#off.signal });
    const size = new ResizeObserver(() => this.#rest(false));
    size.observe(this.#nav);
    this.#off.signal.addEventListener('abort', () => size.disconnect());
  }
  disconnectedCallback() { this.#off?.abort(); }
  #open(on) {
    if (on === this.hasAttribute('open')) return;
    this.toggleAttribute('open', on);
    this.#btn.setAttribute('aria-expanded', String(on));
    if (on) { this.#rest(false); stagger(this.#nav.querySelectorAll('a'), { gap: 35, duration: 260, distance: -8 }); }
  }
  #rest(animate) { this.#move(this.#nav.querySelector('[aria-current]'), animate); }
  #move(a, animate) {
    const p = this.#pill;
    p.hidden = !a;
    if (!a) return;
    p.style.transition = animate && !reducedMotion() ? '' : 'none';
    p.style.width = `${a.offsetWidth}px`; p.style.height = `${a.offsetHeight}px`;
    p.style.transform = `translate(${a.offsetLeft}px,${a.offsetTop}px)`;
  }
}
define('feel-navbar', FeelNavbar);

/**
 * กรองรายการด้วยชิป ชิ้นที่เหลือเลื่อนมาชิดกัน
 * <feel-filter label="ชนิด"><button value="all">ทั้งหมด</button><button value="lamp">โคมไฟ</button><ul><li data-kind="lamp">…</li></ul></feel-filter>
 */
export class FeelFilter extends Base {
  #list; #count;
  get value() { return this.querySelector('.feel-chips :checked')?.value; }
  connectedCallback() {
    if (this.#list) return;
    this.#list = this.querySelector(':scope > ul');
    const buttons = [...this.querySelectorAll(':scope > button')], name = uid('feel-filter');
    if (!this.#list || !buttons.length) return;
    const row = make('div', 'feel-chips', { role: 'radiogroup', 'aria-label': this.getAttribute('label') ?? say(this, 'Filter', 'กรอง') });
    buttons.forEach((b, i) => {
      const chip = make('label', 'feel-chip'), radio = make('input', '', { type: 'radio', name, value: b.value });
      radio.checked = !i;
      chip.append(radio, b.textContent.trim());
      b.remove();
      row.append(chip);
    });
    this.prepend(row);
    this.append(this.#count = make('span', 'feel-sr', { role: 'status' }));
    row.addEventListener('change', e => { e.stopPropagation(); this.#apply(e.target.value); });
  }
  #apply(value) {
    const items = [...this.#list.children], was = items.filter(i => !i.hidden);
    const fits = i => value === 'all' || (i.dataset.kind ?? '').split(' ').includes(value);
    flip(was, () => { for (const i of items) i.hidden = !fits(i); }, { duration: 380 });
    const fresh = items.filter(i => !i.hidden && !was.includes(i));
    fresh.forEach((i, n) => pop(i, { from: 0.9, delay: n * 40 }));
    const n = items.filter(i => !i.hidden).length;
    this.#count.textContent = say(this, `${n} shown`, `แสดง ${n} รายการ`);
    emit(this, 'feel-change', { value, count: n });
  }
}
define('feel-filter', FeelFilter);

/**
 * ตะกร้า: รวมราคาเอง บอกว่าขาดอีกเท่าไรถึงส่งฟรี และลบเมื่อจำนวนเป็นศูนย์
 * <feel-cart currency="THB" free="1500"><ul><li data-price="390"><img …><span>แก้ว</span><feel-stepper value="1"></feel-stepper></li></ul><button class="feel-btn">จ่ายเงิน</button></feel-cart>
 */
export class FeelCart extends Base {
  static observedAttributes = ['free', 'currency'];
  #list; #sum; #note; #bar; #empty; #pay;
  get total() { return [...this.#list.children].reduce((n, li) => n + Number(li.dataset.price) * li.querySelector('feel-stepper').value, 0); }
  connectedCallback() {
    if (this.#list || !this.querySelector(':scope > ul')) return;
    this.#list = this.querySelector(':scope > ul');
    this.#pay = this.querySelector(':scope > button');
    this.#note = make('p', 'feel-cart__note', { role: 'status' });
    this.#bar = make('span', 'feel-steps__bar');
    const track = make('span', 'feel-steps__track', { 'aria-hidden': 'true' }), row = make('p', 'feel-cart__sum'), label = make('span', '');
    track.append(this.#bar);
    label.textContent = say(this, 'Total', 'รวม');
    this.#sum = make('feel-number', '', { currency: this.getAttribute('currency') ?? 'USD', decimals: 0, value: 0 });
    row.append(label, this.#sum);
    this.#empty = make('p', 'feel-cart__empty');
    this.#empty.textContent = say(this, 'Your cart is empty.', 'ยังไม่มีของในตะกร้า');
    this.prepend(this.#note, track);
    this.#list.after(this.#empty, row);
    for (const li of this.#list.children) {
      li.querySelector('feel-stepper').setAttribute('min', 0);
      if (li.querySelector('small.feel-cart__price')) continue;
      const price = make('small', 'feel-cart__price');
      price.textContent = money(this, Number(li.dataset.price), this.getAttribute('currency') ?? 'USD');
      li.querySelector(':scope > span')?.append(price);
    }
    this.#list.addEventListener('feel-change', e => { e.stopPropagation(); if (!e.detail.value) this.#remove(e.target.closest('li')); this.#render(true); });
    this.#render();
  }
  attributeChangedCallback() { if (this.#list) this.#render(); }
  async #remove(li) {
    const next = (li.nextElementSibling ?? li.previousElementSibling)?.querySelector('button');
    li.inert = true;
    if (li.contains(document.activeElement)) next?.focus({ focusVisible: false });
    if (!reducedMotion()) { li.style.overflow = 'clip'; await play(li, { height: [`${li.offsetHeight}px`, '0px'], opacity: [1, 0], paddingBlock: [getComputedStyle(li).paddingBlock, '0px'] }, { duration: 260, easing: ease.out }).finished.catch(() => {}); }
    li.remove();
    this.#render();
  }
  #render(tell) {
    const free = Number(this.getAttribute('free')) || 0, currency = this.getAttribute('currency') ?? 'USD', total = this.total, left = free - total;
    this.#sum.setAttribute('currency', currency);
    this.#sum.value = total;
    this.#note.hidden = this.#bar.parentNode.hidden = !free;
    const done = free > 0 && left <= 0;
    this.#note.textContent = done ? say(this, 'You have free delivery', 'ส่งฟรีแล้ว') : say(this, `${money(this, left, currency)} more for free delivery`, `อีก ${money(this, left, currency)} ส่งฟรี`);
    this.#bar.style.transform = `scaleX(${free ? Math.min(1, total / free) : 0})`;
    if (done && tell && !this.hasAttribute('data-free')) pop(this.#note, { from: 0.95 });
    this.toggleAttribute('data-free', done);
    this.#empty.hidden = this.#list.children.length > 0 && total > 0;
    if (this.#pay) this.#pay.disabled = !total;
    if (tell) emit(this, 'feel-change', { total });
  }
}
define('feel-cart', FeelCart);

/** รูปใหญ่กับแถวรูปย่อ กดแล้วรูปใหม่เข้ามาจากทิศนั้น <feel-gallery><img src="a.jpg" alt="…"><img src="b.jpg" alt="…"></feel-gallery> */
export class FeelGallery extends Base {
  #shots; #thumbs; #at = 0;
  get index() { return this.#at; }
  set index(i) { this.#show(i); }
  connectedCallback() {
    if (this.#shots) return;
    this.#shots = [...this.querySelectorAll(':scope > img')];
    if (!this.#shots.length) return;
    const main = make('div', 'feel-gallery__main'), row = make('div', 'feel-gallery__row', { role: 'group', 'aria-label': say(this, 'Photos', 'รูป') });
    main.append(...this.#shots);
    this.#thumbs = this.#shots.map((img, i) => {
      const b = make('button', '', { type: 'button', 'aria-label': `${i + 1}. ${img.alt}` }), copy = img.cloneNode();
      copy.alt = '';
      b.append(copy);
      b.onclick = () => this.#show(i, true);
      row.append(b);
      return b;
    });
    row.addEventListener('keydown', e => {
      const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key], n = this.#shots.length;
      if (!by) return;
      e.preventDefault();
      this.#show((this.#at + by + n) % n, true);
      this.#thumbs[this.#at].focus();
    });
    this.append(main, row);
    this.#mark();
  }
  #mark() {
    this.#shots.forEach((s, i) => s.toggleAttribute('data-on', i === this.#at));
    this.#thumbs.forEach((b, i) => b.setAttribute('aria-current', String(i === this.#at)));
  }
  #show(i, tell) {
    if (i === this.#at || !this.#shots[i]) return;
    const old = this.#shots[this.#at], by = Math.sign(i - this.#at);
    this.#at = i;
    this.#mark();
    const still = reducedMotion();
    play(this.#shots[i], { opacity: [0, 1], transform: [still ? 'none' : `translateX(${by * 28}px) scale(1.04)`, 'none'] }, { duration: 420, easing: ease.out });
    play(old, { opacity: [1, 0] }, { duration: 260 });
    if (tell) emit(this, 'feel-change', { index: i });
  }
}
define('feel-gallery', FeelGallery);

/** คำพูดจากลูกค้า ทีละคน เลือกจากหน้าคน <feel-quotes><figure><blockquote>…</blockquote><figcaption>มะลิ<small>เจ้าของร้าน</small></figcaption></figure></feel-quotes> */
export class FeelQuotes extends Base {
  #all; #faces; #at = 0;
  connectedCallback() {
    if (this.#all) return;
    this.#all = [...this.querySelectorAll(':scope > figure')];
    const row = make('div', 'feel-quotes__faces', { role: 'group', 'aria-label': say(this, 'People', 'คน') }), box = make('div', 'feel-quotes__box', { 'aria-live': 'polite' });
    this.#faces = this.#all.map((f, i) => {
      const name = f.querySelector('figcaption').firstChild.textContent.trim(), b = make('button', '', { type: 'button', 'aria-label': name });
      b.textContent = (name.match(/[ก-ฮ]/) ?? name.match(/\S/))?.[0] ?? ''; // ชื่อไทยใช้พยัญชนะตัวแรก ไม่ใช่สระหน้า
      b.onclick = () => this.#show(i);
      row.append(b);
      return b;
    });
    box.append(...this.#all);
    this.append(box, row);
    this.#mark();
  }
  #mark() { this.#all.forEach((f, i) => { f.inert = i !== this.#at; f.toggleAttribute('data-on', i === this.#at); }); this.#faces.forEach((b, i) => b.setAttribute('aria-pressed', String(i === this.#at))); }
  #show(i) {
    if (i === this.#at) return;
    const by = Math.sign(i - this.#at);
    this.#at = i;
    this.#mark();
    pop(this.#faces[i], { from: 0.85 });
    play(this.#all[i], { opacity: [0, 1], transform: [reducedMotion() ? 'none' : `translateX(${by * 20}px)`, 'none'] }, { duration: 320, easing: ease.out });
    emit(this, 'feel-change', { index: i });
  }
}
define('feel-quotes', FeelQuotes);

/**
 * กราฟแท่งชุดเดียว ชี้หรือใช้ลูกศรเพื่ออ่านค่าทีละแท่ง เปลี่ยน values แล้วแท่งเลื่อนไปค่าใหม่
 * <feel-chart label="ยอดขาย" currency="THB" names="จ,อ,พ" values="12,18,9"></feel-chart>
 */
export class FeelChart extends Base {
  static observedAttributes = ['values', 'names', 'currency'];
  #plot; #big; #what; #table; #at = -1; #watch;
  connectedCallback() {
    if (this.#plot) return;
    const head = make('div', 'feel-chart__head');
    this.#what = make('span', 'feel-chart__what');
    this.#big = make('b', '');
    head.append(this.#what, this.#big);
    this.#plot = make('div', 'feel-chart__plot', { tabindex: 0, role: 'group', 'aria-label': `${this.getAttribute('label') ?? ''}. ${say(this, 'Use the arrow keys to read each bar', 'ใช้ลูกศรเพื่ออ่านทีละแท่ง')}` });
    this.#table = make('div', 'feel-sr', { role: 'status' });
    this.append(head, this.#plot, this.#table);
    this.#plot.addEventListener('pointermove', e => { const i = [...this.#plot.children].indexOf(e.target.closest('.feel-chart__col')); if (i >= 0) this.#pick(i); });
    this.#plot.addEventListener('pointerleave', () => this.#pick(-1));
    this.#plot.addEventListener('blur', () => this.#pick(-1));
    this.#plot.addEventListener('keydown', e => {
      const n = this.#plot.children.length, to = { ArrowRight: this.#at + 1, ArrowLeft: this.#at < 0 ? n - 1 : this.#at - 1, Home: 0, End: n - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      this.#pick((to + n) % n);
      this.#table.textContent = `${this.#what.textContent} ${this.#big.textContent}`;
    });
    this.#render();
    if (!reducedMotion()) {
      this.#watch = new IntersectionObserver(seen => { if (!seen.some(s => s.isIntersecting)) return; this.#watch.disconnect(); this.#grow(); }, { threshold: 0.4 });
      this.#watch.observe(this);
    }
  }
  disconnectedCallback() { this.#watch?.disconnect(); }
  attributeChangedCallback() { if (this.#plot) this.#render(); }
  get #values() { return (this.getAttribute('values') ?? '').split(',').map(Number); }
  get #names() { return (this.getAttribute('names') ?? '').split(','); }
  #text(n) { const c = this.getAttribute('currency'); return c ? money(this, n, c) : new Intl.NumberFormat(isThai(this) ? 'th-TH' : 'en-US').format(n); }
  #grow() { [...this.#plot.children].forEach((c, i) => play(c.firstChild, { transform: ['scaleY(0)', 'none'] }, { duration: 600, delay: i * 45, easing: ease.out, fill: 'backwards' })); }
  #render() {
    const v = this.#values, names = this.#names, top = Math.max(...v, 1);
    while (this.#plot.children.length > v.length) this.#plot.lastChild.remove();
    while (this.#plot.children.length < v.length) { const col = make('div', 'feel-chart__col'); col.append(make('i', ''), make('small', '')); this.#plot.append(col); }
    [...this.#plot.children].forEach((c, i) => { c.style.setProperty('--_h', v[i] / top); c.lastChild.textContent = names[i] ?? ''; });
    this.#pick(this.#at);
  }
  #pick(i) {
    const v = this.#values;
    this.#at = i < v.length ? i : -1;
    this.#plot.toggleAttribute('data-reading', this.#at >= 0);
    [...this.#plot.children].forEach((c, n) => c.toggleAttribute('data-on', n === this.#at));
    this.#what.textContent = this.#at < 0 ? this.getAttribute('label') ?? '' : this.#names[this.#at] ?? '';
    this.#big.textContent = this.#text(this.#at < 0 ? v.reduce((a, b) => a + b, 0) : v[this.#at]);
  }
}
define('feel-chart', FeelChart);

/** สารบัญที่ชี้ว่าอ่านถึงหัวข้อไหน สร้างจาก h2 h3 h4 ในกล่องบทความ <feel-toc><article>…</article></feel-toc> */
export class FeelToc extends Base {
  #links; #heads; #line; #box; #off;
  connectedCallback() {
    this.#box ??= this.querySelector(':scope > [data-scroll]') ?? this.querySelector(':scope > article, :scope > div');
    if (!this.#box) return;
    if (!this.#links) {
      this.#heads = [...this.#box.querySelectorAll('h2, h3, h4')];
      const nav = make('nav', 'feel-toc__nav', { 'aria-label': this.getAttribute('aria-label') ?? say(this, 'On this page', 'ในหน้านี้') });
      nav.append(this.#line = make('i', '', { 'aria-hidden': 'true' }));
      this.#links = this.#heads.map((h, i) => {
        const b = make('button', '', { type: 'button' });
        b.textContent = h.textContent;
        b.onclick = () => {
          const smooth = reducedMotion() ? 'instant' : 'smooth';
          if (this.#own) this.#box.scrollTo({ top: h.offsetTop - this.#box.offsetTop - 14, behavior: smooth }); else h.scrollIntoView({ behavior: smooth, block: 'start' });
          this.#held = performance.now() + 700; // ระหว่างเลื่อนไป ไม่ให้เส้นวิ่งผ่านทุกข้อ
          this.#mark(i);
        };
        nav.append(b);
        return b;
      });
      this.prepend(nav);
    }
    this.#off = new AbortController();
    const read = () => {
      if (performance.now() < this.#held) return;
      const top = this.#own ? this.#box.getBoundingClientRect().top : 0, end = this.#own && this.#box.scrollTop + this.#box.clientHeight > this.#box.scrollHeight - 4;
      this.#mark(end ? this.#heads.length - 1 : Math.max(0, this.#heads.findLastIndex(h => h.getBoundingClientRect().top - top < 60)));
    };
    (this.#own ? this.#box : document).addEventListener('scroll', read, { passive: true, signal: this.#off.signal });
    const size = new ResizeObserver(() => this.#mark(this.#at));
    size.observe(this);
    this.#off.signal.addEventListener('abort', () => size.disconnect());
    read();
  }
  disconnectedCallback() { this.#off?.abort(); }
  #at = 0; #held = 0;
  get #own() { return this.#box.hasAttribute('data-scroll'); }
  #mark(i) {
    if (!this.#links[i]) return;
    this.#at = i;
    this.#links.forEach((b, n) => { if (n === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    const b = this.#links[i];
    this.#line.style.transform = `translate(${b.offsetLeft}px,${b.offsetTop}px)`;
    this.#line.style.height = `${b.offsetHeight}px`;
  }
}
define('feel-toc', FeelToc);
