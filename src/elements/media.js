import { Base, define, emit, ICON, make, say, svg } from '../base.js';
import { draw, ease, play, reducedMotion } from '../motion.js';

/** ภาพเลื่อน ปัดได้ มีปุ่มและจุด <feel-carousel aria-label="รูป"><div data-track><img>…</div></feel-carousel> */
export class FeelCarousel extends Base {
  #track; #dots; #ready;
  get index() { return Math.round(this.#track.scrollLeft / (this.#track.clientWidth || 1)); }
  connectedCallback() {
    this.#track = this.querySelector(':scope > [data-track]');
    if (this.#ready || !this.#track) return;
    this.#ready = true;
    this.setAttribute('role', 'region');
    this.setAttribute('aria-roledescription', 'carousel');
    const arrow = (icon, label, by) => {
      const b = make('button', `feel-round feel-carousel__${icon}`, { type: 'button', 'aria-label': label });
      b.append(svg(ICON[icon]));
      b.onclick = () => this.show(this.index + by);
      return b;
    };
    this.#dots = make('span', 'feel-carousel__dots', { 'aria-hidden': 'true' });
    for (const _ of this.#track.children) this.#dots.append(make('i', ''));
    this.append(arrow('left', say(this, 'Previous', 'ก่อนหน้า'), -1), arrow('right', say(this, 'Next', 'ถัดไป'), 1), this.#dots);
    this.#track.tabIndex = 0;
    this.#track.addEventListener('scroll', () => this.#mark(), { passive: true });
    this.#mark();
  }
  /** ไปยังภาพที่ i วนกลับเมื่อสุดทาง */
  show(i) {
    const n = this.#track.children.length;
    this.#track.scrollTo({ left: ((i % n) + n) % n * this.#track.clientWidth, behavior: reducedMotion() ? 'instant' : 'smooth' });
  }
  #mark() { [...this.#dots.children].forEach((d, i) => d.toggleAttribute('data-on', i === this.index)); }
}
define('feel-carousel', FeelCarousel);

const accepts = (file, accept) => !accept || accept.split(',').map(a => a.trim().toLowerCase()).some(a =>
  a.startsWith('.') ? file.name.toLowerCase().endsWith(a) : a.endsWith('/*') ? file.type.startsWith(a.slice(0, -1)) : file.type === a);

/**
 * กล่องวางไฟล์ เลือกหรือลากมาวางก็ได้ แล้วส่ง "feel-files" (ตัวมันเองไม่ได้อัปโหลด)
 * <feel-upload><label>Drop files<input type="file" multiple></label></feel-upload>
 */
export class FeelUpload extends Base {
  #ready;
  connectedCallback() {
    const input = this.querySelector('input[type=file]');
    if (this.#ready || !input) return;
    this.#ready = true;
    const list = make('ul', 'feel-upload__list', { 'aria-live': 'polite' });
    this.append(list);
    const take = files => {
      const ok = [...files].filter(f => accepts(f, input.accept)).slice(0, input.multiple ? undefined : 1);
      list.replaceChildren(...[...files].map((f, i) => {
        const li = make('li', ''), name = make('span', '');
        name.textContent = ok.includes(f) ? f.name : `${f.name} (${say(this, 'not accepted', 'ใช้ไฟล์นี้ไม่ได้')})`;
        li.toggleAttribute('data-bad', !ok.includes(f));
        li.append(svg(ICON.file), name, svg(ok.includes(f) ? ICON.check : ICON.close));
        const delay = reducedMotion() ? 0 : Math.min(i, 6) * 50;
        play(li, { opacity: [0, 1], transform: [reducedMotion() ? 'none' : 'translateY(-8px)', 'none'] }, { duration: 250, delay, easing: ease.out, fill: 'backwards' });
        draw(li.lastChild, { delay: delay + 150 });
        return li;
      }));
      if (ok.length) emit(this, 'feel-files', { files: ok });
    };
    input.addEventListener('change', () => { if (input.files.length) take(input.files); });
    let depth = 0;
    const over = on => { depth = Math.max(0, on); this.toggleAttribute('over', depth > 0); };
    this.addEventListener('dragenter', e => { e.preventDefault(); over(depth + 1); });
    this.addEventListener('dragover', e => e.preventDefault());
    this.addEventListener('dragleave', () => over(depth - 1));
    this.addEventListener('drop', e => { e.preventDefault(); over(0); if (e.dataTransfer.files.length) take(e.dataTransfer.files); });
  }
}
define('feel-upload', FeelUpload);
