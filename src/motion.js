// ฟังก์ชันแอนิเมชันที่เรียกกับ element ไหนก็ได้
// ทุกตัวเคารพ prefers-reduced-motion: ตัดการเคลื่อนที่ออก เหลือแค่การจางหรือสี

export const ease = {
  out: 'cubic-bezier(.23,1,.32,1)',
  inOut: 'cubic-bezier(.77,0,.175,1)',
};

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** el.animate() ที่เร็วช้าตาม --feel-time ของ element นั้น (หรือของ like ถ้าตัวที่ขยับลอยอยู่นอก component) */
export const play = (el, frames, options, like = el) => {
  const a = el.animate(frames, options), time = Number(getComputedStyle(like).getPropertyValue('--feel-time')) || 1;
  if (time !== 1) a.playbackRate = 1 / time;
  return a;
};

const fade = (el, duration = 200) => play(el, { opacity: [0, 1] }, duration);

// ของที่ลอยเหนือหน้าต้องอยู่ใน dialog ที่เปิดอยู่ ไม่งั้นจะถูก dialog บัง
const layer = el => el.closest('dialog[open]') ?? document.body;

/** วงแหวนกระจายออกหนึ่งครั้ง บอกว่ารับคำสั่งแล้ว */
export function pulse(el, { color = 'var(--feel-accent)', size = 20 } = {}) {
  const still = reducedMotion();
  return play(el, [
    { boxShadow: `0 0 0 0 ${color}`, transform: still ? 'none' : 'scale(.96)' },
    { transform: still ? 'none' : 'scale(1.04)', offset: 0.35 },
    { boxShadow: `0 0 0 ${still ? 4 : size}px transparent`, transform: 'none' },
  ], { duration: 600, easing: 'ease-out' });
}

/** สั่นซ้ายขวา บอกว่าผิด ต้องมีข้อความบอกควบคู่เสมอ */
export function shake(el, { distance = 10 } = {}) {
  if (reducedMotion()) return fade(el);
  return play(el,
    { translate: [0, -1, 1, -0.65, 0.65, -0.25, 0].map(k => `${k * distance}px`) },
    { duration: 420 });
}

/** ประกายกระจายจากกลาง element ใช้ฉลองเรื่องเล็ก ๆ */
export function burst(el, { colors = ['var(--feel-accent)', '#f5a524'], count = 8, distance = 42 } = {}) {
  if (reducedMotion()) return;
  const r = el.getBoundingClientRect(), root = layer(el);
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('i'), a = i / count * Math.PI * 2;
    dot.style.cssText = `position:fixed;z-index:2147483647;pointer-events:none;width:8px;height:8px;border-radius:50%;left:${r.left + r.width / 2 - 4}px;top:${r.top + r.height / 2 - 4}px;background:${colors[i % colors.length]}`;
    root.append(dot);
    play(dot,
      { transform: ['none', `translate(${Math.cos(a) * distance}px,${Math.sin(a) * distance}px) scale(0)`] },
      { duration: 600, easing: ease.out, fill: 'forwards' }, el).finished.finally(() => dot.remove());
  }
}

/** เด้งเข้ามาเบา ๆ ใช้กับของชิ้นเล็กที่เพิ่งปรากฏหรือเพิ่งถูกเลือก */
export function pop(el, { from = 0.7, delay = 0 } = {}) {
  if (reducedMotion()) return fade(el);
  return play(el, { scale: [from, 1.08, 1], opacity: [0.4, 1, 1] }, { duration: 300, delay, easing: 'ease-out', fill: 'backwards' });
}

/** วาดเส้นของไอคอนทีละเส้นเหมือนเขียนด้วยปากกา รับ svg ที่เป็นเส้น */
export function draw(icon, { duration = 350, delay = 0 } = {}) {
  if (reducedMotion()) { fade(icon); return; }
  for (const p of icon.querySelectorAll('path')) {
    const n = p.getTotalLength();
    play(p, { strokeDasharray: [`${n} ${n}`, `${n} ${n}`], strokeDashoffset: [n, 0] }, { duration, delay, easing: ease.out, fill: 'backwards' });
  }
}

/** ให้ของเลื่อนจากที่เดิมไปที่ใหม่หลังจาก change() ย้ายมัน (เทคนิค FLIP) */
export function flip(els, change, { duration = 300 } = {}) {
  const was = [...els].map(el => [el, el.getBoundingClientRect()]);
  change();
  if (reducedMotion()) return;
  for (const [el, a] of was) {
    const b = el.getBoundingClientRect(), x = a.left - b.left, y = a.top - b.top;
    if (el.isConnected && (x || y)) play(el, { transform: [`translate(${x}px,${y}px)`, 'none'] }, { duration, easing: ease.out });
  }
}

