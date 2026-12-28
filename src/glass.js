// กระจกที่หักเหแสงแบบเลนส์: ขอบบิดภาพข้างหลัง แสงที่ขอบหมุนตามเมาส์ และเรืองจากจุดที่แตะ
// การหักเหใช้ backdrop-filter: url() ซึ่งตอนนี้มีเฉพาะเบราว์เซอร์ตระกูล Chromium ที่เหลือเห็นเป็นกระจกฝ้าที่ขอบมีแสง
import { play, reducedMotion } from './motion.js';

const NS = 'http://www.w3.org/2000/svg';
// Chrome บน iPhone เรียกตัวเองว่า CriOS และใช้ WebKit จึงไม่นับ
export const canRefract = () => /Chrome\//.test(navigator.userAgent) && CSS.supports('backdrop-filter', 'url(#a)');

let defs;
const lenses = new Map(); // ขนาดเดียวกันใช้เลนส์ร่วมกัน: key → { id, users }
let count = 0;

/** ภาพบอกทิศ: แดงคือแนวนอน เขียวคือแนวตั้ง เทากลางคือไม่ขยับ บิดเฉพาะในระยะ bezel จากขอบ */
const drawMap = (w, h, r, bezel) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d'), img = ctx.createImageData(w, h), d = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, px = x + 0.5 - w / 2, py = y + 0.5 - h / 2;
    const qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r;
    const deep = r - Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - Math.min(Math.max(qx, qy), 0); // ระยะจากขอบเข้ามา
    let dx = 0, dy = 0;
    if (deep < bezel) {
      if (qx > 0 && qy > 0) { const n = Math.hypot(qx, qy); dx = qx / n; dy = qy / n; } else if (qx > qy) dx = 1; else dy = 1;
      // ผิวโค้งนูน: ชันที่สุดตรงขอบ แล้วราบลงเมื่อเข้าข้างใน
      const t = Math.min(1, 1 - Math.max(0, deep) / bezel), bend = 1 - Math.sqrt(1 - t * t);
      dx *= -Math.sign(px) * bend; dy *= -Math.sign(py) * bend;
    }
    d[i] = Math.round(128 + dx * 127); d[i + 1] = Math.round(128 + dy * 127); d[i + 2] = 128; d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
};
const node = (tag, attrs, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); e.append(...kids); return e; };

