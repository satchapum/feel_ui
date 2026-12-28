import * as feel from '../src/index.js';
import { COMPONENTS, KINDS, sourceOf } from './components.js';
import { DEMOS as SHARED } from './demos.js';
import { MORE_DEMOS } from './demos-more.js';
import { PLATFORM_DEMOS } from './demos-platform.js';
import { getLang, setLang, t, translate, word } from './i18n.js';
import { GROUPS, platformOf, PRINCIPLES } from './principles.js';

const $ = (q, e = document) => e.querySelector(q);
const pick = pair => getLang() === 'th' ? pair[1] : pair[0];
const el = (tag, text, attrs = {}) => { const e = document.createElement(tag); e.textContent = text; for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
const DEMOS = { ...SHARED, ...PLATFORM_DEMOS, ...MORE_DEMOS };
const byId = Object.fromEntries(PRINCIPLES.map(([id, group, name, desc, when, code, src]) => [id, { id, group, name, desc, when, code, src }]));
const partOf = id => COMPONENTS.filter(c => c.from.includes(id));
/** ป้ายตามด้วยลิงก์หลายตัว */
const linkRow = (box, label, links) => {
  box.replaceChildren(label, ...links.flatMap(([text, href]) => [' ', el('a', text, { href })]));
};

// ---------- ผนัง component ----------
const wall = $('#wall');
// toast ในเดโมต้องแปลด้วย เพราะโค้ดเขียนข้อความอังกฤษไว้
const lib = { ...feel, toast: (m, o = {}) => feel.toast(word(m), { ...o, action: o.action && word(o.action) }) };
let cards = [];
const drawWall = () => {
  cards = COMPONENTS.map(c => {
    const card = el('article', '', { id: c.id });
    card.innerHTML = `<div class="demo">${translate(c.html)}</div><button class="cap" aria-haspopup="dialog"><span>${c.name}</span><span>${t('Code', 'โค้ด')}</span></button>`;
    const root = card.firstChild;
    c.run?.({ ...lib, $: q => $(q, root) });
    $('.cap', card).onclick = () => { location.hash = c.id; };
    return card;
  });
  arrange(true);
};
let columns = 0;
const arrange = force => {
  const n = Math.max(1, Math.min(4, Math.floor((wall.clientWidth + 32) / 292)));
  if (n === columns && !force) return;
  columns = n;
  const shown = cards.filter(c => !c.hidden), cols = Array.from({ length: n }, () => el('div', ''));
  wall.replaceChildren(...cols);
  for (const c of shown) cols.reduce((a, b) => b.offsetHeight < a.offsetHeight ? b : a).append(c);
};
new ResizeObserver(() => arrange()).observe(wall);

// ---------- แผ่นรายละเอียด ----------
const sheet = $('#sheet');
const openSheet = c => {
  $('#sname').textContent = c.name;
  $('#stag').textContent = c.tag;
  $('#sdesc').textContent = pick(c.desc);
  $('#scode').textContent = sourceOf(c);
  $('#sapi').replaceChildren(...c.api.flatMap(([k, en, th]) => { const dt = el('dt', ''); dt.append(el('code', k)); return [dt, el('dd', t(en, th))]; }));
  $('#sfromh').textContent = t('Principles at work', 'หลักการที่ใช้');
  $('#sfrom').replaceChildren(...c.from.map(id => { const a = el('a', '', { href: `#${id}` }); a.append(el('b', byId[id].name), el('span', pick(byId[id].desc))); return a; }));
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
};
// Safari ยังไม่รู้จัก closedby
sheet.addEventListener('click', e => { if (e.target === sheet) { const r = sheet.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) sheet.close(); } });
$('#sclose').onclick = () => sheet.close();
// ลบ hash ตอนปิด เพื่อให้กดชิ้นเดิมซ้ำแล้วเปิดได้อีก
sheet.addEventListener('close', () => { if (location.hash.startsWith('#c-')) history.replaceState(null, '', '#components'); });
let copyTimer;
$('#scopy').onclick = async () => {
  const b = $('#scopy');
  try { await navigator.clipboard.writeText($('#scode').textContent); b.textContent = t('Copied', 'คัดลอกแล้ว'); feel.pulse(b); } catch { getSelection().selectAllChildren($('#scode')); b.textContent = t('Selected, copy it yourself', 'เลือกให้แล้ว คัดลอกเองได้เลย'); }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => { b.textContent = t('Copy code', 'คัดลอกโค้ด'); }, 1600);
};