/** เปิดเผยผ่านขอบที่เลื่อน ตัวเนื้อหาอยู่นิ่ง */
export function reveal(el, { from = 'left', duration = 800 } = {}) {
  if (reducedMotion()) return fade(el);
  const start = { left: '0 100% 0 0', right: '0 0 0 100%', top: '0 0 100% 0', bottom: '100% 0 0 0' }[from];
  return play(el, { clipPath: [`inset(${start})`, 'inset(0 0 0 0)'] }, { duration, easing: ease.inOut });
}

/** ปล่อยรายการเข้ามาทีละชิ้น รับ element แม่ หรือรายการของ element */
export function stagger(target, { gap = 50, duration = 350, distance = 16 } = {}) {
  const still = reducedMotion();
  return [...(target instanceof Element ? target.children : target)].map((el, i) => play(el,
    { opacity: [0, 1], transform: [still ? 'none' : `translateY(${distance}px)`, 'none'] },
    { duration, delay: still ? 0 : i * gap, easing: ease.out, fill: 'backwards' }));
}

/** เรียก fn ครั้งเดียวเมื่อเลื่อนมาเห็น element ใช้คู่กับ stagger หรือ reveal */
export function whenSeen(el, fn, { threshold = 0.3 } = {}) {
  const watch = new IntersectionObserver(seen => { if (seen.some(s => s.isIntersecting)) { watch.disconnect(); fn(el); } }, { threshold });
  watch.observe(el);
  return () => watch.disconnect();
}