const take = (w, h, r, bend) => {
  const key = `${w} ${h} ${r} ${bend}`, old = lenses.get(key);
  if (old) { old.users++; return { key, id: old.id }; }
  if (!defs?.isConnected) {
    const svg = node('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }, defs = node('defs', {}));
    document.body.append(svg);
  }
  const id = `feel-lens-${++count}`, bezel = Math.max(6, Math.min(w, h) * 0.5 * Math.min(1, 0.35 + 24 / Math.min(w, h)));
  const f = node('filter', { id, 'color-interpolation-filters': 'sRGB', filterUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: h },
    // พื้นเทากลางรองไว้ ตอนที่กล่องกำลังขยายเกินภาพ ส่วนที่เกินจะได้ไม่เพี้ยน
    node('feFlood', { 'flood-color': 'rgb(128,128,128)', result: 'flat' }),
    node('feImage', { href: drawMap(w, h, r, bezel), x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result: 'map' }),
    node('feMerge', { result: 'all' }, node('feMergeNode', { in: 'flat' }), node('feMergeNode', { in: 'map' })),
    node('feDisplacementMap', { in: 'SourceGraphic', in2: 'all', scale: Math.round(Math.min(w, h) * 0.9 * bend), xChannelSelector: 'R', yChannelSelector: 'G' }));
  defs.append(f);
  lenses.set(key, { id, users: 1, f });
  return { key, id };
};
const give = key => { const l = lenses.get(key); if (l && !--l.users) { l.f.remove(); lenses.delete(key); } };

const fit = new WeakMap(); // element → key ของเลนส์ที่ใช้อยู่
/** ใส่เลนส์ที่พอดีกับขนาดและมุมโค้งของ element ลงในตัวแปร --feel-lens (bend 0 ถึง 1) */
export function bendEdges(el, bend = 1) {
  const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
  if (!w || !h || !canRefract()) return;
  const r = Math.min(w / 2, h / 2, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0);
  // ของชิ้นใหญ่บิดแค่ขอบ และไม่บิดแรงกว่าของชิ้นกลาง
  const lens = take(w, h, Math.round(r), Number((bend * Math.min(1, 110 / Math.min(w, h))).toFixed(3))), before = fit.get(el);
  fit.set(el, lens.key);
  el.style.setProperty('--feel-lens', `url(#${lens.id})`);
  if (before) give(before);
}
export function flatten(el) {
  el.style.removeProperty('--feel-lens');
  const key = fit.get(el);
  if (key) { fit.delete(el); give(key); }
}

const GLASS = '.feel-surface, .feel-btn, .feel-chip, .feel-choice, .feel-toast, .feel-code__cell, .feel-tip__text, feel-segmented, feel-stepper, feel-copy, feel-tags, feel-calendar, feel-navbar, .feel-booking, feel-menu > [data-menu], feel-popover > [data-pop], feel-top .feel-round, feel-combobox > ul, .feel-countdown__part b';
const FLEX = '.feel-btn, .feel-chip, feel-segmented, feel-stepper, .feel-choice, a.feel-surface, button.feel-surface';
const SPRING = 'linear(0, .3 8%, .82 20%, 1.09 32%, 1.12 38%, 1.04 52%, .98 66%, 1)';

/**
 * ทำให้ทุกพื้นผิวใน root เป็นกระจกเหลว ใช้คู่กับธีม data-look="glass" ใน themes.css คืนฟังก์ชันสำหรับปิด
 * const stop = liquidGlass()
 */
export function liquidGlass(root = document.body, { targets = GLASS } = {}) {
  const off = new AbortController(), seen = new Set(), known = new Set(), waiting = new Map();
  const plain = matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more)').matches;
  const lens = el => { if (!plain) bendEdges(el); };
  // รอให้ขนาดนิ่งก่อนค่อยทำเลนส์ใหม่ ระหว่างยืดหดใช้ของเดิมไปก่อน
  const size = new ResizeObserver(list => { for (const { target } of list) { clearTimeout(waiting.get(target)); waiting.set(target, setTimeout(() => { waiting.delete(target); if (seen.has(target)) lens(target); }, fit.has(target) ? 90 : 0)); } });
  const sight = new IntersectionObserver(list => {
    for (const { target, isIntersecting } of list) if (isIntersecting) { seen.add(target); size.observe(target); } else { seen.delete(target); size.unobserve(target); flatten(target); }
    light();
  }, { rootMargin: '80px' });
  const add = el => { if (known.has(el) || el.parentElement?.closest('[data-glass]')) return; known.add(el); el.setAttribute('data-glass', ''); sight.observe(el); };
  const drop = el => { if (!known.delete(el)) return; seen.delete(el); sight.unobserve(el); size.unobserve(el); clearTimeout(waiting.get(el)); flatten(el); el.removeAttribute('data-glass'); for (const k of ['lx', 'ly', 'gx', 'gy']) el.style.removeProperty(`--feel-${k}`); if (!el.getAttribute('style')) el.removeAttribute('style'); };
  const scan = from => { if (from.matches?.(targets)) add(from); for (const el of from.querySelectorAll?.(targets) ?? []) add(el); };
  const fresh = new MutationObserver(list => {
    for (const m of list) { for (const n of m.addedNodes) if (n.nodeType === 1 && !(n instanceof SVGElement)) scan(n); }
    if (list.some(m => m.removedNodes.length)) for (const el of known) if (!el.isConnected) drop(el);
  });

  // แสงมาจากทิศของเมาส์ บนมือถือมาจากการเอียงเครื่อง และขยับเล็กน้อยเมื่อเลื่อนหน้า
  let sun = { x: innerWidth * 0.2, y: -200 }, frame;
  const light = () => { frame ??= requestAnimationFrame(() => {
    frame = null;
    const all = [...seen].map(el => { const b = el.getBoundingClientRect(), x = sun.x - b.left - b.width / 2, y = sun.y - b.top - b.height / 2, n = Math.hypot(x, y) || 1; return [el, x / n, y / n]; });
    for (const [el, x, y] of all) { el.style.setProperty('--feel-lx', x.toFixed(2)); el.style.setProperty('--feel-ly', y.toFixed(2)); }
  }); };
  const on = (type, fn, to = window) => to.addEventListener(type, fn, { signal: off.signal, passive: true });
  let held = null;
  const spot = (el, e) => { const b = el.getBoundingClientRect(); el.style.setProperty('--feel-gx', `${Math.round(e.clientX - b.left)}px`); el.style.setProperty('--feel-gy', `${Math.round(e.clientY - b.top)}px`); };
  const still = reducedMotion();
  if (!still) {
    on('scroll', light);
    on('deviceorientation', e => { if (e.gamma !== null) { sun = { x: innerWidth * (0.5 + e.gamma / 45), y: innerHeight * (0.5 - e.beta / 45) }; light(); } });
  }
  on('pointermove', e => {
    if (!still && e.pointerType === 'mouse') { sun = { x: e.clientX, y: e.clientY }; light(); }
    const el = e.target.closest?.('[data-glass]');
    if (el) spot(el, e);
    // เนื้อกระจกยืดตามนิ้วเล็กน้อย
    if (held && !held.none) {
      const x = e.clientX - held.x, y = e.clientY - held.y, pull = v => Math.sign(v) * Math.min(6, Math.abs(v) ** 0.5), w = held.w;
      held.el.style.translate = `${pull(x)}px ${pull(y)}px`;
      held.el.style.scale = `${1 + held.up + Math.abs(pull(x)) / w} ${1 + held.up + Math.abs(pull(y)) / w}`;
    }
  });
  const release = () => {
    if (!held) return;
    const { el } = held, from = { scale: el.style.scale, translate: el.style.translate || '0px 0px' };
    held = null;
    el.removeAttribute('data-press');
    el.style.removeProperty('scale'); el.style.removeProperty('translate');
    if (from.scale) play(el, { scale: [from.scale, '1'], translate: [from.translate, '0px 0px'] }, { duration: 520, easing: SPRING });
  };
  on('pointerdown', e => {
    release();
    const el = e.target.closest?.('[data-glass]');
    if (!el || e.button) return;
    spot(el, e);
    el.setAttribute('data-press', '');
    held = { el, x: e.clientX, y: e.clientY, w: Math.max(120, el.offsetWidth * 1.4), up: 0, none: still || !el.matches(FLEX) };
    if (held.none) return;
    held.up = Math.min(0.05, 7 / el.offsetWidth);
    el.style.scale = 1 + held.up;
    play(el, { scale: ['1', String(1 + held.up)] }, { duration: 180, easing: 'ease-out' });
  });
  on('pointerup', release); on('pointercancel', release); on('blur', release);

  scan(root);
  fresh.observe(root, { childList: true, subtree: true });
  light();
  return () => { off.abort(); release(); fresh.disconnect(); sight.disconnect(); size.disconnect(); cancelAnimationFrame(frame); for (const el of [...known]) drop(el); };
}
