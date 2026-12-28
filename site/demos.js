// เดโมหนึ่งตัวต่อหนึ่งหลักการ: DEMOS[id](s, on, later)
// s = กล่องเวที, on = ใช้หลักการหรือไม่, later(fn, ms) = ตั้งเวลาที่ถูกยกเลิกเมื่อสลับโหมด
// ถ้าคืนค่าเป็นฟังก์ชัน จะมีปุ่ม "เล่น" ให้เรียกฟังก์ชันนั้น
import { burst, pulse, reveal, rubberDrag, stagger, toast } from '../src/index.js';
import { t } from './i18n.js';

const P = {
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  cart: '<path d="M3 4h2.5l2.2 11h10.6L20.5 8H6.5"/><circle cx="9" cy="19" r="1.3"/><circle cx="17" cy="19" r="1.3"/>',
  find: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.6-4.6"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>',
  send: '<path d="M4 12l16-8-5 16-4-6z"/>', dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', bin: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
};
export const ic = (n, a = '') => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" ${a}>${P[n]}</svg>`;
const OUT = 'cubic-bezier(.23,1,.32,1)', INOUT = 'cubic-bezier(.77,0,.175,1)';
export const sk = w => `<span class="sk" style="width:${w}"></span>`;
const wait = w => `<span class="feel-skeleton" style="width:${w}"></span>`;
export const note = v => `<div class="note" role="status">${v}</div>`;
export const hill = '<img src="site/img/dusk.jpg" alt="" style="width:100%;height:100%;display:block;object-fit:cover">';
let uid = 0;