// ---------- เครื่องเล่นหลักการ ----------
let now = 'squash', on = true, timers = [], run = null, code = false;
const later = (f, ms) => timers.push(setTimeout(f, ms));
const mount = go => {
  timers.forEach(clearTimeout); timers = [];
  const s = el('div', '', { class: 'stage', id: 'stage' });
  $('#stage').replaceWith(s);
  s.hidden = code;
  run = DEMOS[now](s, on, later) ?? null;
  $('#play').disabled = !run;
  if (go) run?.();
};
const showCode = v => {
  code = v;
  $('#pcode').hidden = !v; $('#stage').hidden = v;
  $('#showcode').setAttribute('aria-expanded', String(v));
  $('#showcode').textContent = v ? t('Demo', 'เดโม') : t('Code', 'โค้ด');
};
const show = (id, go = true) => {
  const p = byId[id];
  now = id;
  $('#pname').textContent = p.name;
  $('#pdesc').textContent = pick(p.desc);
  $('#pside').textContent = { mobile: t('Mobile', 'มือถือ'), web: t('Web browser', 'เว็บบราวเซอร์'), both: t('Mobile and web', 'ทั้งมือถือและเว็บ') }[platformOf([id, p.group])];
  $('#pwhen').textContent = pick(p.when);
  linkRow($('#puse'), '', [...partOf(id).map(c => [c.name, `#${c.id}`]), [t('Source', 'ต้นทาง'), p.src]]);
  $('#pcode code').textContent = p.code;
  $('#mode').hidden = p.group === 'guide';
  for (const a of $('#index').querySelectorAll('a')) {
    const here = a.hash === `#${id}`;
    if (here) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    // เลื่อนเฉพาะในรายการ ไม่ให้ทั้งหน้าขยับ
    if (here) { const list = $('#index'), y = a.offsetTop; if (y < list.scrollTop || y > list.scrollTop + list.clientHeight - 60) list.scrollTop = y - list.clientHeight / 2; }
  }
  showCode(false);
  mount(go);
};
// กรองตามฝั่ง: ข้อที่ใช้ได้ทั้งสองฝั่งแสดงเสมอ
let side = 'all';
const fits = p => side === 'all' || ['both', side].includes(platformOf(p));
const onSide = () => PRINCIPLES.filter(fits);
const setSide = v => {
  side = v;
  $('#side').value = v;
  drawIndex();
  show(onSide().some(p => p[0] === now) ? now : PRINCIPLES.find(p => p[1] === v)[0], false);
};
$('#side').addEventListener('feel-change', e => setSide(e.detail.value));
const step = by => {
  const list = onSide(), n = list.length, id = list[(list.findIndex(p => p[0] === now) + by + n) % n][0];
  history.replaceState(null, '', `#${id}`);
  show(id);
};
$('#prev').onclick = () => step(-1);
$('#next').onclick = () => step(1);
$('#play').onclick = () => { if (code) showCode(false); run?.(); };
$('#showcode').onclick = () => showCode(!code);
$('#mode').addEventListener('feel-change', e => { on = e.detail.value === '1'; showCode(false); mount(true); });
const drawIndex = () => $('#index').replaceChildren(...GROUPS.flatMap(([g, name]) => {
  const list = onSide().filter(p => p[1] === g);
  return list.length ? [el('p', pick(name)), ...list.map(p => el('a', p[2], { href: `#${p[0]}` }))] : [];
}));

