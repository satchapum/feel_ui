import * as feel from '../src/index.js';
import { COMPONENTS, KINDS, pageOf, sourceOf } from './components.js';
import { DEMOS as SHARED } from './demos.js';
import { MORE_DEMOS } from './demos-more.js';
import { PLATFORM_DEMOS } from './demos-platform.js';
import { getLang, setLang, t, translate, word } from './i18n.js';
import { madeFor, nativeOf } from './platforms.js';
import { applyHtml, controlsOf, cssOf, drawPanel, optionsOf, shuffle } from './tune.js';
import { GROUPS, platformOf, PRINCIPLES } from './principles.js';
import { SITES } from './sites.js';

const $ = (q, e = document) => e.querySelector(q), root = document.documentElement;
const pick = pair => getLang() === 'th' ? pair[1] : pair[0];
const el = (tag, text, attrs = {}) => { const e = document.createElement(tag); e.textContent = text; for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
const DEMOS = { ...SHARED, ...PLATFORM_DEMOS, ...MORE_DEMOS };
const byId = Object.fromEntries(PRINCIPLES.map(([id, group, name, desc, when, code, src]) => [id, { id, group, name, desc, when, code, src }]));
/** ชื่อฝั่ง ใช้กับทั้งป้ายของ component และหลักการ */
const sideName = v => ({ app: t('Native app', 'Native app'), web: t('Web', 'เว็บ'), both: t('Web and app', 'เว็บและแอป') })[v];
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
const tuned = {}; // ค่าที่ผู้ชมปรับ แยกตาม id ของ component อยู่จนกว่าจะปิดหน้า
/** วาดเดโมใหม่ตามค่าที่ปรับ ตรงกับโค้ดที่คัดลอกเสมอ */
const drawDemo = (c, demo) => {
  const controls = controlsOf(c.id), state = tuned[c.id] ??= {};
  demo.innerHTML = applyHtml(translate(c.html), controls, state);
  paint(demo, controls, state);
  c.run?.({ ...lib, $: q => $(q, demo), opt: optionsOf(controls, state) });
};
/** ค่าที่เป็น CSS ใส่ทับได้เลย ไม่ต้องสร้างเดโมใหม่ */
const paint = (demo, controls, state) => {
  for (const [on, style] of cssOf(controls, state)) for (const e of demo.querySelectorAll(on)) for (const [k, v] of Object.entries(style)) e.style.setProperty(k, v);
};
const openPanel = (c, card) => {
  const box = $('.tune', card), demo = $('.demo', card), controls = controlsOf(c.id);
  const draw = () => drawPanel(box, c.id, controls, tuned[c.id], {
    // มุมโค้งเริ่มจากค่าที่ธีมตั้งไว้
    read: k => k.live ? Math.min(k.max, parseFloat(getComputedStyle(root).getPropertyValue('--feel-pill')) || 0) : undefined,
    onChange: (k, v) => { tuned[c.id][k.key] = v; mark(c, card); if (k.css) paint(demo, controls, tuned[c.id]); else drawDemo(c, demo); },
    onReset: () => { tuned[c.id] = {}; again(); },
    onShuffle: () => { tuned[c.id] = { ...tuned[c.id], ...shuffle(controls) }; again(); },
  });
  const again = () => { const at = document.activeElement?.classList.contains('reset') ? 0 : [...box.querySelectorAll('button')].indexOf(document.activeElement); mark(c, card); drawDemo(c, demo); draw(); if (at >= 0) $('.row button', box).focus({ preventScroll: true }); };
  draw();
};
const mark = (c, card) => card.toggleAttribute('data-tuned', Object.keys(tuned[c.id]).length > 0);
const togglePanel = (c, card, button) => {
  const box = $('.tune', card), open = box.hidden;
  button.setAttribute('aria-expanded', String(open));
  if (open) { openPanel(c, card); box.hidden = false; if (!feel.reducedMotion()) box.animate({ height: ['0px', `${box.offsetHeight}px`], paddingBlock: ['0px', getComputedStyle(box).paddingBlock], opacity: [0, 1] }, { duration: 260, easing: feel.ease.out }); } else box.hidden = true;
};
const drawWall = () => {
  cards = COMPONENTS.map(c => {
    const card = el('article', '', { id: c.id });
    card.toggleAttribute('data-wide', c.kind === 'page');
    card.innerHTML = `<div class="demo"></div><div class="cap"><div><b>${c.name}</b><small class="for">${sideName(madeFor(c.id))}</small></div><button class="adjust" aria-expanded="false" aria-label="${t('Adjust', 'ปรับแต่ง')}: ${c.name}">${t('Adjust', 'ปรับแต่ง')}</button><button class="getcode" aria-haspopup="dialog" aria-label="${t('Code', 'โค้ด')}: ${c.name}">${t('Code', 'โค้ด')}</button></div><div class="tune" hidden></div>`;
    drawDemo(c, card.firstChild);
    mark(c, card);
    $('.adjust', card).onclick = e => togglePanel(c, card, e.currentTarget);
    $('.getcode', card).onclick = () => { location.hash = c.id; };
    return card;
  });
  arrange(true);
};
let columns = '';
/** ส่วนของหน้าเว็บต้องการที่กว้าง จึงแยกไปวางไม่เกินสองคอลัมน์ ชิ้นเล็กวางได้ถึงสาม */
const arrange = force => {
  const fit = (min, max) => Math.max(1, Math.min(max, Math.floor((wall.clientWidth + 20) / min))), small = fit(340, 3), wide = fit(500, 2);
  if (`${small} ${wide}` === columns && !force) return;
  columns = `${small} ${wide}`;
  const site = SITES.find(s => s.id === build), order = site ? [...site.page, ...site.also] : null;
  const shown = cards.filter(c => !c.hidden).sort((a, b) => order ? order.indexOf(a.id) - order.indexOf(b.id) : 0);
  const parts = shown.filter(c => !c.hasAttribute('data-wide')), pages = shown.filter(c => c.hasAttribute('data-wide'));
  const block = (list, n, name) => {
    if (!list.length) return [];
    const cols = Array.from({ length: n }, () => el('div', '')), box = el('div', '', { class: 'cols' });
    box.append(...cols);
    return [[...(parts.length && pages.length ? [el('h2', name, { class: 'part' })] : []), box], () => { for (const c of list) cols.reduce((a, b) => b.offsetHeight < a.offsetHeight ? b : a).append(c); }];
  };
  const blocks = [block(parts, small, t('Small parts', 'ชิ้นเล็ก')), block(pages, wide, t('Page sections', 'ส่วนของหน้าเว็บ'))];
  if (site) blocks.reverse();
  wall.replaceChildren(...blocks.flatMap(b => b[0] ?? []));
  for (const b of blocks) b[1]?.();
};
new ResizeObserver(() => arrange()).observe(wall);

// ---------- แผ่นรายละเอียด ----------
const sheet = $('#sheet');
/** ชื่อของชิ้นเดียวกันบน iOS และ Android เพราะโค้ดในเว็บนี้ใช้กับเว็บเท่านั้น */
const drawNative = c => {
  const box = $('#snative'), names = nativeOf(c.id);
  box.hidden = madeFor(c.id) === 'web';
  if (box.hidden) return;
  const list = el('dl', '');
  if (names) ['iOS, SwiftUI', 'Android, Compose'].forEach((os, i) => { const dd = el('dd', ''); dd.append(names[i] ? el('code', names[i]) : t('Not built in', 'ไม่มีให้สำเร็จรูป')); list.append(el('dt', os), dd); });
  box.replaceChildren(el('h3', t('In a native app', 'ใน native app')), el('p', names ? t('The code above is for the web. The closest native parts are:', 'โค้ดด้านบนใช้กับเว็บ ส่วนใน native app ตัวที่ใกล้เคียงคือ') : t('The code above is for the web. iOS and Android have no ready-made part, so build your own from this idea.', 'โค้ดด้านบนใช้กับเว็บ ส่วน iOS และ Android ไม่มีให้สำเร็จรูป ใช้แนวคิดนี้ไปสร้างเองได้'), { class: 'soft' }), ...(names ? [list] : []));
};
const openSheet = c => {
  $('#sname').textContent = c.name;
  $('#stag').textContent = c.tag;
  $('#sside').textContent = sideName(madeFor(c.id));
  drawNative(c);
  $('#sdesc').textContent = pick(c.desc);
  $('#scode').textContent = sourceOf(c, tuned[c.id]);
  const look = LOOKS.find(l => l[0] === getLook());
  $('#slook').hidden = look[0] === 'clear';
  $('#slook').replaceChildren(t(`You are viewing the ${look[1]} theme. To get the same look, load feel-ui/themes.css and write `, `ตอนนี้กำลังดูในธีม ${look[2]} ถ้าอยากได้หน้าตาเดียวกัน ให้โหลด feel-ui/themes.css แล้วเขียน `), el('code', `<html data-look="${look[0]}">`));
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
  $('#pside').textContent = sideName(platformOf([id, p.group]));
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
/** เก็บตัวกรองไว้ในที่อยู่ ให้แชร์ลิงก์ได้ */
const remember = (key, v) => {
  const url = new URL(location.href);
  if (v === 'all') url.searchParams.delete(key); else url.searchParams.set(key, v);
  if (url.href !== location.href) history.replaceState(null, '', url);
};
// กรองตามฝั่ง: ข้อที่ใช้ได้ทั้งสองฝั่งแสดงเสมอ
let side = new URLSearchParams(location.search).get('for');
if (side !== 'web' && side !== 'app') side = 'all';
const fits = p => side === 'all' || ['both', side].includes(platformOf(p));
const onSide = () => PRINCIPLES.filter(fits);
const setSide = v => {
  side = v;
  $('#side').value = $('#for').value = v;
  remember('for', v);
  drawKinds(); // จำนวนในแต่ละหมวดเปลี่ยนตามฝั่ง
  filter();
  drawIndex();
  show(onSide().some(p => p[0] === now) ? now : PRINCIPLES.find(p => p[1] === (v === 'app' ? 'mobile' : v))[0], false);
};
for (const q of ['#side', '#for']) $(q).addEventListener('feel-change', e => setSide(e.detail.value));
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
let build = new URLSearchParams(location.search).get('build');
if (!SITES.some(s => s.id === build)) build = 'all';
const forSite = c => { const s = SITES.find(v => v.id === build); return !s || s.page.includes(c.id) || s.also.includes(c.id); };
const here = c => forSite(c) && (side === 'all' || ['both', side].includes(madeFor(c.id)));
const drawKinds = () => $('#kinds').replaceChildren(...[['all', ['All', 'ทั้งหมด']], ...KINDS].map(([id, name]) => {
  const chip = el('label', '', { class: 'feel-chip' }), radio = el('input', '', { type: 'radio', name: 'kind', value: id });
  radio.checked = id === kind;
  chip.append(radio, pick(name), el('small', COMPONENTS.filter(c => (id === 'all' || c.kind === id) && here(c)).length));
  return chip;
}));
$('#kinds').onchange = e => {
  kind = e.target.value;
  remember('type', kind);
  e.target.parentNode.scrollIntoView({ block: 'nearest', inline: 'center', behavior: feel.reducedMotion() ? 'instant' : 'smooth' });
  filter();
  for (const c of cards) if (!c.hidden) c.animate({ opacity: [0, 1] }, 220);
};
// ---------- ประเภทเว็บที่จะทำ ----------
const drawBuild = () => {
  const site = SITES.find(s => s.id === build), box = $('#build');
  box.hidden = !site;
  if (!site) return;
  $('#buildtext').textContent = t(`${site.page.length} parts in order make a whole page. ${site.also.length} more often come in handy.`, `${site.page.length} ชิ้นต่อกันตามลำดับเป็นหนึ่งหน้า และอีก ${site.also.length} ชิ้นที่มักได้ใช้`);
  $('#seepage').textContent = t('See the whole page', 'ดูทั้งหน้า');
};
const drawSites = () => $('#sites').replaceChildren(el('b', t('Building a', 'กำลังทำ')), ...[{ id: 'all', name: ['Anything', 'อะไรก็ได้'] }, ...SITES].map(({ id, name }) => {
  const chip = el('label', '', { class: 'feel-chip' }), radio = el('input', '', { type: 'radio', name: 'site', value: id });
  radio.checked = id === build;
  chip.append(radio, pick(name));
  return chip;
}));
$('#sites').onchange = e => {
  build = e.target.value;
  remember('build', build);
  kind = 'all'; remember('type', kind); // หมวดที่เลือกไว้อาจไม่มีในเว็บประเภทนี้
  drawKinds(); drawBuild(); filter();
  for (const c of cards) if (!c.hidden) c.animate({ opacity: [0, 1] }, 220);
};
const preview = $('#page');
const pageCode = live => {
  const site = SITES.find(s => s.id === build), home = new URL('.', location.href.split(/[?#]/)[0]).href;
  // ตัวอย่างในหน้านี้ใช้ไฟล์ที่มีเลขเวอร์ชันชุดเดียวกับเว็บ ส่วนโค้ดที่คัดลอกใช้ที่อยู่ธรรมดา
  const map = live && JSON.parse($('script[type=importmap]').textContent.trim());
  const full = map && { imports: Object.fromEntries(Object.entries(map.imports).map(([k, v]) => [new URL(k, home).href, new URL(v, home).href])), main: new URL(map.imports['./src/index.js'], home).href };
  return pageOf(site.page.map(id => COMPONENTS.find(c => c.id === id)), { title: pick(site.name), lang: getLang(), look: getLook(), theme: getComputedStyle(root).colorScheme === 'dark' ? 'dark' : 'light', home, tuned, ...(full && { map: full }) });
};
$('#seepage').onclick = () => {
  const frame = el('iframe', '', { title: t('Page preview', 'ตัวอย่างหน้าเว็บ') });
  // ลิงก์ในตัวอย่างไม่มีปลายทางจริง
  frame.srcdoc = pageCode(true).replace('</body>', '<script>addEventListener("click", e => { if (e.target.closest("a")) e.preventDefault(); })</script></body>');
  $('#pageframe').replaceChildren(frame);
  $('#pagename').textContent = pick(SITES.find(s => s.id === build).name);
  $('#pagecopy').textContent = t('Copy page', 'คัดลอกทั้งหน้า');
  preview.showModal();
};
$('#pageclose').onclick = () => preview.close();
preview.addEventListener('close', () => $('#pageframe').replaceChildren());
$('#pagewidth').addEventListener('feel-change', e => preview.toggleAttribute('data-phone', e.detail.value === 'phone'));
$('#pagecopy').onclick = async () => {
  try { await navigator.clipboard.writeText(pageCode(false)); $('#pagecopy').textContent = t('Copied', 'คัดลอกแล้ว'); feel.pulse($('#pagecopy')); } catch { $('#pagecopy').textContent = t('Copying is blocked here', 'หน้านี้คัดลอกไม่ได้'); }
};
const plain = s => s.toLowerCase().replace(/[’']/g, '');
const filter = () => {
  const q = plain($('#q').value.trim()), hit = list => plain(list.join(' ')).includes(q);
  COMPONENTS.forEach((c, i) => { cards[i].hidden = (kind !== 'all' && c.kind !== kind) || !here(c) || !hit([c.name, c.tag, ...c.desc, ...KINDS.find(k => k[0] === c.kind)[1]]); });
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
    ...SITES.map(s => ({ value: `build:${s.id}`, label: pick(s.name), group: t('Websites', 'ประเภทเว็บ'), words: s.name.join(' ') })),
    ...LOOKS.map(([id, en, th]) => ({ value: `look:${id}`, label: t(`${en} theme`, `ธีม${th}`), group: t('Themes', 'ธีม'), words: `theme ธีม ${en} ${th}` })),
    ...PRINCIPLES.map(p => ({ value: p[0], label: p[2], group: t('Principles', 'หลักการ'), hint: pick(groups[p[1]]), words: `${p[3].join(' ')} ${p[4].join(' ')}` })),
  ];
};
$('#find').onclick = () => palette.show();
palette.addEventListener('feel-select', e => { if (e.detail.value.startsWith('build:')) { $(`#sites [value=${e.detail.value.slice(6)}]`).click(); $('#sites').scrollIntoView({ block: 'center' }); } else if (e.detail.value.startsWith('look:')) setLook(e.detail.value.slice(5)); else if (location.hash === `#${e.detail.value}`) route(); else location.hash = e.detail.value; });

// ---------- ธีมของทั้งเว็บ ----------
const LOOKS = [['clear', 'Clear', 'ใส', '#126ad8'], ['glass', 'Liquid Glass', 'กระจกเหลว', 'linear-gradient(135deg, #7cc4ff, #ff9fc0 55%, #ffc182)'], ['moss', 'Moss', 'มอส', '#2f6b45'], ['clay', 'Clay', 'ดินเผา', '#ad4526'], ['dusk', 'Dusk', 'พลบค่ำ', '#5b4bc4'], ['bloom', 'Bloom', 'ดอกไม้', '#be2e60'], ['ink', 'Ink', 'หมึก', 'light-dark(#111, #f5f5f5)']];
const getLook = () => root.dataset.look ?? 'clear';
// ธีมกระจกต้องใช้สคริปต์ช่วยหักเหแสง เปิดเฉพาะตอนใช้ธีมนี้
let solid;
const melt = () => { solid?.(); solid = getLook() === 'glass' ? feel.liquidGlass() : null; };
const setLook = (id, from) => {
  if (id === getLook()) return;
  feel.switchTheme(() => {
    if (id === 'clear') delete root.dataset.look; else root.dataset.look = id;
    melt();
    const input = $(`#looks [value=${id}]`);
    input.checked = true;
    remember('look', id === 'clear' ? 'all' : id);
    try { localStorage.setItem('feel-look', id); } catch { /* ไม่จำก็ยังใช้ได้ */ }
    // แผงที่เปิดอยู่ต้องแสดงค่ามุมโค้งของธีมใหม่
    COMPONENTS.forEach((c, i) => { if (!$('.tune', cards[i]).hidden) openPanel(c, cards[i]); });
  }, { from });
};
const drawLooks = () => $('#looks').replaceChildren(el('b', t('Theme', 'ธีม')), ...LOOKS.map(([id, en, th, dot]) => {
  const chip = el('label', '', { class: 'feel-chip' }), radio = el('input', '', { type: 'radio', name: 'look', value: id });
  radio.checked = id === getLook();
  radio.onchange = () => setLook(id, chip);
  chip.append(radio, el('i', '', { style: `background:${dot}` }), t(en, th));
  return chip;
}));

// ---------- ภาษาและเส้นทาง ----------
const label = (q, text) => $(q).setAttribute('aria-label', text);
const draw = () => {
  const n = [COMPONENTS.length, PRINCIPLES.filter(p => p[1] !== 'guide').length];
  $('#h1').textContent = t('Small parts, made with care', 'ชิ้นส่วนเล็ก ๆ ที่ใส่ใจ');
  $('#lead').textContent = t(`${n[0]} components and the ${n[1]} principles behind them. Everything here works, so try it, then take the code.`, `${n[0]} component และ ${n[1]} หลักการเบื้องหลัง ทุกชิ้นลองกดได้จริง แล้วหยิบโค้ดไปใช้ได้เลย`);
  $('#skip').textContent = t('Skip to content', 'ข้ามไปที่เนื้อหา');
  label('#find', t('Search everything', 'ค้นหาทั้งเว็บ')); $('#find').title = 'Ctrl K, ⌘ K'; label('#kinds', t('Kind', 'หมวด')); label('#looks', t('Theme', 'ธีม')); label('#sites', t('What you are building', 'เว็บที่กำลังทำ')); label('#pageclose', t('Close', 'ปิด')); label('#pagewidth', t('Width', 'ความกว้าง'));
  { const [wide, phone] = $('#pagewidth').querySelectorAll('button'); wide.textContent = t('Desktop', 'จอใหญ่'); phone.textContent = t('Phone', 'มือถือ'); } label('.tools .feel-search__clear', t('Clear', 'ล้าง')); label('body > feel-top button', t('Back to top', 'กลับขึ้นบน'));
  palette.setAttribute('placeholder', t('Search components and principles', 'ค้นหา component และหลักการ'));
  $('#q').placeholder = t('Search', 'ค้นหา'); label('#q', t('Search components and principles', 'ค้นหา component และหลักการ'));
  const [a, b] = $('#nav').children; a.textContent = t('Components', 'ชิ้นส่วน'); b.textContent = t('Principles', 'หลักการ');
  $('#h2').textContent = t('Why they feel right', 'ทำไมถึงรู้สึกดี');
  $('#plead').textContent = t('Play each principle, then switch it off to feel the difference.', 'เล่นแต่ละหลักการ แล้วลองปิดดูว่าต่างกันแค่ไหน');
  for (const q of ['#side', '#for']) {
    const [all, web, app] = $(q).querySelectorAll('button'); all.textContent = t('All', 'ทั้งหมด'); web.textContent = sideName('web'); app.textContent = sideName('app');
    label(q, t('Made for', 'สำหรับ')); $(q).value = side;
  }
  const [off, use] = $('#mode').querySelectorAll('button'); off.textContent = t('Without', 'ไม่ใช้'); use.textContent = t('With', 'ใช้');
  label('#mode', t('Compare', 'เปรียบเทียบ')); label('#prev', t('Previous principle', 'หลักการก่อนหน้า')); label('#next', t('Next principle', 'หลักการถัดไป')); label('#play', t('Play demo', 'เล่นเดโม')); label('#sclose', t('Close', 'ปิด'));
  $('#scopy').textContent = t('Copy code', 'คัดลอกโค้ด');
  $('#foot').textContent = t('Names, prices and data in the demos are made up.', 'ชื่อ ราคา และข้อมูลในเดโมเป็นตัวอย่างสมมติ');
  $('#lang').value = getLang();
  drawLooks(); drawSites(); drawBuild(); drawIndex(); drawKinds(); drawPalette(); drawWall(); filter();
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
melt();