/** ส่งสำเนาของ element ลอยเป็นเส้นโค้งไปหาเป้าหมาย คืน promise ที่จบเมื่อถึง */
export async function flyTo(el, target, { duration = 700, lift = 120 } = {}) {
  if (reducedMotion()) { await fade(target).finished; return; }
  const a = el.getBoundingClientRect(), b = target.getBoundingClientRect();
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
  const copy = el.cloneNode(true);
  copy.removeAttribute('id');
  copy.setAttribute('aria-hidden', 'true');
  copy.inert = true;
  copy.style.cssText += `;position:fixed;margin:0;z-index:2147483647;pointer-events:none;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
  layer(el).append(copy);
  const frames = Array.from({ length: 25 }, (_, i) => {
    const t = i / 24;
    return { transform: `translate(${dx * t}px,${dy * t - lift * 4 * t * (1 - t)}px) scale(${1 - t * 0.7})`, opacity: t > 0.9 ? 0.4 : 1 };
  });
  try { await play(copy, frames, { duration, easing: 'ease-in-out' }, el).finished; } finally { copy.remove(); }
}

/** ระยะที่ขยับจริงเมื่อลากเลยขอบไป over พิกเซล ยิ่งไกลยิ่งฝืด */
export const damp = (over, size = 120) => (1 - 1 / (over * 0.55 / size + 1)) * size;

/**
 * ลาก element ในช่วง min ถึง max แล้วฝืดเมื่อเลยขอบ ใช้ปุ่มลูกศรได้ด้วย
 * stretch คือระยะไกลสุดที่ยืดเลยขอบได้
 * min และ max เป็นตัวเลขหรือฟังก์ชัน (เมื่อขนาดเปลี่ยนตามหน้าจอ)
 */
export function rubberDrag(el, { axis = 'x', min = 0, max = 0, value = 0, stretch = 120, onEnd } = {}) {
  const num = v => typeof v === 'function' ? v() : v, clamp = v => Math.min(num(max), Math.max(num(min), v));
  const back = axis === 'x' ? 'ArrowLeft' : 'ArrowUp', next = axis === 'x' ? 'ArrowRight' : 'ArrowDown';
  const off = new AbortController(), on = (type, fn) => el.addEventListener(type, fn, { signal: off.signal });
  let from = null, origin = 0;

  const put = (v, animate) => {
    const lo = num(min), hi = num(max), d = v < lo ? lo - damp(lo - v, stretch) : v > hi ? hi + damp(v - hi, stretch) : v;
    el.style.transition = animate && !reducedMotion() ? 'transform calc(.5s * var(--feel-time, 1)) cubic-bezier(.3,1.4,.5,1)' : 'none';
    el.style.transform = axis === 'x' ? `translateX(${d}px)` : `translateY(${d}px)`;
  };
  const settle = v => { value = clamp(v); put(value, true); onEnd?.(value); };
  const at = e => axis === 'x' ? e.clientX : e.clientY;

  if (!el.hasAttribute('tabindex')) el.tabIndex = 0;
  el.style.touchAction = axis === 'x' ? 'pan-y' : 'pan-x';
  // เบราว์เซอร์อาจเริ่มลากรูปที่อยู่ข้างใต้ แล้วตัดการลากของเรา จึงกันไว้ทั้งหน้าระหว่างลาก
  const block = e => e.preventDefault();
  on('pointerdown', e => { if (e.button) return; el.setPointerCapture(e.pointerId); from = at(e); origin = value; document.addEventListener('dragstart', block); });
  on('pointermove', e => { if (from !== null) put(value = origin + at(e) - from); });
  const end = () => { if (from === null) return; from = null; document.removeEventListener('dragstart', block); settle(value); };
  on('pointerup', end); on('pointercancel', end);
  on('keydown', e => { if (e.key === back || e.key === next) { e.preventDefault(); settle(value + (e.key === next ? 24 : -24)); } });
  put(value = clamp(value));

  return { get value() { return value; }, set: settle, destroy: () => { off.abort(); document.removeEventListener('dragstart', block); } };
}

/**
 * ขยายรูปย่อให้กลายเป็น dialog (View Transitions) ปิดแล้วหดกลับที่เดิม
 * ปุ่มใน dialog ที่มี data-close จะปิดให้ คืนฟังก์ชันสำหรับสั่งปิดเอง
 */
export function expandFrom(thumb, dialog, { duration = 400 } = {}) {
  if (dialog.open) return () => {};
  const off = new AbortController(), name = 'feel-expand';
  const swap = async (a, b, change) => {
    if (!document.startViewTransition || reducedMotion()) return change();
    document.documentElement.style.setProperty('--feel-expand', `${duration}ms`);
    a.style.viewTransitionName = name;
    const t = document.startViewTransition(() => {
      a.style.viewTransitionName = ''; b.style.viewTransitionName = name;
      change();
    });
    await t.finished.catch(() => {});
    b.style.viewTransitionName = '';
  };
  const close = () => { off.abort(); return dialog.open ? swap(dialog, thumb, () => dialog.close()) : undefined; };
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); }, { signal: off.signal });
  dialog.addEventListener('close', () => off.abort(), { signal: off.signal });
  dialog.addEventListener('click', e => { if (e.target === dialog || e.target.closest('[data-close]')) close(); }, { signal: off.signal });
  swap(thumb, dialog, () => dialog.showModal());
  return close;
}

const poly = points => `polygon(${points.map(p => p.map(v => `${v}%`).join(' ')).join(',')})`;
// บานเกล็ด: แถบแนวตั้งที่กว้างขึ้นพร้อมกัน ต่อกันเป็นรูปเดียวผ่านขอบบน
const slats = (n, k) => poly(Array.from({ length: n }, (_, i) => { const a = i * 100 / n, b = a + 100 / n * k; return [[a, 0], [a, 100], [b, 100], [b, 0]]; }).flat());
const COVERS = {
  circle: ({ x, y }) => [`circle(0px at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 80}px at ${x}px ${y}px)`],
  wipe: () => [poly([[0, 0], [0, 0], [-40, 100], [-40, 100]]), poly([[0, 0], [140, 0], [100, 100], [-40, 100]])],
  curtain: () => ['inset(0 0 100% 0)', 'inset(0 0 0 0)'],
  doors: () => ['inset(0 50% 0 50%)', 'inset(0 0 0 0)'],
  blinds: () => [slats(8, 0), slats(8, 1.01)],
};
let turning;

/**
 * เปลี่ยนธีมทั้งหน้าใน change() โดยให้ธีมใหม่ค่อย ๆ เปิดทับของเดิม (View Transitions)
 * effect: circle | wipe | curtain | doors | blinds | fade ส่วน from คือปุ่มที่วงกลมเริ่ม
 */
export async function switchTheme(change, { effect = 'circle', from, duration = 650 } = {}) {
  if (!document.startViewTransition) return change();
  const root = document.documentElement, r = from?.getBoundingClientRect();
  const at = r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: innerHeight / 2 };
  root.classList.add('feel-turning');
  const t = turning = document.startViewTransition(change);
  let turn;
  try {
    await t.ready;
    const cover = !reducedMotion() && COVERS[effect]?.(at), pseudoElement = '::view-transition-new(root)';
    turn = root.animate(cover ? { clipPath: cover } : { opacity: [0, 1] }, { duration: cover ? duration : 250, easing: cover ? 'cubic-bezier(.5,0,.2,1)' : 'ease', fill: 'both', pseudoElement });
  } catch { /* หน้าถูกซ่อน หรือกดซ้ำก่อนจบ: ธีมเปลี่ยนแล้ว แค่ไม่มีแอนิเมชัน */ }
  await t.finished.catch(() => {});
  turn?.cancel(); // ไม่งั้นรูปทรงจะค้างไปถึงการสลับครั้งหน้า
  if (turning === t) root.classList.remove('feel-turning');
}