// ---------- ค้นหาและหมวด ----------
let kind = new URLSearchParams(location.search).get('type');
if (!KINDS.some(k => k[0] === kind)) kind = 'all';
const drawKinds = () => $('#kinds').replaceChildren(...[['all', ['All', 'ทั้งหมด']], ...KINDS].map(([id, name]) => {
  const chip = el('label', '', { class: 'feel-chip' }), radio = el('input', '', { type: 'radio', name: 'kind', value: id });
  radio.checked = id === kind;
  chip.append(radio, pick(name), el('small', id === 'all' ? COMPONENTS.length : COMPONENTS.filter(c => c.kind === id).length));
  return chip;
}));
$('#kinds').onchange = e => {
  kind = e.target.value;
  const url = new URL(location.href);
  if (kind === 'all') url.searchParams.delete('type'); else url.searchParams.set('type', kind);
  url.hash = '';
  history.replaceState(null, '', url); // แชร์ลิงก์ของหมวดที่กรองไว้ได้
  e.target.parentNode.scrollIntoView({ block: 'nearest', inline: 'center', behavior: feel.reducedMotion() ? 'instant' : 'smooth' });
  filter();
  for (const c of cards) if (!c.hidden) c.animate({ opacity: [0, 1] }, 220);
};
const plain = s => s.toLowerCase().replace(/[’']/g, '');
const filter = () => {
  const q = plain($('#q').value.trim()), hit = list => plain(list.join(' ')).includes(q);
  COMPONENTS.forEach((c, i) => { cards[i].hidden = (kind !== 'all' && c.kind !== kind) || !hit([c.name, c.tag, ...c.desc, ...KINDS.find(k => k[0] === c.kind)[1]]); });
  arrange(true);
  const found = PRINCIPLES.filter(p => hit([p[2], ...p[3], ...p[4]]));
  const none = $('#none');
  none.hidden = !q || (cards.some(c => !c.hidden) && !found.length);
  if (!none.hidden) linkRow(none, !found.length ? t('Nothing found. Try another word.', 'ไม่พบ ลองคำอื่น') : t('Principles:', 'หลักการ:'), found.map(p => [p[2], `#${p[0]}`]));
};
$('#q').oninput = filter;

// ---------- กล่องค้นหาทั้งเว็บ (Ctrl หรือ ⌘ + K) ----------
const palette = $('#palette');
const drawPalette = () => {
  const groups = Object.fromEntries([...KINDS, ...GROUPS]);
  palette.items = [
    ...COMPONENTS.map(c => ({ value: c.id, label: c.name, group: t('Components', 'ชิ้นส่วน'), hint: pick(groups[c.kind]), words: `${c.tag} ${c.desc.join(' ')}` })),
    ...PRINCIPLES.map(p => ({ value: p[0], label: p[2], group: t('Principles', 'หลักการ'), hint: pick(groups[p[1]]), words: `${p[3].join(' ')} ${p[4].join(' ')}` })),
  ];
};
$('#find').onclick = () => palette.show();
palette.addEventListener('feel-select', e => { if (location.hash === `#${e.detail.value}`) route(); else location.hash = e.detail.value; });

// ---------- โทนสว่างและมืด ----------
const root = document.documentElement, dark = () => root.dataset.tone === 'dark';
const toneLabel = () => { $('#tone feel-swap').toggleAttribute('on', dark()); $('#tone').setAttribute('aria-label', dark() ? t('Use light', 'ใช้โทนสว่าง') : t('Use dark', 'ใช้โทนมืด')); };
try { if (localStorage.getItem('feel-tone') === 'dark') root.dataset.tone = 'dark'; } catch { /* ไม่จำก็ยังใช้ได้ */ }
$('#tone').onclick = () => {
  root.dataset.tone = dark() ? 'light' : 'dark';
  try { localStorage.setItem('feel-tone', root.dataset.tone); } catch { /* ไม่จำก็ยังใช้ได้ */ }
  toneLabel();
};

// ---------- ภาษาและเส้นทาง ----------
const label = (q, text) => $(q).setAttribute('aria-label', text);
const draw = () => {
  const n = [COMPONENTS.length, PRINCIPLES.filter(p => p[1] !== 'guide').length];
  $('#h1').textContent = t('Small parts, made with care', 'ชิ้นส่วนเล็ก ๆ ที่ใส่ใจ');
  $('#lead').textContent = t(`${n[0]} components and the ${n[1]} principles behind them. Everything here works, so try it, then take the code.`, `${n[0]} component และ ${n[1]} หลักการเบื้องหลัง ทุกชิ้นลองกดได้จริง แล้วหยิบโค้ดไปใช้ได้เลย`);
  $('#skip').textContent = t('Skip to content', 'ข้ามไปที่เนื้อหา');
  label('#find', t('Search everything', 'ค้นหาทั้งเว็บ')); $('#find').title = 'Ctrl K, ⌘ K'; label('#kinds', t('Kind', 'หมวด')); label('.tools .feel-search__clear', t('Clear', 'ล้าง')); label('body > feel-top button', t('Back to top', 'กลับขึ้นบน'));
  palette.setAttribute('placeholder', t('Search components and principles', 'ค้นหา component และหลักการ'));
  $('#q').placeholder = t('Search', 'ค้นหา'); label('#q', t('Search components and principles', 'ค้นหา component และหลักการ'));
  const [a, b] = $('#nav').children; a.textContent = t('Components', 'ชิ้นส่วน'); b.textContent = t('Principles', 'หลักการ');
  $('#h2').textContent = t('Why they feel right', 'ทำไมถึงรู้สึกดี');
  $('#plead').textContent = t('Play each principle, then switch it off to feel the difference.', 'เล่นแต่ละหลักการ แล้วลองปิดดูว่าต่างกันแค่ไหน');
  toneLabel();
  const [all, mobile, web] = $('#side').querySelectorAll('button'); all.textContent = t('All', 'ทั้งหมด'); mobile.textContent = t('Mobile', 'มือถือ'); web.textContent = t('Web', 'เว็บ');
  label('#side', t('Platform', 'ฝั่งที่ใช้'));
  const [off, use] = $('#mode').querySelectorAll('button'); off.textContent = t('Without', 'ไม่ใช้'); use.textContent = t('With', 'ใช้');
  label('#mode', t('Compare', 'เปรียบเทียบ')); label('#prev', t('Previous principle', 'หลักการก่อนหน้า')); label('#next', t('Next principle', 'หลักการถัดไป')); label('#play', t('Play demo', 'เล่นเดโม')); label('#sclose', t('Close', 'ปิด'));
  $('#scopy').textContent = t('Copy code', 'คัดลอกโค้ด');
  $('#foot').textContent = t('Names, prices and data in the demos are made up.', 'ชื่อ ราคา และข้อมูลในเดโมเป็นตัวอย่างสมมติ');
  $('#lang').value = getLang();
  drawIndex(); drawKinds(); drawPalette(); drawWall(); filter();
};
$('#lang').addEventListener('feel-change', e => { setLang(e.detail.value); draw(); show(now, false); });

const route = () => {
  const id = location.hash.slice(1), c = COMPONENTS.find(v => v.id === id);
  if (c) return openSheet(c);
  if (sheet.open) sheet.close();
  if (byId[id]) { if (!fits([id, byId[id].group])) setSide('all'); $('.panel').scrollIntoView({ behavior: 'instant' }); show(id); }
};
addEventListener('hashchange', route);
// ปุ่มกลับขึ้นบนหลบไปเมื่อเครื่องเล่นหลักการอยู่บนจอ ไม่ให้ทับปุ่มควบคุม
new IntersectionObserver(([e]) => { $('body > feel-top').hidden = e.isIntersecting; }).observe($('.view'));
draw();
show(now, false);
route();
