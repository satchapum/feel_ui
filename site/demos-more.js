// เดโมของหลักการชุดที่สาม รูปแบบเดียวกับ demos.js
import { burst, ease, pop, reducedMotion } from '../src/index.js';
import { ic, note, sk } from './demos.js';
import { t } from './i18n.js';

const card = 'width:min(100%,320px)';
export const MORE_DEMOS = {
  direction(s, on, later) {
    const pages = [t('Trips', 'ทริป'), t('Lake', 'ทะเลสาบ')]; let at = 0;
    s.innerHTML = `<div class="browser" style="max-width:320px;height:220px"><div class="url"><button aria-label="${t('Back', 'ย้อนกลับ')}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/></svg></button><span>app.example</span></div><div class="pg" style="padding:18px;display:grid;gap:12px;justify-items:start"></div></div>${note('')}`;
    const pg = s.querySelector('.pg');
    const go = to => {
      const by = to - at; at = to;
      pg.innerHTML = `<b style="font-size:20px">${pages[at]}</b>${sk('80%')}${sk('60%')}${at ? '' : `<button class="feel-btn">${t('Open lake', 'เปิดทะเลสาบ')}</button>`}`;
      const b = pg.querySelector('button'); if (b) b.onclick = () => go(1);
      if (!by) return;
      if (!reducedMotion()) pg.animate({ transform: [`translateX(${on ? by * 60 : 60}px)`, 'none'], opacity: [0, 1] }, { duration: 320, easing: ease.out });
      s.querySelector('.note').textContent = by > 0 ? t('Forward: in from the right', 'ไปต่อ: เข้ามาจากขวา') : on ? t('Back: in from the left', 'ย้อนกลับ: เข้ามาจากซ้าย') : t('Back, but it looks like forward', 'ย้อนกลับ แต่ดูเหมือนไปต่อ');
    };
    s.querySelector('.url button').onclick = () => { if (at) go(0); };
    go(0);
    return () => { if (at) go(0); else { go(1); later(() => at && go(0), 1200); } };
  },
  interrupt(s, on, later) {
    s.innerHTML = `<div style="position:relative;width:min(100%,340px);height:70px"><i class="ball" style="position:absolute;left:0;top:9px"></i></div><button class="feel-btn feel-btn--quiet">${t('Press it fast', 'กดรัว ๆ')}</button>${note(on ? t('Turns around from where it is', 'กลับตัวจากจุดที่อยู่') : t('Jumps back to the start each time', 'กระโดดไปเริ่มใหม่ทุกครั้ง'))}`;
    s.style.gap = '16px';
    const b = s.querySelector('.ball'), far = () => b.parentNode.clientWidth - 52; let right = false;
    const flick = () => {
      right = !right;
      const x = right ? far() : 0;
      if (on) { b.style.transition = reducedMotion() ? 'none' : `transform .9s ${ease.out}`; b.style.transform = `translateX(${x}px)`; } else { b.style.transform = `translateX(${x}px)`; if (!reducedMotion()) b.animate({ transform: [`translateX(${far() - x}px)`, `translateX(${x}px)`] }, { duration: 900, easing: ease.out }); }
    };
    s.querySelector('button').onclick = flick;
    return () => { for (let i = 0; i < 4; i++) later(flick, i * 260); };
  },
  chunk(s, on) {
    const row = (l, v) => `<div style="display:grid;gap:2px"><small style="color:var(--soft);font-size:14px">${l}</small><b style="font-size:24px;font-variant-numeric:tabular-nums;white-space:nowrap">${v}</b></div>`;
    s.innerHTML = `<div class="pn" style="${card};display:grid;gap:18px;padding:24px">${row(t('Phone', 'เบอร์โทร'), on ? '081 234 5678' : '0812345678')}${row(t('Booking code', 'รหัสจอง'), on ? 'LKE 4821 907' : 'LKE4821907')}</div>${note(on ? t('Three short groups', 'เป็นกลุ่มสั้น ๆ') : t('Try reading it out loud', 'ลองอ่านออกเสียงดู'))}`;
  },
  zeigarnik(s, on, later) {
    let n = 3;
    const parts = [t('Photo', 'รูป'), t('Phone', 'เบอร์โทร'), t('Address', 'ที่อยู่'), t('Payment', 'วิธีจ่าย')];
    s.innerHTML = `<div class="pn" style="${card};padding:20px;display:grid;gap:14px">${on ? `<feel-steps max="4" value="3" remaining-label="${t('{n} thing left', 'เหลืออีก {n} อย่าง')}" complete-label="${t('All set', 'ครบแล้ว')}"></feel-steps>` : `<b>${t('Your profile', 'โปรไฟล์ของคุณ')}</b>`}<div style="display:grid;gap:10px">${parts.map((p, i) => `<div class="rw" style="justify-content:space-between">${p}<span data-i="${i}"></span></div>`).join('')}</div></div>`;
    const draw = () => { s.querySelectorAll('[data-i]').forEach((e, i) => { e.innerHTML = on ? (i < n ? ic('check', 'style="color:var(--feel-accent)"') : `<button class="feel-btn" style="min-height:36px;padding:0 14px">${t('Add', 'เพิ่ม')}</button>`) : ''; const b = e.querySelector('button'); if (b) b.onclick = done; }); const st = s.querySelector('feel-steps'); if (st) st.value = n; };
    const done = () => { n = 4; draw(); };
    draw();
    return on ? () => { n = 3; draw(); later(done, 900); } : undefined;
  },
  peak(s, on, later) {
    const start = () => {
      s.innerHTML = `<div class="pn col" style="${card};padding:28px;text-align:center;align-items:center"><b style="font-size:19px">${t('Two seats, Saturday', 'สองที่นั่ง วันเสาร์')}</b><button class="feel-btn">${t('Book', 'จอง')}</button></div>`;
      s.querySelector('button').onclick = end;
    };
    const end = () => {
      s.innerHTML = on ? `<div class="pn col" style="${card};padding:28px;text-align:center;align-items:center"><span class="ok" style="display:grid;place-items:center;width:60px;height:60px;border-radius:99px;background:var(--feel-success);color:#fff">${ic('check')}</span><b style="font-size:21px">${t('See you at the lake', 'เจอกันที่ทะเลสาบ')}</b><p>${t('Saturday, 07:00, the old pier', 'วันเสาร์ 07:00 ที่ท่าเรือเก่า')}</p></div>` : `<div class="pn" style="${card};padding:28px"><p>${t('Request submitted. Ref 4821907.', 'ส่งคำขอแล้ว เลขอ้างอิง 4821907')}</p></div>`;
      const ok = s.querySelector('.ok');
      if (ok) { pop(ok, { from: 0.4 }); later(() => burst(ok, { distance: 70, count: 10 }), 160); }
    };
    start();
    return () => { start(); later(end, 500); };
  },
  similarity(s, on) {
    const link = v => `<button style="padding:0;min-height:36px;border:0;background:none;cursor:pointer;color:${on ? 'var(--feel-accent)' : 'inherit'};font-weight:${on ? 550 : 400};font-size:16px">${v}</button>`;
    s.innerHTML = `<div class="pn" style="${card};padding:20px 24px;display:grid;gap:6px">${[[t('Ticket', 'ตั๋ว'), t('Change seat', 'เปลี่ยนที่นั่ง')], [t('Bag, 20 kg', 'กระเป๋า 20 กก.'), t('Add weight', 'เพิ่มน้ำหนัก')], [t('Window seat', 'ริมหน้าต่าง'), t('Cancel', 'ยกเลิก')]].map(([a, b]) => `<div class="rw" style="justify-content:space-between"><span ${on ? '' : 'style="color:var(--feel-accent)"'}>${a}</span>${link(b)}</div>`).join('')}</div>${note(on ? t('Blue always means you can press it', 'สีฟ้าแปลว่ากดได้เสมอ') : t('Blue words that do nothing', 'คำสีฟ้าที่กดไม่ได้'))}`;
  },
  connected(s, on) {
    const list = [t('Ordered', 'สั่งแล้ว'), t('Packed', 'แพ็กแล้ว'), t('On the way', 'กำลังส่ง'), t('Delivered', 'ถึงแล้ว')];
    s.innerHTML = `<div class="pn" style="${card};padding:24px">${on ? `<ol class="feel-timeline">${list.map((v, i) => `<li ${i < 2 ? 'data-done' : i === 2 ? 'aria-current="step"' : ''}>${v}</li>`).join('')}</ol>` : `<div style="display:flex;flex-wrap:wrap;gap:16px 40px">${list.map(v => `<span class="rw"><i style="width:14px;height:14px;border-radius:9px;background:var(--feel-line)"></i>${v}</span>`).join('')}</div>`}</div>${note(on ? t('One line, one journey', 'เส้นเดียว เรื่องเดียวกัน') : t('Four loose words', 'สี่คำที่ไม่เกี่ยวกัน'))}`;
  },
  status(s, on, later) {
    s.innerHTML = `<div class="pn col" style="${card};padding:24px"><b>${t('Trip notes', 'บันทึกทริป')}</b>${sk('90%')}${sk('70%')}<div class="rw" style="margin-top:8px">${on ? `<feel-submit loading-label="${t('Saving', 'กำลังบันทึก')}" done-label="${t('Saved', 'บันทึกแล้ว')}"><button class="feel-btn">${t('Save', 'บันทึก')}</button></feel-submit>` : `<button class="feel-btn" style="transition:none;transform:none">${t('Save', 'บันทึก')}</button>`}</div></div>${note(on ? '' : t('Did it work? Press again?', 'ได้ไหมนะ ต้องกดอีกทีหรือเปล่า'))}`;
    const sub = s.querySelector('feel-submit'), save = () => sub?.run(() => new Promise(ok => later(ok, 1100)));
    s.querySelector('button').onclick = save;
    return save;
  },
  recognise(s, on) {
    const recent = [t('Old pier', 'ท่าเรือเก่า'), t('Noodle shop by the river', 'ร้านก๋วยเตี๋ยวริมน้ำ'), t('Viewpoint 3', 'จุดชมวิว 3')];
    s.innerHTML = `<div class="pn col" style="${card};padding:20px"><b>${t('Where to?', 'ไปไหนดี')}</b><input class="f" aria-label="${t('Place', 'สถานที่')}" placeholder="${on ? t('Search', 'ค้นหา') : t('Type the exact name', 'พิมพ์ชื่อให้ตรง')}">${on ? `<small style="color:var(--soft);font-size:14px">${t('Recent', 'ล่าสุด')}</small>${recent.map(v => `<button style="min-height:36px;padding:0;border:0;background:none;text-align:start;font-size:16px;cursor:pointer">${v}</button>`).join('')}` : ''}</div>${note(on ? '' : t('What was that shop called?', 'ร้านนั้นชื่ออะไรนะ'))}`;
    s.querySelectorAll('button').forEach(b => b.onclick = () => { s.querySelector('input').value = b.textContent; });
  },
  disclose(s, on, later) {
    const f = v => `<div class="rw" style="justify-content:space-between;min-height:${on ? 40 : 30}px;font-size:${on ? 16 : 14}px"><span>${v}</span>${sk('60px')}</div>`;
    const main = [t('Date', 'วันที่'), t('People', 'จำนวนคน')], rest = [t('Pick-up point', 'จุดรับ'), t('Meal', 'อาหาร'), t('Insurance', 'ประกัน'), t('Promo code', 'โค้ดส่วนลด'), t('Invoice name', 'ชื่อในใบเสร็จ')];
    s.innerHTML = `<div class="pn" style="${card};padding:14px 20px">${main.map(f).join('')}${on ? `<details class="feel-accordion" style="padding:0;background:none;box-shadow:none"><summary>${t('More options', 'ตัวเลือกเพิ่ม')}</summary>${rest.slice(0, 3).map(f).join('')}</details>` : rest.map(f).join('')}</div>`;
    const d = s.querySelector('details');
    return d ? () => { d.open = !d.open; if (d.open) later(() => { d.open = false; }, 1800); } : undefined;
  },
  validate(s, on, later) {
    s.innerHTML = `<div class="pn" style="${card};padding:20px"><label style="display:grid;gap:6px;font-weight:550">${t('Email', 'อีเมล')}<input class="f" autocomplete="off" style="font-weight:400"></label><p class="m" role="status" style="min-height:26px;font-size:14px;padding-top:4px"></p></div>${note(on ? t('Waits until you leave the field', 'รอจนออกจากช่องก่อน') : t('Complains from the first letter', 'บ่นตั้งแต่ตัวแรก'))}`;
    const i = s.querySelector('input'), m = s.querySelector('.m'); let told = false, run = 0;
    const check = () => {
      const ok = /^\S+@\S+\.\S+$/.test(i.value); told = !ok && i.value !== '';
      m.textContent = told ? t('Add the part after the @, like mail.com', 'เติมส่วนหลัง @ เช่น mail.com') : ok ? t('Looks good', 'ใช้ได้') : '';
      m.style.color = told ? 'var(--feel-danger-text)' : 'var(--feel-good)'; i.style.borderColor = told ? 'var(--feel-danger-text)' : '';
    };
    i.oninput = () => { if (!on || told) check(); else m.textContent = ''; };
    i.onblur = check;
    return () => {
      const k = ++run, text = 'fern@mail.com', type = n => { if (k !== run) return; i.value = text.slice(0, n); i.oninput(); };
      i.value = ''; told = false; m.textContent = ''; i.style.borderColor = '';
      for (let n = 1; n <= text.length; n++) later(() => type(n), n * 130 + (on && n > 5 ? 1300 : 0));
      if (on) later(() => k === run && check(), 5 * 130 + 350);
      later(() => k === run && check(), text.length * 130 + (on ? 1500 : 200));
    };
  },
  optimistic(s, on, later) {
    let liked = false, busy = false;
    s.innerHTML = `<div class="pn rw" style="${card};padding:16px 20px;justify-content:space-between"><span>${t('Photo by Fern', 'รูปของเฟิร์น')}</span><button aria-label="${t('Like', 'ถูกใจ')}" aria-pressed="false" style="display:grid;place-items:center;width:48px;height:48px;border:0;border-radius:99px;background:none;cursor:pointer">${ic('heart')}</button></div>${note('')}`;
    const b = s.querySelector('button'), h = s.querySelector('svg:last-of-type'), n = s.querySelector('.note');
    const paint = () => { h.style.fill = liked ? '#e5484d' : 'none'; h.style.color = liked ? '#e5484d' : ''; b.setAttribute('aria-pressed', String(liked)); if (liked) pop(h); };
    const like = () => {
      if (busy) return;
      busy = true;
      if (on) { liked = !liked; paint(); n.textContent = t('Shown at once, saved behind the scenes', 'เห็นทันที แล้วบันทึกอยู่เบื้องหลัง'); later(() => { busy = false; }, 300); } else {
        n.textContent = t('Waiting for the server', 'รอเซิร์ฟเวอร์'); b.style.opacity = .4;
        later(() => { liked = !liked; busy = false; b.style.opacity = 1; paint(); n.textContent = t('Over a second later', 'กว่าหนึ่งวินาทีต่อมา'); }, 1200);
      }
    };
    b.onclick = like;
    return like;
  },
  empty(s, on) {
    s.innerHTML = `<div class="pn" style="${card};padding:8px 16px;min-height:220px;display:grid;align-content:${on ? 'center' : 'start'}">${on ? `<div class="feel-empty" style="padding:12px">${ic('heart').replace('class="ic"', 'class="feel-icon"')}<b>${t('Nothing saved yet', 'ยังไม่ได้บันทึกอะไร')}</b><p>${t('Tap the heart on a place and it waits for you here.', 'กดหัวใจที่สถานที่ แล้วมันจะมารออยู่ตรงนี้')}</p><button class="feel-btn">${t('Find places', 'หาสถานที่')}</button></div>` : `<b style="padding:12px 4px">${t('Saved', 'ที่บันทึก')}</b>`}</div>${note(on ? '' : t('Broken, or just empty?', 'เสียหรือแค่ว่าง'))}`;
  },
  colour(s, on) {
    const rows = [[t('Server', 'เซิร์ฟเวอร์'), '#1f9d5c', 'check', t('Running', 'ทำงานอยู่')], [t('Email', 'อีเมล'), '#d0333a', 'x', t('Stopped', 'หยุด')], [t('Backup', 'สำรองข้อมูล'), '#1f9d5c', 'check', t('Running', 'ทำงานอยู่')]];
    s.innerHTML = `<div class="gs" style="${card};transition:filter .4s"><div class="pn" style="padding:10px 20px">${rows.map(([n, c, i, v]) => `<div class="rw" style="justify-content:space-between;min-height:48px"><span>${n}</span>${on ? `<span class="rw" style="gap:6px">${ic(i, `style="color:${c}"`)}${v}</span>` : `<i style="width:14px;height:14px;border-radius:9px;background:${c}"></i>`}</div>`).join('')}</div></div>${note(t('Press play to take the colour away', 'กดเล่นเพื่อเอาสีออก'))}`;
    const g = s.querySelector('.gs'), n = s.querySelector('.note'); let grey = false;
    return () => { grey = !grey; g.style.filter = grey ? 'grayscale(1)' : ''; n.textContent = !grey ? t('With colour', 'มีสี') : on ? t('Still clear without colour', 'ไม่มีสีก็ยังรู้เรื่อง') : t('Which one has stopped?', 'ตัวไหนที่หยุด'); };
  },
  contrast(s, on) {
    const c = on ? 'light-dark(#4f4f4a,#bdbdb8)' : 'light-dark(#bcbcb7,#565654)';
    s.innerHTML = `<div class="pn" style="${card};padding:24px;display:grid;gap:10px;background:light-dark(#fff,#262626)"><b style="font-size:19px${on ? '' : `;color:${c}`}">${t('Gate closes at 06:45', 'ประตูปิด 06:45')}</b><p style="color:${c}">${t('Bring your booking code and a photo ID. Bags over 20 kg cost extra.', 'เตรียมรหัสจองและบัตรที่มีรูป กระเป๋าเกิน 20 กก. มีค่าใช้จ่ายเพิ่ม')}</p></div>${note(on ? t('Over 4.5 to 1', 'เกิน 4.5 ต่อ 1') : t('Under 3 to 1', 'ไม่ถึง 3 ต่อ 1'))}`;
  },
  shortcuts(s, on, later) {
    const rows = [[t('New trip', 'ทริปใหม่'), 'N'], [t('Search', 'ค้นหา'), '/'], [t('Share', 'แชร์'), 'S']];
    s.innerHTML = `<div class="pn" tabindex="0" role="group" aria-label="${t('Menu, press the letters', 'เมนู ลองกดตัวอักษร')}" style="${card};padding:8px">${rows.map(([v, k]) => `<div class="rw" data-k="${k}" style="justify-content:space-between;min-height:46px;padding:0 12px;border-radius:12px;transition:background .2s"><span>${v}</span>${on ? `<kbd class="feel-kbd">${k}</kbd>` : ''}</div>`).join('')}</div>${note(on ? t('Click the menu, then press N, / or S', 'กดที่เมนูแล้วลองกด N, / หรือ S') : t('Only the mouse, every time', 'ต้องใช้เมาส์ทุกครั้ง'))}`;
    if (!on) return undefined;
    const box = s.firstElementChild, hit = k => {
      const r = [...box.children].find(e => e.dataset.k === k);
      if (!r) return false;
      r.style.background = 'color-mix(in srgb,var(--feel-accent) 14%,transparent)'; pop(r.lastElementChild, { from: 0.8 });
      later(() => { r.style.background = ''; }, 450);
      return true;
    };
    box.onkeydown = e => { if (!e.ctrlKey && !e.metaKey && hit(e.key.toUpperCase())) { e.preventDefault(); e.stopPropagation(); } };
    return () => ['N', '/', 'S'].forEach((k, i) => later(() => hit(k), i * 550));
  },
};
