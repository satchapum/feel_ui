import { make } from './base.js';
import { ease, flip, reducedMotion } from './motion.js';

const MAX = 3;
const open = new WeakMap(); // กล่องรวม → รายการ toast ที่ยังเปิดอยู่

/**
 * แจ้งเตือนสั้น ๆ พร้อมปุ่มย้อนกลับ หยุดนับเวลาเมื่อชี้หรือโฟกัสอยู่
 * toast('ลบแล้ว', { action: 'เลิกทำ', onAction: restore, onClose: why => why !== 'action' && reallyDelete() })
 * onClose ได้เหตุผล: 'action' | 'timeout' | 'replaced' | 'closed'
 */
export function toast(message, { action, onAction, onClose, duration = 5000, root = document.body } = {}) {
  let region = root.querySelector(':scope > .feel-toasts');
  const fresh = !region;
  if (fresh) root.append(region = make('div', 'feel-toasts', { role: 'status' }));
  if (!open.has(region)) open.set(region, []);
  const list = open.get(region);

  const el = make('div', 'feel-toast'), text = make('span', '');
  // โปรแกรมอ่านจอจะอ่านเฉพาะข้อความที่เข้ามาหลังกล่องรวมมีอยู่แล้ว
  if (fresh) setTimeout(() => { text.textContent = message; }, 30); else text.textContent = message;
  el.append(text);
  if (action) {
    const b = make('button', 'feel-toast__action', { type: 'button' });
    b.textContent = action;
    b.onclick = () => { onAction?.(); close('action'); };
    el.append(b);
  }

  let timer, left = duration, since, closed = false;
  const pause = () => { if (!timer) return; clearTimeout(timer); timer = 0; left -= performance.now() - since; };
  const resume = () => {
    if (timer || closed || el.matches(':hover, :focus-within')) return;
    since = performance.now();
    timer = setTimeout(() => close('timeout'), Math.max(left, 500));
  };
  const close = (reason = 'closed') => {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    list.splice(list.indexOf(handle), 1);
    el.inert = true;
    const out = el.animate(
      { opacity: [1, 0], transform: ['none', reducedMotion() ? 'none' : 'translateY(8px)'] },
      { duration: 150, easing: 'ease-out', fill: 'forwards' });
    out.finished.catch(() => {}).then(() => flip(list.map(h => h.el), () => el.remove()));
    onClose?.(reason);
  };
  const handle = { el, close: () => close('closed'), replace: () => close('replaced') };

  el.addEventListener('pointerenter', pause);
  el.addEventListener('pointerleave', resume);
  el.addEventListener('focusin', pause);
  el.addEventListener('focusout', () => setTimeout(resume));

  if (list.length >= MAX) list[0].replace();
  flip(list.map(h => h.el), () => region.append(el)); // อันเก่าเลื่อนขึ้นหลบอันใหม่
  list.push(handle);
  el.animate(
    { opacity: [0, 1], transform: [reducedMotion() ? 'none' : 'translateY(16px)', 'none'] },
    { duration: 300, easing: ease.out });
  resume();
  return { el, close: handle.close };
}
