// ให้ import ไฟล์นี้ฝั่งเซิร์ฟเวอร์ได้โดยไม่พัง (ที่นั่นไม่มี HTMLElement)
export const Base = globalThis.HTMLElement ?? class {};
export const define = (name, cls) => {
  if (globalThis.customElements && !customElements.get(name)) customElements.define(name, cls);
};

// ข้อความที่ library ใส่ให้เอง: ไทยเมื่ออยู่ใต้ lang="th" นอกนั้นเป็นอังกฤษ
export const isThai = el => (el.closest('[lang]')?.lang ?? '').startsWith('th');
export const say = (el, en, th) => isThai(el) ? th : en;

let count = 0;
export const uid = prefix => `${prefix}-${++count}`;

export const make = (tag, className, attrs = {}) => {
  const el = document.createElement(tag);
  el.className = className;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};

export const svg = path => {
  const t = document.createElement('template');
  t.innerHTML = `<svg class="feel-icon" viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  return t.content.firstChild;
};
export const ICON = {
  left: '<path d="M14.5 6l-6 6 6 6"/>', right: '<path d="M9.5 6l6 6-6 6"/>',
  minus: '<path d="M6 12h12"/>', plus: '<path d="M6 12h12M12 6v12"/>',
  close: '<path d="M7 7l10 10M17 7L7 17"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
  file: '<path d="M7 3h7l4 4v14H7zM14 3v4h4"/>',
};

export const emit = (el, name, detail) =>
  el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
