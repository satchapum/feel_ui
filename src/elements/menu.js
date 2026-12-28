import { Base, define, emit, uid } from '../base.js';

/**
 * เมนูที่โตออกมาจากปุ่มที่กด เลือกแล้วส่ง event "feel-select"
 * <feel-menu align="end">
 *   <button class="feel-btn">ตัวเลือก</button>
 *   <div data-menu><button value="edit">แก้ไข</button></div>
 * </feel-menu>
 * เปิดด้วยคีย์บอร์ดจะแสดงทันทีไม่มีแอนิเมชัน (หลัก Frequency of use)
 */
export class FeelMenu extends Base {
  #btn; #panel; #off;

  get open() { return this.hasAttribute('open'); }

  connectedCallback() {
    if (this.#btn) return;
    this.#btn = this.querySelector(':scope > button');
    this.#panel = this.querySelector(':scope > [data-menu]');
    if (!this.#btn || !this.#panel) { this.#btn = null; return; }
    const b = this.#btn, p = this.#panel;
    b.type = 'button';
    p.id ||= uid('feel-menu');
    p.setAttribute('role', 'menu');
    b.setAttribute('aria-haspopup', 'menu');
    b.setAttribute('aria-controls', p.id);
    b.setAttribute('aria-expanded', String(this.open));
    this.#items();

    b.addEventListener('click', e => this.open ? this.hide() : this.show({ instant: !e.detail, focus: e.detail ? null : 0 }));
    b.addEventListener('keydown', e => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      this.show({ instant: true, focus: e.key === 'ArrowDown' ? 0 : -1 });
    });
    p.addEventListener('keydown', e => {
      const items = this.#items(), i = items.indexOf(document.activeElement);
      const to = { ArrowDown: i + 1, ArrowUp: i < 0 ? -1 : i - 1, Home: 0, End: -1 }[e.key];
      if (to === undefined || !items.length) return;
      e.preventDefault();
      items.at(to % items.length).focus();
    });
    p.addEventListener('click', e => {
      const item = e.target.closest('[role=menuitem]');
      if (!item || item.disabled) return;
      this.hide();
      b.focus();
      emit(this, 'feel-select', { value: item.value || item.dataset.value || item.textContent.trim(), item });
    });
    this.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || !this.open) return;
      e.preventDefault(); e.stopPropagation(); // ไม่ให้ dialog ที่ครอบอยู่ปิดไปด้วย
      this.hide({ instant: true });
      b.focus();
    });
    this.addEventListener('focusout', e => { if (e.relatedTarget && !this.contains(e.relatedTarget)) this.hide(); });
  }

  disconnectedCallback() { this.#off?.abort(); }

  #items() {
    const all = [...this.#panel.querySelectorAll('button, a[href]')];
    for (const el of all) { el.setAttribute('role', 'menuitem'); el.tabIndex = -1; if (el.tagName === 'BUTTON') el.type = 'button'; }
    return all.filter(el => !el.disabled);
  }

  show({ instant = false, focus = null } = {}) {
    if (!this.#btn) return;
    const r = this.#btn.getBoundingClientRect(), need = this.#panel.offsetHeight + 8, items = this.#items();
    this.toggleAttribute('data-up', r.bottom + need > innerHeight && r.top > need);
    this.toggleAttribute('data-instant', instant);
    this.toggleAttribute('open', true);
    this.#btn.setAttribute('aria-expanded', 'true');
    if (focus !== null) items.at(focus)?.focus();
    this.#off?.abort();
    this.#off = new AbortController();
    document.addEventListener('pointerdown', e => { if (!this.contains(e.target)) this.hide(); }, { signal: this.#off.signal });
  }

  hide({ instant = false } = {}) {
    if (!this.open) return;
    this.#off?.abort();
    this.toggleAttribute('data-instant', instant);
    this.toggleAttribute('open', false);
    this.#btn.setAttribute('aria-expanded', 'false');
  }
}
define('feel-menu', FeelMenu);
