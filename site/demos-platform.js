// เดโมของหลักการฝั่งมือถือและฝั่งเว็บ รูปแบบเดียวกับ demos.js
import { damp, ease, reducedMotion, rubberDrag } from '../src/index.js';
import { hill, ic, note, sk } from './demos.js';
import { t } from './i18n.js';

const back = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/></svg>';
const spinner = '<span class="feel-spinner"></span>';

export const PLATFORM_DEMOS = {
  // ---------- มือถือ ----------
  thumb(s, on, later) {
    s.innerHTML = `<div class="phone" style="background:radial-gradient(circle at 105% 88%,color-mix(in srgb,var(--feel-accent) 38%,transparent) 0 42%,color-mix(in srgb,var(--feel-accent) 14%,transparent) 62%,transparent 80%),light-dark(#fbfbf9,#202020)">
      <button class="feel-btn" style="position:absolute;${on ? 'left:14px;right:14px;bottom:18px' : 'left:10px;top:14px'}">${t('Pay', 'จ่าย')}</button>
      <i class="touch" style="left:112px;top:166px"></i></div>${note(on ? t('Within easy reach', 'เอื้อมถึงสบาย') : t('A long stretch', 'ต้องยืดนิ้วไกล'))}`;
    const dot = s.querySelector('.touch'), b = s.querySelector('button');
    return () => {
      const [x, y] = on ? [-38, 48] : [-70, -130];
      dot.animate({ transform: ['none', `translate(${x}px,${y}px)`, `translate(${x}px,${y}px) scale(.8)`, `translate(${x}px,${y}px)`, 'none'], offset: [0, .5, .6, .7, 1] }, { duration: on ? 900 : 2000, easing: 'ease-in-out' });
      later(() => b.animate({ transform: ['none', 'scale(.95)', 'none'] }, 200), on ? 500 : 1150);
    };
  },
  swipe(s, on, later) {
    s.innerHTML = `<div style="width:min(100%,300px);display:grid;gap:8px">${[t('Lunch on Friday', 'กินข้าววันศุกร์'), t('Your receipt', 'ใบเสร็จของคุณ'), t('Photos from the lake', 'รูปจากทะเลสาบ')].map(v => `<div class="tap-row"><div><button tabindex="-1">${t('Delete', 'ลบ')}</button></div><div><span style="padding:9px 0">${v}</span>${on ? `<button class="rowbtn" aria-label="${t('Actions for', 'ตัวเลือกของ')} ${v}" aria-expanded="false">${ic('dots')}</button>` : ''}</div></div>`).join('')}</div>${note(on ? t('Swipe left, or press the dots', 'ปัดซ้าย หรือกดจุดสามจุด') : t('Nothing says you can swipe', 'ไม่มีอะไรบอกว่าปัดได้'))}`;
    const rows = [...s.querySelectorAll('.tap-row')].map(row => {
      const front = row.lastElementChild, del = row.querySelector('div:first-child button'), dots = front.querySelector('.rowbtn');
      let x = 0, from = null, start = 0;
      const put = (v, soft) => { front.style.transition = soft ? `transform .3s ${ease.out}` : 'none'; front.style.transform = `translateX(${v}px)`; };
      const set = v => { x = v ? -74 : 0; put(x, !reducedMotion()); del.tabIndex = v ? 0 : -1; dots?.setAttribute('aria-expanded', String(!!v)); };
      front.onpointerdown = e => { if (e.target.closest('button')) return; front.setPointerCapture(e.pointerId); from = e.clientX; start = x; };
      front.onpointermove = e => { if (from === null) return; const v = Math.min(0, start + e.clientX - from); put(x = v < -74 ? -74 - damp(-74 - v) : v); };
      front.onpointerup = front.onpointercancel = () => { if (from === null) return; from = null; set(x < -37); };
      if (dots) dots.onclick = () => set(!x);
      del.onclick = () => row.remove();
      return { set, nudge: () => front.animate({ transform: ['none', 'translateX(-34px)', 'none'] }, { duration: 700, easing: 'ease-in-out' }) };
    });
    return () => { if (on && !reducedMotion()) rows[0].nudge(); else if (on) { rows[0].set(true); later(() => rows[0].set(false), 900); } };
  },
  bottomsheet(s, on, later) {
    s.innerHTML = `<div class="phone"><div style="height:100%">${hill}</div><div class="sheet" style="position:absolute;inset:auto 0 0;height:170px;padding:8px 14px;border-radius:22px 22px 0 0;background:light-dark(#fff,#2a2a2a);${on ? 'cursor:grab;' : ''}user-select:none;-webkit-user-select:none">
      ${on ? '<i style="display:block;width:36px;height:5px;margin:0 auto 10px;border-radius:9px;background:var(--line)"></i>' : `<button class="x" aria-label="${t('Close', 'ปิด')}" style="float:right;width:18px;height:18px;padding:0;border:0;background:none">${ic('x', 'style="width:14px;height:14px"')}</button>`}
      <b>${t('Quiet lake', 'ทะเลสาบเงียบ')}</b><p>${t('2 hours by car', 'ขับรถ 2 ชั่วโมง')}</p></div></div>${note(on ? t('Pull the sheet down', 'ลองดึงแผ่นลง') : t('Only the tiny cross closes it', 'ปิดได้แค่กากบาทเล็ก ๆ'))}`;
    const el = s.querySelector('.sheet'), H = 142; let open = true, drag;
    const set = v => { open = v; el.toggleAttribute('data-shut', !v); if (drag) drag.set(v ? 0 : H); else { el.style.transition = 'none'; el.style.transform = v ? 'none' : `translateY(${H}px)`; } };
    if (on) {
      el.setAttribute('role', 'group'); el.setAttribute('aria-label', t('Sheet, use up and down arrows', 'แผ่นรายละเอียด ใช้ลูกศรขึ้นลง'));
      drag = rubberDrag(el, { axis: 'y', min: 0, max: H, onEnd: y => { if (y !== 0 && y !== H) set(open ? y < 50 : y < H - 50); else { open = y === 0; el.toggleAttribute('data-shut', !open); } } });
    } else s.querySelector('.x').onclick = () => set(false);
    return () => { if (open) { set(false); later(() => set(true), 1100); } else set(true); };
  },
  refresh(s, on, later) {
    let n = 0, busy = false, from = null, y = 0;
    const row = v => `<div class="pn" style="padding:10px 14px;border-radius:14px;box-shadow:none;background:var(--bg)">${v}</div>`;
    const news = [t('Fern sent a photo', 'เฟิร์นส่งรูปมา'), t('Ton: on my way', 'ต้น: กำลังไป'), t('Mali: see you there', 'มะลิ: เจอกันที่นั่น')];
    s.innerHTML = `<div class="phone"><div class="spin" style="position:absolute;inset:14px 0 auto;display:grid;place-items:center;opacity:0">${spinner}</div><div class="feed" style="height:100%;padding:12px 10px;display:grid;gap:8px;align-content:start;background:inherit;touch-action:pan-x;cursor:grab;user-select:none;-webkit-user-select:none">${[t('Pla: good morning', 'ปลา: สวัสดีตอนเช้า'), t('Your order shipped', 'ของส่งแล้ว')].map(row).join('')}</div></div>${note(on ? t('Drag the list down', 'ลากรายการลง') : t('Pulls, but says nothing', 'ดึงได้ แต่ไม่บอกอะไรเลย'))}`;
    const feed = s.querySelector('.feed'), spin = s.querySelector('.spin'), msg = s.querySelector('.note');
    const put = (v, soft) => { y = v; feed.style.transition = soft && !reducedMotion() ? `transform .35s ${ease.out}` : 'none'; feed.style.transform = `translateY(${on ? v : 0}px)`; spin.style.opacity = on ? Math.min(1, v / 50) : 0; };
    const load = () => {
      busy = true; put(54, true); if (on) msg.textContent = t('Checking', 'กำลังเช็ก');
      later(() => {
        busy = false; put(0, true);
        feed.insertAdjacentHTML('afterbegin', row(news[n++ % 3]));
        if (feed.children.length > 4) feed.lastElementChild.remove();
        if (on) { feed.firstElementChild.animate({ opacity: [0, 1] }, 350); msg.textContent = t('1 new message', 'ข้อความใหม่ 1 ข้อความ'); }
      }, 1300);
    };
    feed.onpointerdown = e => { if (busy) return; feed.setPointerCapture(e.pointerId); from = e.clientY; };
    feed.onpointermove = e => { if (from !== null) put(damp(Math.max(0, e.clientY - from), 110)); };
    feed.onpointerup = feed.onpointercancel = () => { if (from === null) return; from = null; if (y > 40) load(); else put(0, true); };
    return () => { if (!busy) load(); };
  },
  safe(s, on) {
    s.innerHTML = `<div class="phone" style="background:#1670e3;color:#fff"><i style="position:absolute;left:50%;top:8px;width:52px;height:16px;margin-left:-26px;border-radius:9px;background:#050505;z-index:2"></i><i style="position:absolute;left:50%;bottom:6px;width:62px;height:4px;margin-left:-31px;border-radius:9px;background:#fff;z-index:2"></i>
      <div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:${on ? '36px 14px 22px' : '4px 4px 0'}"><b style="font-size:17px">${t('Where to next?', 'ไปไหนต่อดี')}</b><span style="display:flex;justify-content:space-between"><span>${t('Home', 'หน้าแรก')}</span><span>${t('Trips', 'ทริป')}</span><span>${t('You', 'ฉัน')}</span></span></div></div>${note(on ? t('Colour to the edge, content inside', 'สีเต็มขอบ เนื้อหาอยู่ข้างใน') : t('Text under the camera and home bar', 'ตัวหนังสือชนกล้องและแถบโฮม'))}`;
  },
  keypad(s, on) {
    let v = '';
    const key = (k, l = k) => `<button data-k="${k}" ${k === '⌫' ? `aria-label="${t('Delete digit', 'ลบตัวเลข')}"` : ''} style="height:${on ? 40 : 32}px;font-size:${on ? 19 : 12}px">${l}</button>`;
    const pad = () => on ? `<div class="keys" style="grid-template-columns:repeat(3,1fr)">${[...'123456789', '', '0', '⌫'].map(k => k ? key(k) : '<span></span>').join('')}</div>`
      : `<div class="keys">${(shift ? ['1234567890', '-/:;()฿&@"', '.,?!’'] : ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']).map((r, i) => `<div class="keys" style="grid-template-columns:repeat(${r.length + (i === 2 ? 2 : 0)},1fr);gap:2px">${i === 2 ? key('shift', shift ? 'ab' : '123') : ''}${[...r].map(k => key(k.replace('"', '&quot;'))).join('')}${i === 2 ? key('⌫') : ''}</div>`).join('')}</div>`;
    let shift = false;
    s.innerHTML = `<div class="phone" style="width:216px;height:290px;margin:0;display:flex;flex-direction:column;justify-content:space-between"><div style="padding:14px"><b>${t('Phone number', 'เบอร์โทร')}</b><output class="f" style="display:flex;align-items:center;margin-top:4px;font-size:18px"></output></div><div class="pad" style="padding:8px 6px 14px;background:light-dark(#dcdcd8,#171717)"></div></div>`;
    const out = s.querySelector('output'), box = s.querySelector('.pad'), draw = () => { box.innerHTML = pad(); }; draw();
    box.onclick = e => {
      const k = e.target.closest('button')?.dataset.k;
      if (!k) return;
      if (k === 'shift') { shift = !shift; draw(); return; }
      v = k === '⌫' ? v.slice(0, -1) : (v + k).slice(0, 10);
      out.textContent = v;
    };
  },
  peek(s, on) {
    s.innerHTML = `<div class="phone" style="width:196px"><b style="display:block;padding:16px 14px 8px;font-size:16px">${t('Weekend trips', 'ทริปวันหยุด')}</b><div class="r" tabindex="0" role="region" aria-label="${t('Weekend trips', 'ทริปวันหยุด')}" style="display:grid;grid-auto-flow:column;grid-auto-columns:${on ? '76%' : 'calc(100% - 28px)'};gap:${on ? 10 : 28}px;padding:0 14px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:14px;scrollbar-width:none">${[t('Lake', 'ทะเลสาบ'), t('Forest', 'ป่า'), t('Sand garden', 'สวนทราย')].map((v, i) => `<div style="scroll-snap-align:start"><div style="height:140px;border-radius:16px;overflow:hidden">${i === 2 ? hill.replace('dusk', 'sand') : hill.replace('object-fit:cover', `object-fit:cover;object-position:${i * 100}% 50%`)}</div><p style="padding-top:6px">${v}</p></div>`).join('')}</div></div>${note(on ? t('There is more to the right', 'รู้ว่ายังมีต่อทางขวา') : t('Looks like there is only one', 'ดูเหมือนมีแค่ใบเดียว'))}`;
    const r = s.querySelector('.r');
    return () => r.scrollTo({ left: r.scrollLeft + r.clientWidth * 1.2 > r.scrollWidth - 5 ? 0 : r.scrollLeft + r.clientWidth * .8, behavior: reducedMotion() ? 'instant' : 'smooth' });
  },

  // ---------- เว็บ ----------
  hover(s, on) {
    s.innerHTML = `<div class="hv" style="width:min(100%,340px);display:grid;gap:8px">${['notes.txt', 'beach.jpg', 'receipt.pdf'].map(f => `<div class="pn rw" style="padding:4px 6px 4px 16px;justify-content:space-between">${f}<button class="rowbtn" aria-label="${t('Delete', 'ลบ')} ${f}" style="opacity:${on ? .65 : 0};transition:opacity .15s">${ic('bin')}</button></div>`).join('')}</div>${note(on ? t('Always there, clearer on hover', 'เห็นตลอด และชัดขึ้นเมื่อชี้') : t('Delete only shows on hover', 'ปุ่มลบโผล่เฉพาะตอนชี้'))}`;
    s.querySelectorAll('.pn').forEach(r => {
      const b = r.querySelector('button'), show = v => { b.style.opacity = v ? 1 : on ? .65 : 0; };
      r.onpointerenter = e => { if (e.pointerType === 'mouse') show(true); };
      r.onpointerleave = () => show(false);
      if (on) { b.onfocus = () => show(true); b.onblur = () => show(false); }
      b.onclick = () => r.remove();
    });
  },
  focus(s, on, later) {
    s.innerHTML = `<div class="pn col" style="width:min(100%,300px);padding:18px"><input class="f" aria-label="${t('Email', 'อีเมล')}" value="mali@example.com"><button class="feel-btn feel-btn--quiet">${t('Forgot password', 'ลืมรหัสผ่าน')}</button><button class="feel-btn">${t('Sign in', 'เข้าสู่ระบบ')}</button></div>${note(on ? t('The ring shows where you are', 'วงรอบบอกว่าอยู่ตรงไหน') : t('Which one is selected?', 'ตอนนี้อยู่ที่ปุ่มไหน'))}`;
    const all = [...s.querySelectorAll('input, button')];
    if (!on) all.forEach(e => { e.style.outline = 'none'; });
    const ring = (e, v) => { if (on) { e.style.outline = v ? '3px solid var(--feel-accent)' : ''; e.style.outlineOffset = v ? '3px' : ''; } };
    let run = 0;
    return () => { const k = ++run; all.forEach(e => ring(e, false)); all.forEach((e, i) => { later(() => k === run && ring(e, true), i * 700); later(() => k === run && ring(e, false), i * 700 + 700); }); };
  },
  cursor(s, on) {
    const kinds = [['pointer', t('Open', 'เปิด')], ['text', t('Type', 'พิมพ์')], ['grab', t('Drag', 'ลาก')], ['col-resize', t('Resize', 'ปรับขนาด')], ['zoom-in', t('Zoom', 'ขยาย')], ['not-allowed', t('Unavailable', 'ใช้ไม่ได้')]];
    s.innerHTML = `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:100%">${kinds.map(([c, v]) => `<div class="pn" data-c="${c}" style="cursor:${on ? c : 'default'};height:84px;display:grid;place-items:center;text-align:center">${v}</div>`).join('')}</div>${note(on ? t('Move over the tiles', 'เลื่อนเมาส์ผ่านแต่ละช่อง') : t('The same arrow everywhere', 'เป็นลูกศรเหมือนกันหมด'))}`;
    if (on) s.querySelectorAll('[data-c]').forEach(e => { e.onpointerenter = () => { s.querySelector('.note').textContent = `cursor: ${e.dataset.c}`; }; });
  },
  measure(s, on) {
    const text = t('The lake is quiet before six. Mist sits on the water and the first birds start on the far side. If you walk the north path you will meet nobody until the old pier, where the boats are tied up for winter.', 'ทะเลสาบเงียบมากก่อนหกโมงเช้า หมอกลอยอยู่เหนือน้ำ และนกตัวแรกเริ่มร้องที่ฝั่งตรงข้าม ถ้าเดินทางเหนือจะไม่เจอใครเลยจนถึงท่าเรือเก่า ที่มีเรือผูกไว้ตลอดฤดูหนาว');
    s.innerHTML = `<div class="browser"><div class="url"><button aria-label="${t('Back', 'ย้อนกลับ')}" tabindex="-1">${back}</button><span>lake.example/story</span></div><div style="padding:${on ? '18px 20px' : '10px 6px'}"><p style="${on ? 'max-width:44ch;margin:auto;font-size:16px;line-height:1.6' : 'font-size:9.5px;line-height:1.15'}">${on ? text : `${text} ${text}`}</p></div></div>`;
  },
  responsive(s, on) {
    s.innerHTML = `<div style="width:100%"><div class="browser" style="height:200px;margin:auto"><div class="url"><button aria-label="${t('Back', 'ย้อนกลับ')}" tabindex="-1">${back}</button><span>shop.example</span></div><div style="display:grid;gap:10px;padding:12px;${on ? 'grid-template-columns:repeat(auto-fit,minmax(110px,1fr));grid-auto-rows:62px;overflow:hidden' : 'width:460px;grid-template-columns:repeat(3,1fr);grid-auto-rows:62px'}">${[1, 2, 3].map(() => `<div style="border-radius:12px;background:var(--bg);padding:12px">${sk('60%')}<br>${sk('85%')}</div>`).join('')}</div></div>
      <feel-range style="margin-top:16px" unit="%"><label>${t('Window width', 'ความกว้างหน้าต่าง')}<input type="range" min="35" max="100" value="100"></label></feel-range></div>`;
    const b = s.querySelector('.browser'), r = s.querySelector('input'), size = v => { b.style.width = `${v}%`; };
    r.oninput = () => size(r.value);
    const go = v => { r.value = v; r.dispatchEvent(new Event('input')); };
    return () => { const to = r.value > 60 ? 42 : 100, w = b.offsetWidth; go(to); if (!reducedMotion()) b.animate({ width: [`${w}px`, `${b.offsetWidth}px`] }, { duration: 700, easing: ease.inOut }); };
  },
  url(s, on) {
    const names = { list: t('List', 'รายการ'), board: t('Board', 'บอร์ด'), time: t('Time', 'เวลา') };
    let trail = ['list'];
    s.innerHTML = `<div class="browser"><div class="url"><button aria-label="${t('Back', 'ย้อนกลับ')}">${back}</button><span></span></div><div class="page" style="display:grid;gap:14px;justify-items:center;padding:20px"><feel-segmented value="list" aria-label="${t('View', 'มุมมอง')}">${Object.entries(names).map(([k, v]) => `<button value="${k}">${v}</button>`).join('')}</feel-segmented><b style="font-size:20px"></b></div><div class="gone" hidden style="display:grid;gap:12px;justify-items:center;padding:30px"><b>${t('You left the site', 'ออกจากเว็บไปแล้ว')}</b><button class="feel-btn feel-btn--quiet">${t('Go again', 'ลองใหม่')}</button></div></div>`;
    const seg = s.querySelector('feel-segmented'), [page, gone] = [s.querySelector('.page'), s.querySelector('.gone')];
    const draw = left => {
      const v = trail.at(-1);
      page.hidden = left; gone.hidden = !left;
      if (left) { s.querySelector('.url span').textContent = 'search.example'; return; }
      seg.value = v; page.querySelector('b').textContent = names[v];
      s.querySelector('.url span').textContent = `app.example/plans${on ? `?view=${v}` : ''}`;
    };
    seg.addEventListener('feel-change', e => { trail.push(e.detail.value); draw(false); });
    s.querySelector('.url button').onclick = () => { if (on && trail.length > 1) { trail.pop(); draw(false); } else draw(true); };
    gone.querySelector('button').onclick = () => { trail = ['list']; draw(false); };
    draw(false);
  },
  shift(s, on, later) {
    s.innerHTML = `<div class="browser" style="max-width:340px"><div class="url"><button aria-label="${t('Back', 'ย้อนกลับ')}" tabindex="-1">${back}</button><span>news.example</span></div><div style="display:grid;gap:10px;padding:12px;justify-items:start"><div class="im" style="width:100%;border-radius:12px;overflow:hidden"></div><button class="feel-btn feel-btn--quiet" style="background:var(--bg)">${t('Read more', 'อ่านต่อ')}</button></div></div>${note('')}`;
    const im = s.querySelector('.im'), n = s.querySelector('.note'); let run = 0;
    const loaded = () => { im.style.height = '110px'; im.innerHTML = hill; };
    loaded();
    return () => {
      const k = ++run;
      im.style.height = on ? '110px' : '0'; im.innerHTML = on ? '<span class="feel-skeleton" style="height:100%"></span>' : '';
      n.textContent = t('Image is loading', 'รูปกำลังโหลด');
      later(() => { if (k !== run) return; loaded(); n.textContent = on ? t('Nothing moved', 'ไม่มีอะไรขยับ') : t('The button jumped away', 'ปุ่มกระโดดหนีไปแล้ว'); }, 1400);
    };
  },
};