export const DEMOS = {
  squash(s, on) {
    s.innerHTML = [[150, 1, 1], [95, .94, 1.08], [30, .88, 1.14]].map(([y, a, b]) => `<i style="position:absolute;bottom:${37 + y}px;width:52px;height:52px;border-radius:50%;border:1.5px solid var(--ink);opacity:.45;transform:scale(${on ? a : 1},${on ? b : 1})"></i>`).join('') + '<div class="floor"></div><div class="ball" style="position:absolute;bottom:37px;transform-origin:50% 100%"></div>';
    const b = s.querySelector('.ball'), k = (y, x, z, o, e) => ({ transform: `translateY(${y}px) scale(${on ? x : 1},${on ? z : 1})`, offset: o, easing: e });
    return () => b.animate([k(-150, 1, 1, 0, 'ease-in'), k(-4, .86, 1.16, .26), k(0, 1.32, .68, .32, 'ease-out'), k(-85, 1, 1, .52, 'ease-in'), k(-2, .92, 1.1, .7), k(0, 1.18, .82, .75, 'ease-out'), k(-26, 1, 1, .86, 'ease-in'), k(0, 1.06, .94, .96), k(0, 1, 1, 1)], 1500);
  },
  anticipation(s, on) {
    s.innerHTML = `<div class="ball" style="position:absolute;left:18%;display:grid;place-items:center;color:#fff;width:64px;height:64px">${ic('send')}</div>`;
    const b = s.firstChild;
    return () => { const w = s.clientWidth; b.animate(on ? [{ transform: 'none', easing: 'ease-in-out' }, { transform: 'translateX(-26px) scale(.92,1.06)', offset: .32, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: `translateX(${w}px) scale(1.15,.9)`, offset: .62 }, { transform: `translateX(${w}px)`, opacity: 0, offset: .63 }, { transform: 'scale(.9)', opacity: 0, offset: .82 }, { transform: 'none', opacity: 1 }] : [{ transform: 'none' }, { transform: `translateX(${w}px)`, offset: .3 }, { transform: `translateX(${w}px)`, opacity: 0, offset: .31 }, { transform: 'none', opacity: 0, offset: .82 }, { transform: 'none', opacity: 1 }], 1400); };
  },
  staging(s, on) {
    s.innerHTML = `<div class="bk" style="position:absolute;inset:14px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;transition:.25s">${Array.from({ length: 9 }, (_, i) => `<div class="pn" style="padding:10px;box-shadow:none;">${sk('70%')}</div>`).join('')}</div>
      <div class="dl pn col" style="position:relative;width:210px;transition:.25s ${OUT};text-align:center"><b>${t('Delete this album?', 'ลบอัลบั้มนี้ไหม')}</b><div class="rw" style="justify-content:center"><button class="feel-btn feel-btn--quiet x">${t('Keep', 'เก็บไว้')}</button><button class="feel-btn feel-btn--danger x">${t('Delete', 'ลบ')}</button></div></div>`;
    const bk = s.querySelector('.bk'), d = s.querySelector('.dl'); let open;
    const set = v => { open = v; d.style.cssText += v ? ';opacity:1;transform:none;visibility:visible' : ';opacity:0;transform:scale(.95);visibility:hidden'; bk.style.filter = v && on ? 'brightness(.45) blur(2px) saturate(.6)' : 'none'; if (!on) d.style.boxShadow = 'none'; };
    set(true); s.querySelectorAll('.x').forEach(b => b.onclick = () => set(false));
    return () => set(!open);
  },
  pose(s, on, later) {
    if (on) {
      s.innerHTML = `<feel-submit done-label="${t('Sent', 'ส่งแล้ว')}"><button class="feel-btn">${t('Place order', 'ส่งคำสั่งซื้อ')}</button></feel-submit>`;
      const el = s.firstChild, go = () => el.run(() => new Promise(ok => later(ok, 1300)));
      el.onclick = go; return go;
    }
    s.innerHTML = `<button class="feel-btn" style="min-height:48px;border-radius:99px">${t('Place order', 'ส่งคำสั่งซื้อ')}</button>`;
    const b = s.firstChild; let busy;
    const go = () => { if (busy) return; busy = 1; later(() => { b.textContent = t('Sent', 'ส่งแล้ว'); b.style.background = '#1c7a4c'; b.style.color = '#fff'; }, 1300); later(() => { busy = 0; b.textContent = t('Place order', 'ส่งคำสั่งซื้อ'); b.style.cssText = 'min-height:48px;border-radius:99px'; }, 2900); };
    b.onclick = go; return go;
  },
  follow(s, on) {
    s.innerHTML = `<div class="c" style="position:relative;width:170px"><div class="pn" style="height:96px;padding:0;overflow:hidden">${hill}</div><div class="t" style="position:absolute;left:118px;top:88px;transform-origin:50% 0"><i style="display:block;width:2px;height:24px;background:var(--ink);margin:auto"></i><b style="background:var(--pick);color:#fff;padding:4px 10px;border-radius:8px;white-space:nowrap">฿290</b></div></div>`;
    return () => { s.querySelector('.c').animate({ opacity: [0, 1, 1], transform: ['translateX(-160px)', 'none'] }, { duration: 500, easing: OUT });
      if (on) s.querySelector('.t').animate({ transform: [40, 34, -24, 15, -8, 3, 0].map(d => `rotate(${d}deg)`) }, { duration: 1300, easing: 'ease-out' }); };
  },
  slow(s, on) {
    const N = 11, f = t => on ? (t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2) : t, at = t => `calc(24px + (100% - 100px)*${f(t).toFixed(4)})`;
    s.innerHTML = Array.from({ length: N }, (_, i) => `<i style="position:absolute;top:160px;left:calc(${at(i / (N - 1))} + 20px);width:12px;height:12px;border-radius:50%;background:var(--ink);opacity:.55"></i>`).join('') + '<div class="ball" style="position:absolute;left:24px;top:84px"></div>' + note(on ? t('Dots bunch up at both ends', 'จุดชิดกันที่ต้นและปลายทาง') : t('Dots are evenly spaced', 'จุดห่างเท่ากันตลอด'));
    const b = s.querySelector('.ball');
    return () => b.animate(Array.from({ length: 31 }, (_, i) => ({ left: at(i / 30) })), { duration: 1100, fill: 'forwards' });
  },
  arcs(s, on) {
    s.innerHTML = `<div class="pn" style="position:absolute;right:22px;top:22px;padding:14px">${ic('cart')}</div><svg style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><path fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round" opacity=".6"/></svg><div class="ball" style="position:absolute;left:28px;bottom:30px"></div>`;
    const b = s.querySelector('.ball'), p = s.querySelector('path[stroke-dasharray]'), pt = (t, w) => { const X = w - 102, Y = -160; return on ? [2 * t * (1 - t) * X * .15 + t * t * X, 2 * t * (1 - t) * -235 + t * t * Y] : [X * t, Y * t]; };
    const draw = () => p.setAttribute('d', 'M' + Array.from({ length: 21 }, (_, i) => { const q = pt(i / 20, s.clientWidth); return `${54 + q[0]} ${s.clientHeight - 56 + q[1]}`; }).join('L'));
    draw(); new ResizeObserver(draw).observe(s);
    return () => b.animate(Array.from({ length: 25 }, (_, i) => { const t = i / 24, q = pt(t, s.clientWidth); return { transform: `translate(${q[0]}px,${q[1]}px) scale(${1 - t * .6})` }; }), { duration: 750, easing: 'ease-in-out' });
  },
  secondary(s, on) {
    s.innerHTML = `<button class="pn rw" style="border:0;font-size:20px;font-weight:600;padding:16px 24px" aria-pressed="false"><span style="position:relative">${ic('heart', 'style="width:36px;height:36px"')}</span><span class="n">128</span></button>`;
    const b = s.firstChild, h = b.querySelector('svg'); let v = false;
    const go = () => { v = !v; b.setAttribute('aria-pressed', v); h.style.cssText += v ? ';fill:#e5484d;color:#e5484d' : ';fill:none;color:inherit'; b.querySelector('.n').textContent = 128 + v;
      if (!v || !on) return; h.animate({ scale: [1, .7, 1.3, 1] }, 420);
      burst(h); };
    b.onclick = go; return () => { if (v) go(); go(); };
  },
  timing(s, on) {
    const ms = on ? 180 : 800;
    s.innerHTML = `<div class="col" style="width:190px;height:216px"><button class="feel-btn feel-btn--quiet">${t('Sort by', 'เรียงตาม')}</button><div class="m pn" style="transform-origin:top;padding:6px;transition:${ms}ms ${on ? OUT : 'ease-in-out'}">${[t('Newest', 'ใหม่ล่าสุด'), t('Lowest price', 'ราคาต่ำสุด'), t('Best selling', 'ขายดี')].map(v => `<div style="padding:8px 10px">${v}</div>`).join('')}</div></div><div class="note" style="text-align:right">${ms} ms</div>`;
    const m = s.querySelector('.m'); let o = true; const go = () => { o = !o; m.style.opacity = +o; m.style.transform = o ? 'none' : 'translateY(-10px) scale(.95)'; };
    s.querySelector('button').onclick = go; return go;
  },
  exaggerate(s, on) {
    if (on) {
      s.innerHTML = `<div class="pn col" style="width:min(100%,260px)"><feel-field><label>${t('PIN code', 'รหัส PIN')}<input class="feel-input" value="1234" inputmode="numeric" autocomplete="off"></label></feel-field><button class="feel-btn">${t('Unlock', 'ปลดล็อก')}</button></div>`;
      const go = () => s.querySelector('feel-field').setError(t('Wrong PIN, try again', 'รหัสไม่ถูกต้อง ลองอีกครั้ง'));
      s.querySelector('button').onclick = go; return go;
    }
    const id = 'd' + ++uid;
    s.innerHTML = `<div class="pn col" style="width:min(100%,260px)"><label for="${id}">${t('PIN code', 'รหัส PIN')}</label><input id="${id}" class="f" value="1234" inputmode="numeric" autocomplete="off"><span style="min-height:21px"></span><button class="feel-btn">${t('Unlock', 'ปลดล็อก')}</button></div>`;
    const f = s.querySelector('input');
    const go = () => { f.style.borderColor = '#8d8d88'; };
    f.oninput = () => { f.style.borderColor = ''; }; s.querySelector('button').onclick = go; return go;
  },
  solid(s, on) {
    if (on) {
      s.innerHTML = `<feel-tilt max="17"><div class="member">${t('Member card', 'บัตรสมาชิก')}</div></feel-tilt>`;
      s.firstChild.tilt(-.35, -.3); return;
    }
    s.innerHTML = `<div class="member">${t('Member card', 'บัตรสมาชิก')}</div>`;
    const c = s.firstChild;
    s.onpointermove = e => { const r = s.getBoundingClientRect(); c.style.transform = `translate(${((e.clientX - r.left) / r.width - .5) * 14}px,${((e.clientY - r.top) / r.height - .5) * 14}px)`; };
  },
  appeal(s, on) {
    s.innerHTML = on ? `<div class="pn" style="width:220px;padding:0;overflow:hidden"><div style="height:92px">${hill}</div><div class="col" style="padding:14px;gap:8px"><div><b style="font-size:18px">${t('Chiang Rai trip', 'ทริปเชียงราย')}</b><br><span style="color:var(--soft);font-size:15px">${t('3 days, 2 nights', '3 วัน 2 คืน')}</span></div><button class="feel-btn">${t('Book ฿4,900', 'จอง ฿4,900')}</button></div></div>`
      : `<div style="width:220px;background:#eee;color:#000;border:2px solid #777;padding:3px;font:15px/1.3 serif"><div style="height:70px">${hill}</div><u><b>${t('Chiang Rai trip', 'ทริปเชียงราย')}</b></u> ${t('3 days, 2 nights', '3 วัน 2 คืน')}<br><i style="color:#00c">${t('Price ฿4,900', 'ราคา ฿4,900')}</i><br><button style="background:#cfc;border:2px outset;font:15px serif;color:#000;margin-top:14px;min-height:44px">${t('Book', 'จอง')}</button></div>`;
  },
  pulse(s, on, later) {
    s.innerHTML = `<button class="feel-btn" style="min-width:150px;min-height:52px">${t('Save', 'บันทึก')}</button>`; const b = s.firstChild;
    const go = () => { if (!on) return; b.textContent = t('Saved', 'บันทึกแล้ว'); pulse(b); later(() => b.textContent = t('Save', 'บันทึก'), 1600); };
    b.onclick = go; if (!on) s.insertAdjacentHTML('beforeend', note(t('Nothing says whether it saved', 'กดแล้วไม่มีอะไรบอกว่าบันทึกหรือยัง'))); return go;
  },
  expand(s, on) {
    s.innerHTML = `<div class="g" style="position:absolute;inset:20px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;align-content:center">${[0, 1, 2].map(i => `<div style="height:90px;border-radius:12px;overflow:hidden;filter:hue-rotate(${i * 80 - 80}deg)">${hill}</div>`).join('')}</div><button class="d" aria-label="${t('Open or close photo', 'เปิดหรือปิดรูป')}" style="position:absolute;padding:0;border:0;overflow:hidden;background:none"><div style="height:100%">${hill}</div></button>`;
    const d = s.querySelector('.d'), slot = s.querySelectorAll('.g>div')[1]; let o = false;
    const set = (v, first) => { o = v; const r = s.getBoundingClientRect(), q = slot.getBoundingClientRect(), t = v ? [14, 14, r.width - 28, r.height - 28, 18] : [q.left - r.left, q.top - r.top, q.width, q.height, 12];
      d.style.transition = on && !first ? `.42s ${OUT}` : 'none'; ['left', 'top', 'width', 'height', 'borderRadius'].forEach((k, i) => d.style[k] = t[i] + 'px');
      if (!on && !first) d.animate({ opacity: [0, 1] }, 80); };
    set(false, 1); new ResizeObserver(() => set(o, 1)).observe(s); const go = () => set(!o); d.onclick = go; return go;
  },
  crossfade(s, on, later) {
    if (on) {
      s.innerHTML = `<button class="pn" aria-label="${t('Copy', 'คัดลอก')}" style="border:0;width:104px;height:104px;border-radius:26px"><feel-swap>${ic('copy', 'style="width:52px;height:52px"') + ic('check', 'style="width:52px;height:52px"')}</feel-swap></button>`;
      const swap = s.querySelector('feel-swap'); let n = 0;
      const go = () => { const k = ++n; swap.on = true; later(() => { if (k === n) swap.on = false; }, 1300); };
      s.firstChild.onclick = go; return go;
    }
    s.innerHTML = `<button class="pn" aria-label="${t('Copy', 'คัดลอก')}" style="border:0;width:104px;height:104px;position:relative;border-radius:26px">${['copy', 'check'].map(n => ic(n, `style="position:absolute;inset:26px;width:52px;height:52px"`)).join('')}</button>`;
    const [a, c] = s.querySelectorAll('svg'), set = v => [[a, !v], [c, v]].forEach(([e, y]) => { e.style.opacity = +y; });
    set(false); let n = 0; const go = () => { const k = ++n; set(true); later(() => k === n && set(false), 1300); }; s.firstChild.onclick = go; return go;
  },
  rubber(s, on, later) {
    s.innerHTML = `<div style="position:absolute;inset:80px 60px;border:2px dashed var(--ink);border-radius:18px;opacity:.6"></div><div class="h ball" style="position:absolute;left:66px;top:86px;width:92px;height:92px;border-radius:14px;touch-action:none;cursor:grab;display:grid;place-items:center;color:#fff;font-weight:600;background:var(--pick)">${t('Drag', 'ลาก')}</div>${note(t('Drag past the dashes', 'ลากให้เลยเส้นประ'))}`;
    const h = s.querySelector('.h'), max = () => s.clientWidth - 224;
    if (on) { const drag = rubberDrag(h, { max }); return () => { h.style.transition = 'transform .45s ease-out'; h.style.transform = `translateX(${max() + 58}px)`; later(() => drag.set(max()), 520); }; }
    let x = 0, x0, st = null; const put = v => { x = Math.min(max(), Math.max(0, v)); h.style.transform = `translateX(${x}px)`; };
    h.onpointerdown = e => { h.setPointerCapture(e.pointerId); st = e.clientX; x0 = x; }; h.onpointermove = e => { if (st !== null) put(x0 + e.clientX - st); };
    h.onpointerup = h.onpointercancel = () => { st = null; };
    return () => { put(0); h.animate({ transform: ['none', `translateX(${max()}px)`] }, 250); put(max()); };
  },
  mask(s, on) {
    s.innerHTML = `<div class="m" style="width:min(100%,280px);height:180px;border-radius:14px;overflow:hidden;position:relative">${hill}<b style="position:absolute;left:16px;bottom:10px;color:#fff;font-size:24px">${t('Dusk at the lake', 'เช้าบนดอย')}</b></div>`;
    return () => on ? reveal(s.firstChild) : s.firstChild.animate({ opacity: [0, 0, 1, 1] }, { duration: 500, easing: 'steps(3)' });
  },
  stagger(s, on) {
    s.innerHTML = `<div class="col" style="width:min(100%,260px);gap:8px">${[t('Khao soi', 'ข้าวซอยไก่'), t('Pad thai', 'ผัดไทยกุ้งสด'), t('Sour curry', 'แกงส้มชะอม'), t('Papaya salad', 'ส้มตำไทย')].map(v => `<div class="pn" style="padding:10px 14px">${v}</div>`).join('')}</div>`;
    return () => stagger(s.firstChild, { gap: on ? 70 : 0 });
  },
  origin(s, on, later) {
    if (on) {
      s.innerHTML = `<feel-menu align="end" style="position:absolute;right:20px;top:20px"><button class="feel-btn feel-btn--quiet" aria-label="${t('Options', 'ตัวเลือก')}" style="padding:0 10px">${ic('dots')}</button><div data-menu>${[['pen', t('Edit', 'แก้ไข')], ['copy', t('Duplicate', 'ทำสำเนา')], ['bin', t('Delete', 'ลบ')]].map(([i, v]) => `<button>${ic(i)}${v}</button>`).join('')}</div></feel-menu>`;
      const menu = s.firstChild;
      return () => { menu.hide({ instant: true }); later(() => menu.show(), 60); };
    }
    s.innerHTML = `<button class="feel-btn feel-btn--quiet" aria-label="${t('Options', 'ตัวเลือก')}" style="position:absolute;right:20px;top:20px;padding:0 10px">${ic('dots')}</button><div class="m pn" style="position:absolute;right:20px;top:72px;width:170px;padding:6px;transform-origin:0 100%;transition:.28s ${OUT}">${[['pen', t('Edit', 'แก้ไข')], ['copy', t('Duplicate', 'ทำสำเนา')], ['bin', t('Delete', 'ลบ')]].map(([i, v]) => `<div class="rw" style="padding:10px">${ic(i)}${v}</div>`).join('')}</div>`;
    const m = s.querySelector('.m'); let o = true; const set = v => { o = v; m.style.opacity = +v; m.style.transform = v ? 'none' : 'scale(0)'; };
    s.querySelector('button').onclick = () => set(!o);
    return () => { m.style.transition = 'none'; set(false); m.offsetWidth; m.style.transition = `.28s ${OUT}`; set(true); };
  },
  hold(s, on, later) {
    s.innerHTML = (on ? `<feel-hold><button class="feel-btn feel-btn--quiet" style="min-width:190px;min-height:56px">${t('Hold to delete', 'กดค้างเพื่อลบ')}</button></feel-hold>` : `<button class="feel-btn feel-btn--danger" style="min-width:190px;min-height:56px">${t('Delete forever', 'ลบถาวร')}</button>`) + note('');
    const n = s.querySelector('.note'), done = () => { n.textContent = on ? t('Deleted, on purpose', 'ลบแล้ว (ตั้งใจกดจริง ๆ)') : t('Deleted, even by accident', 'ลบไปแล้ว แม้จะเผลอกด'); later(() => n.textContent = '', 1800); };
    s.firstChild.addEventListener(on ? 'feel-confirm' : 'click', done);
  },
  reduced(s, on) {
    s.innerHTML = `<div class="pn col" style="width:210px"><b>${t('New message', 'ข้อความใหม่')}</b>${sk('100%') + sk('70%')}</div>${note(on ? t('Fades in, no travel', 'จางเข้ามา ไม่มีการเลื่อน') : t('Spins and zooms', 'หมุนและซูมเต็มจอ'))}`;
    return () => s.firstChild.animate(on ? { opacity: [0, 1] } : { opacity: [0, 1, 1], transform: ['translateY(-220px) rotate(-60deg) scale(2)', 'translateY(20px) rotate(8deg) scale(1.1)', 'none'] }, { duration: on ? 220 : 900, easing: 'ease-out' });
  },
  fitts(s, on) {
    const z = on ? 84 : 24; let n = 0, t0, spots;
    s.innerHTML = `<button class="ball" aria-label="${t('Target', 'เป้า')}" style="position:absolute;border:0;padding:0;width:${z}px;height:${z}px;background:var(--pick)"></button>${note(t('Tap the target to start', 'กดเป้าเพื่อเริ่มจับเวลา'))}`;
    const b = s.firstChild, m = s.querySelector('.note');
    const put = () => { const W = s.clientWidth - z - 20, H = s.clientHeight - z - 50; spots = on ? [[.5, .5], [.4, .4], [.6, .5], [.45, .6], [.55, .35], [.5, .5]] : [[.5, .5], [0, 0], [1, 1], [0, .95], [1, 0], [.05, .5]]; const [x, y] = spots[n]; b.style.left = 10 + x * W + 'px'; b.style.top = 10 + y * H + 'px'; };
    put(); b.onclick = () => { if (!n) t0 = performance.now(); n++; if (n > 5) { m.textContent = t(`${Math.round((performance.now() - t0) / 5)} ms per tap. Tap to retry`, `เฉลี่ย ${Math.round((performance.now() - t0) / 5)} ms ต่อครั้ง กดเพื่อลองใหม่`); n = 0; } else m.textContent = t(`${6 - n} to go`, `เหลือ ${6 - n} ครั้ง`); put(); };
  },
  hit(s, on) {
    s.innerHTML = `<div class="pn rw" style="gap:${on ? 4 : 28}px;padding:16px">${['pen', 'copy', 'bin', 'x'].map(i => `<button aria-label="${{ pen: t('Edit', 'แก้ไข'), copy: t('Copy', 'คัดลอก'), bin: t('Delete', 'ลบ'), x: t('Close', 'ปิด') }[i]}" style="border:0;padding:0;background:none;display:grid;place-items:center;width:${on ? 44 : 20}px;height:${on ? 44 : 20}px;outline:2px dashed var(--ink);outline-offset:-1px;border-radius:${on ? 10 : 4}px">${ic(i, 'style="width:20px;height:20px"')}</button>`).join('')}</div>${note(t('Dashes show what you can press: ', 'เส้นประคือพื้นที่ที่กดติด ') + (on ? '44×44' : '20×20'))}`;
    let a = 0, c = 0; s.onclick = e => { e.target.closest('button') ? a++ : c++; s.querySelector('.note').textContent = t(`${a} hit, ${c} missed`, `กดติด ${a} ครั้ง พลาด ${c} ครั้ง`); };
  },
  hick(s, on) {
    const all = [t('Black', 'กาแฟดำ'), t('Latte', 'ลาเต้'), t('Mocha', 'มอคค่า'), t('Cocoa', 'โกโก้'), t('Thai tea', 'ชาไทย'), t('Green tea', 'ชาเขียว'), t('Lemon tea', 'ชามะนาว'), t('Milk', 'นมสด'), t('Pink milk', 'นมชมพู'), t('Soda', 'โซดา'), t('Orange', 'น้ำส้ม'), t('Long black', 'อเมริกาโน่'), t('Flat white', 'คาปูชิโน่'), t('Water', 'น้ำเปล่า'), t('Black tea', 'ชาดำ'), t('Herbal', 'เก๊กฮวย')], few = [t('Thai tea', 'ชาไทย'), t('Cocoa', 'โกโก้'), t('Green tea', 'ชาเขียว'), t('Latte', 'ลาเต้')];
    const start = r => { s.innerHTML = `<div class="col" style="align-items:center;text-align:center"><b>${r || t('Find “Green tea” as fast as you can', 'หา “ชาเขียว” ให้เจอเร็วที่สุด')}</b><button class="feel-btn">${r ? t('Try again', 'ลองอีกครั้ง') : t('Start', 'เริ่ม')}</button></div>`; s.querySelector('button').onclick = go; };
    const go = () => { const l = (on ? few : all).map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]), t0 = performance.now();
      s.innerHTML = `<div style="display:grid;grid-template-columns:repeat(${on ? 2 : 4},1fr);gap:6px;width:100%">${l.map(v => `<button class="feel-btn feel-btn--quiet" style="padding:0 2px;font-size:${on ? 17 : 14}px;min-height:${on ? 72 : 48}px">${v}</button>`).join('')}</div>`;
      s.onclick = e => { if (e.target.textContent === t('Green tea', 'ชาเขียว')) { s.onclick = null; const sec = ((performance.now() - t0) / 1e3).toFixed(2); start(t(`${sec} seconds`, `ใช้เวลา ${sec} วินาที`)); } }; };
    start();
  },
  miller(s, on, later) {
    const id = 'd' + ++uid, show = r => { s.innerHTML = `<div class="col" style="align-items:center;text-align:center"><b>${r || t('Memorise 10 digits in 4 seconds', 'จำตัวเลข 10 หลักใน 4 วินาที')}</b><button class="feel-btn">${r ? t('Try again', 'ลองอีกครั้ง') : t('Start', 'เริ่ม')}</button></div>`; s.querySelector('button').onclick = go; };
    const go = () => { const n = Array.from({ length: 10 }, () => Math.random() * 10 | 0).join('');
      s.innerHTML = `<b style="font-size:34px;font-variant-numeric:tabular-nums;white-space:nowrap">${on ? n.replace(/(\d{3})(\d{3})/, '$1 $2 ') : n}</b>`;
      later(() => { s.innerHTML = `<form class="col" style="width:min(100%,240px)"><label for="${id}">${t('Type what you remember', 'พิมพ์เลขที่จำได้')}</label><input class="f" id="${id}" inputmode="numeric" autocomplete="off"><button class="feel-btn">${t('Check', 'ตรวจ')}</button></form>`; s.querySelector('input').focus({ preventScroll: true });
        s.querySelector('form').onsubmit = e => { e.preventDefault(); const v = s.querySelector('input').value.replace(/\D/g, ''); const hit = [...n].filter((c, i) => c === v[i]).length; show(t(`${hit} of 10 digits right`, `ถูก ${hit} จาก 10 หลัก`)); }; }, 4000); };
    show();
  },
  doherty(s, on, later) {
    const row = (a, b) => `<div class="rw"><span style="width:40px;height:40px;border-radius:50%;flex:none;background:${a ? 'var(--hot)' : 'color-mix(in srgb,var(--ink) 16%,transparent)'}"></span><div style="flex:1">${a ? `<b>${a}</b><br><span style="font-size:14px">${b}</span>` : wait('60%') + '<br>' + wait('85%')}</div></div>`;
    s.innerHTML = `<div class="pn col" style="width:min(100%,260px);height:180px;justify-content:center"></div>${note('')}`; const c = s.firstChild, n = s.querySelector('.note'); let busy;
    const full = () => c.innerHTML = row(t('Pla', 'ปลา'), t('Sent you a photo', 'ส่งรูปให้คุณ')) + row(t('Ton', 'ต้น'), t('See you at three', 'เจอกันบ่ายสาม')) ; full();
    return () => { if (busy) return; busy = 1; if (on) { c.innerHTML = row() + row(); n.textContent = t('Answers at once, fills in later', 'ตอบรับทันที แล้วค่อยเติมข้อมูล'); } else { c.innerHTML = ''; n.textContent = t('Blank. Frozen or loading?', 'จอว่าง ไม่รู้ว่าค้างหรือกำลังโหลด'); } later(() => { full(); n.textContent = ''; busy = 0; }, 1800); };
  },
  postel(s, on) {
    const id = 'd' + ++uid; s.innerHTML = `<form class="pn col" style="width:min(100%,270px)"><label for="${id}">${t('Phone number', 'เบอร์โทร')}</label><input id="${id}" class="f" value="+66 81-555 0142" autocomplete="off"><button class="feel-btn">${t('Check number', 'ตรวจเบอร์')}</button><span role="status" style="font-size:14px;min-height:42px"></span></form>`;
    s.firstChild.onsubmit = e => { e.preventDefault(); const f = s.querySelector('input'), o = s.querySelector('span'), v = on ? f.value.replace(/[^\d+]/g, '').replace(/^\+66/, '0') : f.value, ok = /^0\d{9}$/.test(v);
      o.style.color = ok ? '' : 'var(--hotText)'; o.textContent = ok ? t('Got it. Saved as ', 'รับแล้ว บันทึกเป็น ') + v.replace(/(\d{3})(\d{3})/, '$1 $2 ') : on ? t('A number needs 10 digits', 'เบอร์ต้องมี 10 หลัก ตรวจอีกครั้ง') : t('Invalid format! 10 digits only, no spaces', 'ผิดรูปแบบ! ต้องเป็นตัวเลข 10 หลักติดกันเท่านั้น'); };
  },
  jakob(s, on) {
    const bt = (n, l, k) => `<button data-k="${k || ''}" aria-label="${l}" style="border:0;background:none;padding:0;width:44px;height:44px;display:grid;place-items:center">${ic(n)}</button>`, body = `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;padding:10px">${[1, 2, 3].map(() => `<div>${`<div style="height:62px;border-radius:8px;overflow:hidden;margin-bottom:8px">${hill}</div>` + sk('80%')}</div>`).join('')}</div>`;
    const bar = (l) => `<div class="rw" style="justify-content:space-between;padding:4px 10px;gap:2px">${l}</div>`, logo = `<b>${t('Doi Store', 'ร้านดอย')}</b>`;
    s.innerHTML = `<div class="pn" style="width:100%;padding:0;overflow:hidden;margin-bottom:24px">${on ? bar(logo + `<span class="rw" style="gap:0">${bt('find', t('Search', 'ค้นหา')) + bt('user', t('Account', 'บัญชี')) + bt('cart', t('Cart', 'ตะกร้า'), 'c')}</span>`) + body : bar(bt('user', t('Account', 'บัญชี')) + bt('heart', t('Favourites', 'รายการโปรด'))) + body + bar(bt('dots', t('Cart', 'ตะกร้า'), 'c') + logo + bt('find', t('Search', 'ค้นหา')))}</div>${note(t('Where is the cart?', 'ตะกร้าสินค้าอยู่ไหน'))}`;
    s.onclick = e => { const b = e.target.closest('button'); if (b) s.querySelector('.note').textContent = b.dataset.k ? (on ? t('Found it, top right like other shops', 'เจอแล้ว อยู่มุมขวาบนเหมือนร้านอื่น') : t('Found it, hidden behind three dots', 'เจอแล้ว ซ่อนอยู่หลังจุดสามจุด')) : t(`That’s ${b.ariaLabel}, try again`, `ปุ่มนี้คือ${b.ariaLabel} ลองอีกที`); };
  },
  frequency(s, on, later) {
    s.innerHTML = `<div class="p pn" style="width:min(100%,270px);padding:0;margin-bottom:20px"><div class="rw" style="padding:12px 14px;border-bottom:1px solid var(--line)">${ic('find')}${t('Type a command', 'พิมพ์คำสั่ง')}</div>${[t('Open file', 'เปิดไฟล์'), t('Switch tab', 'สลับแท็บ'), t('Settings', 'ตั้งค่า')].map(v => `<div style="padding:8px 14px">${v}</div>`).join('')}</div>${note(on ? t('Shows at once', 'แสดงทันที') : t('Animates for 0.9 seconds each time', 'แอนิเมชันเปิดปิดครั้งละ 0.9 วินาที'))}`;
    const p = s.firstChild, n = s.querySelector('.note'), d = on ? 0 : 450; let busy;
    return () => { if (busy) return; busy = 1; const t0 = performance.now(); let i = 0; const step = () => { if (i === 5) { busy = 0; p.style.opacity = 1; const sec = ((performance.now() - t0) / 1e3).toFixed(1); n.textContent = t(`Five opens took ${sec} seconds`, `เปิดปิด 5 ครั้งใช้ ${sec} วินาที`); return; } i++; n.textContent = t(`Open ${i}`, `ครั้งที่ ${i}`); p.style.opacity = 1; if (d) p.animate({ opacity: [0, 1], transform: ['scale(.85) translateY(24px)', 'none'] }, d);
      later(() => { p.style.opacity = 0; if (d) p.animate({ opacity: [1, 0], transform: ['none', 'scale(.85) translateY(24px)'] }, d); later(step, 120 + d); }, 160 + d); }; step(); };
  },
  goal(s, on) {
    let n = 2; const draw = () => { s.innerHTML = `<div class="pn col" style="width:min(100%,270px)"><b>${n > 4 ? t('Finished', 'เสร็จแล้ว') : [t('Your name', 'ชื่อของคุณ'), t('Delivery address', 'ที่อยู่จัดส่ง'), t('Payment', 'วิธีชำระเงิน'), t('Review', 'ตรวจทาน')][n - 1]}</b>${on ? `<feel-steps max="4" value="${n - 1}"></feel-steps>` : `<span style="font-size:15px">${n > 4 ? t('Finally over', 'จบสักที') : t('Please continue', 'กรุณากรอกข้อมูลต่อไป')}</span>`}<button class="feel-btn">${n > 4 ? t('Start over', 'เริ่มใหม่') : t('Next', 'ต่อไป')}</button></div>`;
      s.querySelector('button').onclick = () => { const was = n - 1; n = n > 4 ? 1 : n + 1; draw(); s.querySelector('button').focus({ preventScroll: true }); const bar = s.querySelector('feel-steps');
        if (bar && n > 1) { bar.value = was; bar.offsetWidth; bar.value = n - 1; } }; }; draw();
  },
  tesler(s, on) {
    const A = { 50200: [t('Chiang Mai', 'เชียงใหม่'), t('Mueang Chiang Mai', 'เมืองเชียงใหม่')], 10200: [t('Bangkok', 'กรุงเทพฯ'), t('Phra Nakhon', 'พระนคร')], 83000: [t('Phuket', 'ภูเก็ต'), t('Mueang Phuket', 'เมืองภูเก็ต')] }, id = 'd' + ++uid;
    const f = (k, l, v = '') => `<label class="rw" for="${id + k}" style="font-size:15px"><span style="width:92px;flex:none">${l}</span><input class="f" id="${id + k}" value="${v}" autocomplete="off" ${k === 'z' ? 'inputmode="numeric" maxlength="5"' : ''}></label>`;
    s.innerHTML = `<div class="pn col" style="width:min(100%,300px)">${f('z', t('Postcode', 'รหัสไปรษณีย์'), on ? '50200' : '') + f('p', t('Province', 'จังหวัด')) + f('d', t('District', 'เขต/อำเภอ'))}<span style="font-size:14px">${on ? t('Fill one, the rest fills itself', 'กรอกช่องเดียว ที่เหลือระบบเติมให้') : t('All three by hand', 'ต้องพิมพ์เองทั้ง 3 ช่อง')}</span></div>`;
    if (!on) return; const [z, p, d] = s.querySelectorAll('input'), fill = () => { const a = A[z.value] || ['', '']; p.value = a[0]; d.value = a[1]; }; z.oninput = fill; fill();
  },
  undo(s, on, later) {
    let l = [t('receipt.pdf', 'ใบเสร็จ.pdf'), t('beach.jpg', 'รูปทะเล.jpg'), t('notes.txt', 'โน้ตประชุม.txt')]; const base = [...l];
    const draw = (x = '') => { const kept = s.querySelector('.feel-toasts'); s.innerHTML = `<div class="col" style="width:min(100%,280px);gap:6px;align-self:start">${l.map(f => `<div class="pn rw" style="padding:4px 4px 4px 14px;justify-content:space-between;box-shadow:none">${f}<button data-f="${f}" aria-label="${t('Delete', 'ลบ')} ${f}" style="border:0;background:none;width:44px;height:44px;padding:10px">${ic('bin')}</button></div>`).join('') || `<button class="feel-btn feel-btn--quiet rs">${t('Bring the files back', 'เอาไฟล์กลับมาทั้งหมด')}</button>`}</div>${x}`; if (kept) s.append(kept);
      s.querySelectorAll('[data-f]').forEach(b => b.onclick = () => del(b.dataset.f)); const r = s.querySelector('.rs'); if (r) r.onclick = () => { l = [...base]; draw(); }; };
    const del = f => { const old = [...l], rm = () => l = l.filter(v => v !== f);
      if (on) { rm(); draw(); toast(t('Deleted', 'ลบแล้ว'), { action: t('Undo', 'เลิกทำ'), onAction: () => { l = old; draw(); }, root: s }); }
      else { draw(`<div style="position:absolute;inset:0;background:#0008;display:grid;place-items:center"><div class="pn col" style="text-align:center"><b>${t('Are you sure you want to delete?', 'แน่ใจหรือไม่ว่าต้องการลบ')}</b><div class="rw" style="justify-content:center"><button class="feel-btn feel-btn--quiet n">${t('Cancel', 'ยกเลิก')}</button><button class="feel-btn feel-btn--danger y">${t('Confirm', 'ยืนยัน')}</button></div></div></div>`); s.querySelector('.n').onclick = () => draw(); s.querySelector('.y').onclick = () => { rm(); draw(); }; } };
    draw();
  },
  proximity(s, on) {
    s.innerHTML = `<div class="pn" style="width:min(100%,250px);display:grid;gap:${on ? 16 : 11}px">${[[t('Name', 'ชื่อ'), t('Mali', 'มะลิ')], [t('Email', 'อีเมล'), 'mali@example.com'], [t('City', 'เมือง'), t('Nan', 'น่าน')]].map(([a, b]) => `<div style="display:grid;gap:${on ? 2 : 11}px;font-size:15px"><b>${a}</b><span style="border:1.5px solid var(--line);border-radius:8px;padding:${on ? 5 : 3}px 10px">${b}</span></div>`).join('')}</div>`;
  },
  region(s, on) {
    const g = [[t('Items ฿560', 'ค่าสินค้า ฿560'), t('Delivery ฿40', 'ค่าส่ง ฿40')], [t('12 Lakeside Road', 'บ้านเลขที่ 12'), t('Pua, Nan', 'อ.ปัว จ.น่าน')], [t('Card ending 0142', 'บัตรลงท้าย 0142'), t('Receipt by email', 'ใบเสร็จทางอีเมล')]];
    s.innerHTML = `<div style="width:min(100%,270px);display:grid;gap:${on ? 8 : 0}px">${g.map(r => `<div class="${on ? 'pn' : ''}" style="padding:${on ? '9px 14px' : '3px 14px'};box-shadow:none">${r.join('<br>')}</div>`).join('')}</div>`;
  },
  restorff(s, on) {
    s.innerHTML = `<div class="rw" style="width:100%;gap:8px;align-items:stretch">${[[t('Starter', 'เริ่มต้น'), '฿0'], [t('Pro', 'โปร'), '฿190'], [t('Team', 'ทีม'), '฿490']].map(([a, b], i) => { const k = on ? i === 1 : true, c = on ? 'var(--pick)' : ['#126ad8', '#7a5a1e', '#1c7a4c'][i]; return `<div class="pn col" style="flex:1;padding:16px 8px;text-align:center;justify-content:center;${k ? `background:${c};color:#fff;` : ''}${on && k ? 'padding-block:32px' : on ? 'margin-block:16px' : ''}">${a}<b style="font-size:22px">${b}</b><span style="font-size:14px">${t('a month', 'ต่อเดือน')}</span></div>`; }).join('')}</div>`;
  },
  serial(s, on) {
    const l = on ? [t('Home', 'หน้าแรก'), t('News', 'ข่าว'), t('Help', 'ช่วยเหลือ'), t('Shop', 'ร้านค้า'), t('Account', 'บัญชี')] : [t('News', 'ข่าว'), t('Home', 'หน้าแรก'), t('Account', 'บัญชี'), t('Shop', 'ร้านค้า'), t('Help', 'ช่วยเหลือ')];
    s.innerHTML = `<div class="pn" style="width:100%;padding:0;overflow:hidden"><div class="col" style="padding:16px;height:120px">${sk('50%') + sk('90%') + sk('75%')}</div><div style="display:grid;grid-template-columns:repeat(5,1fr);border-top:1px solid var(--line);text-align:center;font-size:14px">${l.map(v => { const k = v === t('Home', 'หน้าแรก') || v === t('Account', 'บัญชี'); return `<span style="padding:12px 1px;${k ? 'background:var(--pick);color:#fff;font-weight:600' : ''}">${v}</span>`; }).join('')}</div></div>${note(t('Blue marks the most used', 'สีฟ้าคือเมนูที่ใช้บ่อยที่สุด'))}`;
  },
  duration(s) {
    const rows = [[t('Press', 'กดปุ่ม'), 100, 160], ['Tooltip', 125, 200], [t('Menu', 'เมนู'), 150, 250], [t('Dialog, sheet', 'Dialog และแผ่นเลื่อน'), 200, 500]];
    s.innerHTML = `<div class="pn dur">${rows.map(([n, a, b]) => `<div><span>${n}</span><span>${a}–${b} ms</span><i><b style="left:${a / 5}%;width:${(b - a) / 5}%"></b></i></div>`).join('')}</div>`;
    return () => s.querySelectorAll('b').forEach((b, i) => reveal(b, { duration: rows[i][2] }));
  },
};
