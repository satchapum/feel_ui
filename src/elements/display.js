import { Base, define, emit, ICON, isThai, make, say, svg } from '../base.js';
import { burst, ease, flip, play, reducedMotion } from '../motion.js';

const roll = (el, from) => {
  if (!reducedMotion()) play(el, { transform: [`translateY(${from})`, 'none'], opacity: [0, 1] }, { duration: 300, easing: ease.out });
};

/** วงแหวนบอกสัดส่วน <feel-ring value="71" aria-label="พื้นที่ที่ใช้"></feel-ring> */
export class FeelRing extends Base {
  static observedAttributes = ['value', 'max'];
  #arc; #text; #intro; #watch;
  connectedCallback() {
    if (!this.#arc) {
      this.setAttribute('role', 'meter');
      const s = svg('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="10" pathLength="100"/>');
      this.#arc = s.lastChild;
      this.append(s, this.#text = make('span', '', { 'aria-hidden': 'true' }));
      this.#render();
      this.#fill();
    }
    if (this.#intro) this.#watch.observe(this);
  }
  disconnectedCallback() { this.#watch?.disconnect(); }
  attributeChangedCallback() { if (this.#arc) { this.#intro?.cancel(); this.#render(); } }
  /** เส้นวิ่งจากศูนย์ครั้งเดียว ตอนเลื่อนมาเห็นครั้งแรก */
  #fill() {
    if (reducedMotion()) return;
    const run = this.#intro = play(this.#arc, { strokeDasharray: ['0 100', this.#arc.style.strokeDasharray] }, { duration: 900, easing: ease.out });
    run.pause();
    run.finished.catch(() => {}).then(() => { this.#intro = null; this.#watch.disconnect(); });
    this.#watch = new IntersectionObserver(seen => { if (seen.some(s => s.isIntersecting)) run.play(); }, { threshold: 0.6 });
  }
  #render() {
    const max = Number(this.getAttribute('max')) || 100, value = Math.min(max, Math.max(0, Number(this.getAttribute('value')) || 0));
    this.#arc.style.strokeDasharray = `${value / max * 100} 100`;
    this.#text.textContent = `${Math.round(value / max * 100)}%`;
    this.setAttribute('aria-valuemin', 0);
    this.setAttribute('aria-valuemax', max);
    this.setAttribute('aria-valuenow', value);
  }
}
define('feel-ring', FeelRing);

/** ตัวเลขที่กลิ้งไปค่าใหม่ทีละหลัก <feel-number value="86.6" currency="USD"></feel-number> */
export class FeelNumber extends Base {
  static observedAttributes = ['value', 'currency', 'decimals'];
  #live; #box;
  get value() { return Number(this.getAttribute('value')) || 0; }
  set value(v) { this.setAttribute('value', v); }
  connectedCallback() {
    if (!this.#box) this.append(this.#live = make('span', 'feel-sr'), this.#box = make('span', 'feel-number__box', { 'aria-hidden': 'true' }));
    this.#render();
  }
  attributeChangedCallback() { if (this.#box) this.#render(); }
  #render() {
    const currency = this.getAttribute('currency'), d = this.getAttribute('decimals');
    const digits = d === null ? {} : { minimumFractionDigits: Number(d), maximumFractionDigits: Number(d) };
    const text = new Intl.NumberFormat(isThai(this) ? 'th-TH' : 'en-US', { ...(currency && { style: 'currency', currency, currencyDisplay: 'narrowSymbol' }), ...digits }).format(this.value);
    this.#live.textContent = text;
    // นับจากหลักขวาสุด หลักหน่วยจะได้เป็นช่องเดิมแม้จำนวนหลักเปลี่ยน
    while (this.#box.children.length > text.length) this.#box.firstChild.remove();
    while (this.#box.children.length < text.length) this.#box.prepend(make('span', ''));
    [...this.#box.children].forEach((cell, i) => {
      const c = text[i];
      if (!/\d/.test(c)) { cell.className = ''; cell.textContent = c; return; }
      if (cell.className !== 'feel-number__digit') {
        cell.className = 'feel-number__digit';
        const strip = make('span', '');
        strip.textContent = '0\n1\n2\n3\n4\n5\n6\n7\n8\n9';
        cell.replaceChildren(strip);
      }
      cell.firstChild.style.transform = `translateY(${-c * 10}%)`;
    });
  }
}
define('feel-number', FeelNumber);

/** นับถอยหลัง <feel-countdown seconds="8070"> หรือ until="2027-01-01T00:00:00+07:00" จบแล้วส่ง "feel-end" */
export class FeelCountdown extends Base {
  #end; #cells; #timer;
  connectedCallback() {
    if (!this.#cells) {
      this.setAttribute('role', 'timer');
      const names = [say(this, 'hours', 'ชั่วโมง'), say(this, 'min', 'นาที'), say(this, 'sec', 'วินาที')];
      this.#cells = names.map(n => {
        const box = make('span', 'feel-countdown__part'), num = make('b', ''), label = make('span', '');
        label.textContent = n;
        box.append(num, label);
        this.append(box);
        return num;
      });
      const until = Date.parse(this.getAttribute('until') ?? '');
      this.#end = Number.isNaN(until) ? Date.now() + (Number(this.getAttribute('seconds')) || 0) * 1000 : until;
    }
    clearInterval(this.#timer);
    this.#timer = setInterval(() => this.#tick(true), 250);
    this.#tick(false);
  }
  disconnectedCallback() { clearInterval(this.#timer); }
  #tick(animate) {
    const s = Math.max(0, Math.ceil((this.#end - Date.now()) / 1000));
    [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].forEach((n, i) => {
      const cell = this.#cells[i], text = String(n).padStart(2, '0');
      if (cell.textContent === text) return;
      cell.textContent = text;
      if (animate) roll(cell, '-8px');
    });
    if (!s) { clearInterval(this.#timer); if (animate) emit(this, 'feel-end'); }
  }
}
define('feel-countdown', FeelCountdown);

/** ปุ่มถูกใจที่มีประกาย <feel-like><button class="feel-btn feel-btn--quiet">Like</button></feel-like> */
export class FeelLike extends Base {
  #ready;
  get on() { return this.hasAttribute('on'); }
  connectedCallback() {
    const b = this.querySelector('button');
    if (this.#ready || !b) return;
    this.#ready = true;
    b.type = 'button';
    const heart = svg(ICON.heart);
    b.prepend(heart);
    b.setAttribute('aria-pressed', String(this.on));
    b.addEventListener('click', () => {
      const on = this.toggleAttribute('on');
      b.setAttribute('aria-pressed', String(on));
      if (on) { burst(heart, { colors: [getComputedStyle(this).getPropertyValue('--feel-like') || '#e5484d', '#f5a524'] }); if (!reducedMotion()) play(heart, { scale: [1, 0.7, 1.3, 1] }, 420); }
      emit(this, 'feel-change', { on });
    });
  }
}
define('feel-like', FeelLike);

/** ตารางที่เรียงตามคอลัมน์ได้ ใส่ data-sort ที่ th และ data-value ที่ td เมื่อค่าไม่ตรงกับข้อความ */
export class FeelTable extends Base {
  #ready;
  connectedCallback() {
    const table = this.querySelector('table');
    if (this.#ready || !table) return;
    this.#ready = true;
    for (const th of table.querySelectorAll('th[data-sort]')) {
      const b = make('button', '', { type: 'button' });
      b.append(...th.childNodes);
      th.append(b);
      b.onclick = () => this.#sort(table, th);
    }
  }
  #sort(table, th) {
    const down = th.getAttribute('aria-sort') === 'ascending', col = th.cellIndex, body = table.tBodies[0], rows = [...body.rows];
    for (const other of table.querySelectorAll('[aria-sort]')) other.removeAttribute('aria-sort');
    th.setAttribute('aria-sort', down ? 'descending' : 'ascending');
    const key = r => r.cells[col].dataset.value ?? r.cells[col].textContent.trim();
    rows.sort((a, b) => key(a).localeCompare(key(b), undefined, { numeric: true }) * (down ? -1 : 1));
    flip([...rows], () => body.append(...rows));
  }
}
define('feel-table', FeelTable);
