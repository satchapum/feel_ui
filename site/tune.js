// ตัวปรับของแต่ละ component: ปรับแล้วทั้งเดโมและโค้ดที่คัดลอกเปลี่ยนตามกัน
import { t, word } from './i18n.js';

const PRESETS = [['#126ad8', 'Blue', 'น้ำเงิน'], ['#2f6b45', 'Moss', 'เขียว'], ['#ad4526', 'Clay', 'ดินเผา'], ['#5b4bc4', 'Dusk', 'ม่วง'], ['#be2e60', 'Bloom', 'ชมพู'], ['#8a5c00', 'Honey', 'น้ำผึ้ง']];

/** สีตัวหนังสือที่อ่านออกบนสีพื้นนั้น */
const onColour = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? '#1c1c1a' : '#fff';
};
const themed = v => ({ '--feel-primary': v, '--feel-on-primary': onColour(v), '--feel-accent': `light-dark(${v}, color-mix(in oklab, ${v} 55%, white))` });

// ---------- ชนิดของตัวปรับ: on คือ element ที่ถูกปรับ เป็นชื่อ tag หรือ .class ----------
const colour = (on, name, label = ['Colour', 'สี']) => ({ key: `colour${name ?? ''}`, type: 'colour', label, on, css: v => name ? { [name]: v } : themed(v) });
const corners = (on, max = 32) => ({ key: 'corners', type: 'range', label: ['Corners', 'มุมโค้ง'], on, min: 0, max, step: 1, unit: 'px', live: '--feel-radius', css: v => ({ '--feel-radius': `${v}px`, '--feel-pill': `${v}px` }) });
const speed = on => ({ key: 'speed', type: 'range', label: ['Speed', 'ความเร็ว'], on, min: 0.25, max: 2, step: 0.25, def: 1, unit: '×', css: v => ({ '--feel-time': String(Number((1 / v).toFixed(2))) }) });
const size = (on, max = 1.6) => ({ key: 'size', type: 'range', label: ['Size', 'ขนาด'], on, min: 0.8, max, step: 0.1, def: 1, unit: '×', css: v => ({ zoom: String(v) }) });
const length = (on, name, label, min, max, def, step = 1) => ({ key: name, type: 'range', label, on, min, max, step, def, unit: 'px', css: v => ({ [name]: `${v}px` }) });
const number = (on, attr, label, min, max, def, step = 1, unit = '') => ({ key: attr, type: 'range', label, on, attr, min, max, step, def, unit });
const option = (key, label, min, max, def, step = 1, unit = ' ms') => ({ key, type: 'range', label, min, max, step, def, unit, opt: true });
const choose = (on, attr, label, list, def) => ({ key: attr, type: 'choice', label, on, attr, list, def });
const toggle = (on, attr, label, def, value = true) => ({ key: attr, type: 'switch', label, on, attr, def, value });
const words = (from, label = ['Text', 'ข้อความ']) => ({ key: 'text', type: 'text', label, from, def: from });
const wordsIn = (on, attr, def, label = ['Text', 'ข้อความ']) => ({ key: attr, type: 'text', label, on, attr, def });

const VALUE = ['Value', 'ค่า'], MOST = ['Most', 'มากสุด'], THICK = ['Thickness', 'ความหนา'];
const thick = on => length(on, '--feel-thick', THICK, 2, 18, 6);
const align = on => choose(on, 'align', ['Opens from', 'ชิดด้าน'], [['start', 'Left', 'ซ้าย'], ['center', 'Middle', 'กลาง'], ['end', 'Right', 'ขวา']], 'start');

/** ตัวปรับของแต่ละชิ้น เรียงจากที่น่าลองที่สุด */
export const TUNE = {
  sidebar: ['feel-segmented', on => [colour(on), corners(on), speed(on)]],
  range: ['feel-range', on => [colour(on), number('input', 'value', VALUE, 0, 100, 42), thick(on), wordsIn(on, 'unit', '%', ['Unit', 'หน่วย'])]],
  code: ['feel-code', on => [colour(on), corners(on, 24), number(on, 'length', ['Digits', 'จำนวนหลัก'], 4, 7, 6)]],
  ring: ['feel-ring', on => [number(on, 'value', VALUE, 0, 100, 71), colour(on), size(on)]],
  button: ['.feel-btn', on => [words('Save changes'), colour(on), corners(on), size(on), speed(on)]],
  segmented: ['feel-segmented', on => [colour(on), corners(on), speed(on)]],
  submit: ['feel-submit', on => [colour(on), corners(on), option('wait', ['Waiting time', 'เวลารอ'], 300, 4000, 1300, 100), wordsIn(on, 'done-label', 'Ordered', ['Done text', 'ข้อความเมื่อเสร็จ']), speed(on)]],
  calendar: ['feel-calendar', on => [colour(on), corners(on), speed(on)]],
  carousel: ['feel-carousel', on => [corners(on), { key: 'shape', type: 'choice', label: ['Shape', 'สัดส่วน'], on: 'feel-carousel [data-track] > *', list: [['3 / 2', '3:2', '3:2'], ['1', '1:1', '1:1'], ['16 / 9', '16:9', '16:9']], def: '3 / 2', css: v => ({ 'aspect-ratio': v }) }]],
  switch: ['.feel-switch', on => [colour(on, '--feel-on'), corners(on), size(on), speed(on)]],
  check: ['.feel-check', on => [colour(on), corners(on, 26), size(on), speed(on)]],
  menu: ['feel-menu', on => [choose(on, 'align', ['Opens from', 'ชิดด้าน'], [['start', 'Left', 'ซ้าย'], ['end', 'Right', 'ขวา']], 'start'), corners(on), speed(on)]],
  table: ['feel-table', on => [length('feel-table td', 'padding-block', ['Row space', 'ระยะแถว'], 4, 22, 11), corners(on), speed(on)]],
  stepper: ['feel-stepper', on => [number(on, 'max', MOST, 4, 20, 9), corners(on), size(on), speed(on)]],
  hold: ['feel-hold', on => [number(on, 'duration', ['Hold time', 'เวลากดค้าง'], 500, 4000, 1500, 250, ' ms'), colour(on, '--feel-danger'), corners(on), words('Hold to delete')]],
  tabbar: ['feel-segmented', on => [length('.feel-glass', '--blur', ['Blur', 'ความเบลอ'], 0, 40, 16), corners(on), speed(on)]],
  toast: ['', () => [option('duration', ['Time on screen', 'เวลาแสดง'], 1500, 10000, 5000, 500), { key: 'message', type: 'text', label: ['Text', 'ข้อความ'], def: 'File deleted', opt: true }]],
  accordion: ['.feel-accordion', on => [toggle(on, 'name', ['One at a time', 'เปิดทีละข้อ'], true, 'faq'), corners(on), speed(on)]],
  number: ['feel-number', on => [choose(on, 'currency', ['Currency', 'สกุลเงิน'], [['THB', 'THB', 'THB'], ['USD', 'USD', 'USD'], ['EUR', 'EUR', 'EUR']], 'THB'), number(on, 'decimals', ['Decimals', 'ทศนิยม'], 0, 2, 0), size(on), speed(on)]],
  upload: ['feel-upload', on => [colour(on), corners(on), toggle('input', 'multiple', ['Many files', 'หลายไฟล์'], true), words('Drop files to upload')]],
  steps: ['feel-steps', on => [number(on, 'max', ['Steps', 'จำนวนขั้น'], 2, 10, 4), colour(on), thick(on), speed(on)]],
  pages: ['feel-pages', on => [number(on, 'total', ['Pages', 'จำนวนหน้า'], 5, 40, 12), colour(on), corners(on, 24)]],
  expand: ['.feel-expanded', () => [option('duration', ['Time', 'เวลา'], 150, 1200, 400, 50), length('.feel-expanded', 'border-radius', ['Corners', 'มุมโค้ง'], 0, 40, 24)]],
  like: ['feel-like', on => [colour(on, '--feel-like'), words('Like'), corners(on), size(on), speed(on)]],
  field: ['feel-field', on => [wordsIn(on, 'error', 'Enter all 4 digits', ['Message', 'ข้อความเตือน']), colour(on, '--feel-danger-text'), corners(on, 24), speed(on)]],
  countdown: ['feel-countdown', on => [number(on, 'seconds', ['Time left', 'เวลาที่เหลือ'], 10, 36000, 8070, 10, ' s'), colour(on), corners(on, 28), size(on, 1.4)]],
  tags: ['feel-tags', on => [colour(on), corners(on), wordsIn(on, 'value', 'Quiet,Lakeside', ['Tags', 'แท็ก'])]],
  dialog: ['.feel-dialog', on => [corners(on), speed(on), words('Delete this album?')]],
  sheet: ['.feel-sheet', on => [corners(on), speed(on), length('.feel-sheet', 'width', ['Width', 'ความกว้าง'], 280, 640, 440, 20)]],
  avatars: ['.feel-avatars', on => [length(on, '--feel-overlap', ['Overlap', 'ระยะซ้อน'], -8, 26, 10), size(on), speed(on)]],
  copy: ['feel-copy', on => [words('npm i github:satchapum/feel_ui'), corners(on), speed(on)]],
  swap: ['.feel-btn', on => [size(on), corners(on), speed(on)]],
  progress: ['.feel-progress', on => [colour(on), thick(on), speed(on)]],
  skeleton: ['.feel-skeleton', on => [corners(on), speed(on)]],
  tilt: ['feel-tilt', on => [number(on, 'max', ['Most tilt', 'เอียงสุด'], 2, 35, 14, 1, '°'), speed(on)]],
  drag: ['.knob', on => [option('stretch', ['Stretch', 'ระยะยืด'], 10, 300, 120, 10, 'px'), corners(on), speed(on)]],
  stagger: ['.todo', () => [option('gap', ['Gap', 'ระยะห่างเวลา'], 0, 300, 70, 10), option('duration', ['Time', 'เวลา'], 100, 1200, 350, 50), option('distance', ['Distance', 'ระยะเลื่อน'], 0, 80, 16, 2, 'px')]],
  motion: ['.target', on => [speed(on), option('size', ['Pulse size', 'ขนาดวงแหวน'], 6, 60, 20, 2, 'px'), option('count', ['Sparks', 'จำนวนประกาย'], 4, 24, 8, 1, ''), corners(on)]],
  tabs: ['feel-tabs', on => [colour(on), speed(on)]],
  combobox: ['feel-combobox', on => [colour(on), corners(on, 24), wordsIn('input', 'placeholder', 'Try “chi”', ['Hint', 'คำใบ้'])]],
  rating: ['feel-rating', on => [number(on, 'value', VALUE, 0, 5, 3), number(on, 'max', ['Stars', 'จำนวนดาว'], 3, 7, 5), colour(on, '--feel-star'), size(on, 1.2)]],
  theme: ['feel-theme', on => [number(on, 'duration', ['Time', 'เวลา'], 200, 2000, 650, 50, ' ms'), corners(on)]],
  add: ['feel-add', on => [number(on, 'max', MOST, 1, 20, 9), colour(on), corners(on), words('Add to cart'), speed(on)]],
  choice: ['.feel-choice', on => [colour(on), corners(on), speed(on)]],
  swipe: ['feel-swipe', on => [colour(on, '--feel-danger', ['Delete colour', 'สีปุ่มลบ']), corners(on), speed(on)]],
  search: ['feel-search', on => [corners(on, 24), colour(on), wordsIn('input', 'placeholder', 'Search trips', ['Hint', 'คำใบ้'])]],
  alert: ['feel-alert', on => [choose(on, 'tone', ['Tone', 'น้ำเสียง'], [['info', 'Info', 'ข้อมูล'], ['good', 'Good', 'ดี'], ['warn', 'Warn', 'ระวัง'], ['bad', 'Bad', 'แย่']], 'warn'), toggle(on, 'closable', ['Can be closed', 'ปิดได้'], true), corners(on), words('Heavy rain on Saturday. Pack a jacket.')]],
  reorder: ['feel-reorder', on => [corners(on), speed(on)]],
  tip: ['feel-tip', on => [corners(on, 28), speed(on)]],
  chips: ['.feel-chip', on => [colour(on), corners(on, 24), speed(on)]],
  compare: ['feel-compare', on => [number(on, 'value', VALUE, 0, 100, 50, 1, '%'), corners(on), speed(on)]],
  password: ['feel-password', on => [number(on, 'min', ['Shortest', 'สั้นสุด'], 4, 20, 8), colour(on), corners(on, 24), thick(on)]],
  timeline: ['.feel-timeline', on => [colour(on), speed(on)]],
  popover: ['feel-popover', on => [{ ...align(on), def: 'center' }, colour(on), corners(on), speed(on)]],
  wizard: ['feel-wizard', on => [colour(on), corners(on, 24), wordsIn(on, 'done-label', 'Book', ['Last button', 'ปุ่มสุดท้าย']), speed(on)]],
  dual: ['feel-dual', on => [colour(on), number(on, 'step', ['Step', 'ขยับทีละ'], 50, 1000, 100, 50), thick(on), wordsIn(on, 'prefix', '฿', ['Before number', 'หน้าตัวเลข'])]],
  status: ['.feel-status', on => [{ ...choose(on, 'data-tone', ['Tone', 'น้ำเสียง'], [['good', 'Good', 'ดี'], ['warn', 'Warn', 'ระวัง'], ['bad', 'Bad', 'แย่']], 'good'), one: true }, { ...toggle(on, 'data-live', ['Pulses', 'กะพริบ'], true), one: true }, { ...words('Live') }, size(on, 1.3), speed(on)]],
  tree: ['.feel-tree', on => [length(on, '--feel-indent', ['Indent', 'ระยะย่อหน้า'], 18, 48, 26), corners(on), speed(on)]],
  palette: ['feel-palette', on => [corners(on), colour(on), wordsIn(on, 'placeholder', 'What do you need?', ['Hint', 'คำใบ้'])]],
  grow: ['feel-grow', on => [number('textarea', 'maxlength', ['Longest', 'ยาวสุด'], 20, 300, 80, 10), colour(on), corners(on, 24), speed(on)]],
  empty: ['.feel-empty', on => [words('No trips yet'), colour(on), corners(on), speed(on)]],
  swatches: ['.feel-swatches', on => [length(on, 'gap', ['Gap', 'ระยะห่าง'], 0, 24, 6), size(on, 1.4), speed(on)]],
  crumbs: ['.feel-crumbs', on => [size(on, 1.4), speed(on)]],
  more: ['feel-more', on => [number(on, 'lines', ['Lines', 'จำนวนบรรทัด'], 1, 4, 2), colour(on), speed(on)]],
  select: ['.feel-select', on => [colour(on), corners(on, 24), speed(on)]],
  typing: ['.feel-typing', on => [speed(on), size(on)]],
  lens: ['feel-lens', on => [number(on, 'size', ['Size', 'ขนาด'], 70, 200, 130, 5, 'px'), number(on, 'bend', ['Bend', 'การหักเห'], 0, 150, 100, 5, '%'), length(on, '--feel-frost', ['Frost', 'ความฝ้า'], 0, 12, 0), length(on, '--feel-lens-radius', ['Shape', 'รูปทรง'], 12, 99, 99)]],
  // ส่วนของหน้าเว็บ
  navbar: ['feel-navbar', on => [colour(on), corners(on), speed(on)]],
  hero: ['.feel-hero', on => [words('Slow mornings by the water', ['Headline', 'หัวเรื่อง']), colour(on), corners(on, 40), option('gap', ['Gap between lines', 'เว้นจังหวะแต่ละบรรทัด'], 0, 400, 120, 20)]],
  features: ['.feel-grid', on => [length(on, '--feel-col', ['Column width', 'ความกว้างคอลัมน์'], 120, 320, 160, 10), length(on, '--feel-gap', ['Gap', 'ระยะห่าง'], 4, 32, 14), colour(on), corners(on)]],
  logos: ['.feel-marquee', on => [speed(on), length(on, '--feel-gap', ['Gap', 'ระยะห่าง'], 16, 96, 44)]],
  pricing: ['.feel-pricing', on => [option('off', ['Yearly discount', 'ส่วนลดรายปี'], 5, 50, 20, 5, '%'), colour(on), corners(on), speed(on)]],
  quotes: ['feel-quotes', on => [colour(on), speed(on)]],
  signup: ['.feel-signup', on => [words('Sign up', ['Button', 'ปุ่ม']), colour(on), corners(on)]],
  contact: ['.feel-booking', on => [colour(on), corners(on), option('wait', ['Waiting time', 'เวลารอ'], 300, 4000, 1200, 100)]],
  footer: ['.feel-footer', on => [length(on, 'gap', ['Gap', 'ระยะห่าง'], 12, 60, 24), length(on, 'font-size', ['Text size', 'ขนาดตัวหนังสือ'], 13, 19, 15)]],
  product: ['.feel-product', on => [colour(on), corners(on), speed(on)]],
  products: ['feel-filter', on => [length('.feel-grid', '--feel-col', ['Column width', 'ความกว้างคอลัมน์'], 100, 240, 130, 10), colour(on), corners(on)]],
  gallery: ['feel-gallery', on => [corners(on), { key: 'shape', type: 'choice', label: ['Shape', 'สัดส่วน'], on, list: [['3 / 2', '3:2', '3:2'], ['1', '1:1', '1:1'], ['16 / 9', '16:9', '16:9']], def: '3 / 2', css: v => ({ '--feel-shape': v }) }, colour(on), speed(on)]],
  cart: ['feel-cart', on => [number(on, 'free', ['Free delivery at', 'ส่งฟรีเมื่อครบ'], 500, 3000, 1500, 100, ' ฿'), colour(on), corners(on), speed(on)]],
  works: ['feel-filter', on => [length('.feel-grid', '--feel-col', ['Column width', 'ความกว้างคอลัมน์'], 140, 360, 210, 10), colour(on), corners(on)]],
  stats: ['.feel-grid', on => [length(on, '--feel-col', ['Column width', 'ความกว้างคอลัมน์'], 140, 320, 200, 10), colour(on), corners(on), speed(on)]],
  chart: ['feel-chart', on => [colour(on), length(on, '--feel-tall', ['Height', 'ความสูง'], 100, 300, 170, 10), corners(on, 5), speed(on)]],
  activity: ['.feel-feed', on => [colour(on), length(on, 'gap', ['Gap', 'ระยะห่าง'], 0, 24, 4), speed(on)]],
  post: ['.feel-post', on => [corners(on), length(on, 'gap', ['Gap', 'ระยะห่าง'], 6, 40, 14), speed(on)]],
  toc: ['feel-toc', on => [colour(on), length(on, '--feel-tall', ['Height', 'ความสูง'], 150, 400, 250, 10), speed(on)]],
  comments: ['form', on => [colour(on), corners(on)]],
  booking: ['.feel-booking', on => [option('price', ['Price per night', 'ราคาต่อคืน'], 500, 5000, 1800, 100, ' ฿'), colour(on), corners(on), speed(on)]],
  top: ['feel-top', on => [colour(on), corners(on, 24), speed(on)]],
};
// ความเบลอเป็นฟังก์ชันของ CSS จึงต้องประกอบค่าเอง
const fix = c => c.key === '--blur' ? { ...c, css: v => ({ '--feel-blur': `blur(${v}px) saturate(1.4)` }) } : c;
export const controlsOf = id => { const [on, make] = TUNE[id.slice(2)]; return make(on).map(fix); };

// ---------- แก้ html ตามค่าที่ปรับ ----------
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const matches = (on, tag, rest) => on.startsWith('.') ? new RegExp(`class="[^"]*(?<![\\w-])${on.slice(1)}(?![\\w-])`).test(rest) : tag === on;
/** แก้ attribute ที่ tag เปิดทุกตัวที่ตรงกับ on (หรือตัวแรกถ้า one) */
const setAttr = (html, { on, attr, one }, value) => {
  let done = false;
  return html.replace(/<([a-z][\w-]*)((?:\s[^<>]*)?)>/g, (all, tag, rest) => {
    if ((one && done) || !matches(on, tag, rest)) return all;
    done = true;
    const clean = rest.replace(new RegExp(`\\s${attr}(="[^"]*")?(?=\\s|$)`), '');
    return `<${tag}${clean}${value === false ? '' : value === true ? ` ${attr}` : ` ${attr}="${esc(value)}"`}>`;
  });
};
/** html ของเดโมตามค่าที่ปรับ state มีเฉพาะค่าที่ต่างจากเดิม */
export const applyHtml = (html, controls, state) => controls.reduce((h, c) => {
  if (!(c.key in state)) return h;
  const v = state[c.key];
  if (c.attr) return setAttr(h, c, c.type === 'switch' ? (v ? c.value : false) : v);
  if (c.from) return h.replace(new RegExp(`(>\\s*)${esc(word(c.from)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=\\s*<)`), (_, a) => a + esc(v));
  return h;
}, html);
/** css ที่ต้องเพิ่ม แยกตาม element: Map(selector → { ชื่อ: ค่า }) */
export const cssOf = (controls, state) => {
  const rules = new Map();
  for (const c of controls) if (c.css && c.key in state) rules.set(c.on, { ...rules.get(c.on), ...c.css(state[c.key]) });
  return rules;
};
export const styleCode = rules => rules.size ? `<style>\n${[...rules].map(([on, o]) => `  ${on} {\n${Object.entries(o).map(([k, v]) => `    ${k}: ${v};`).join('\n')}\n  }`).join('\n')}\n</style>\n\n` : '';
/** ค่าของตัวเลือกใน script ทุกตัว รวมค่าเดิม */
export const optionsOf = (controls, state) => Object.fromEntries(controls.filter(c => c.opt).map(c => [c.key, state[c.key] ?? (c.type === 'text' ? word(c.def) : c.def)]));

// ---------- แผงปรับ ----------
const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); e.append(...kids); return e; };
const name = c => t(...c.label);

/** ช่องปรับหนึ่งตัว คืน element กับฟังก์ชัน put(value) ที่แสดงค่าโดยไม่แจ้งใคร */
const field = (id, c, now, change) => {
  if (c.type === 'range') {
    const input = el('input', { type: 'range', min: c.min, max: c.max, step: c.step, value: now });
    input.oninput = () => change(Number(input.value));
    return el('feel-range', { unit: c.unit }, el('label', {}, name(c), input));
  }
  if (c.type === 'text') {
    const input = el('input', { class: 'feel-input', value: now, autocomplete: 'off', maxlength: 60 });
    input.oninput = () => change(input.value);
    return el('label', { class: 'line' }, name(c), input);
  }
  if (c.type === 'switch') {
    const input = el('input', { class: 'feel-switch', type: 'checkbox', role: 'switch' });
    input.checked = now;
    input.onchange = () => change(input.checked);
    return el('label', { class: 'line' }, name(c), input);
  }
  if (c.type === 'choice') {
    const box = el('feel-segmented', { value: now, 'aria-label': name(c) }, ...c.list.map(([v, en, th]) => el('button', { value: v }, t(en, th))));
    box.addEventListener('feel-change', e => { e.stopPropagation(); change(e.detail.value); });
    return el('div', { class: 'line' }, el('span', {}, name(c)), box);
  }
  const group = `${id}-${c.key}`, own = el('input', { type: 'color', value: now ?? '#126ad8', 'aria-label': t('Any colour', 'สีอื่น'), title: t('Any colour', 'สีอื่น') });
  const dots = PRESETS.map(([v, en, th]) => {
    const input = el('input', { type: 'radio', name: group, value: v, 'aria-label': t(en, th) });
    input.checked = v === now;
    input.onchange = () => change(v);
    return el('label', { class: 'feel-swatch', style: `--feel-swatch:${v}` }, input);
  });
  own.oninput = () => { for (const d of dots) d.firstChild.checked = false; change(own.value); };
  return el('div', { class: 'line' }, el('span', {}, name(c)), el('div', { class: 'feel-swatches', role: 'radiogroup', 'aria-label': name(c) }, ...dots, own));
};

/** สุ่มค่าที่ยังดูดี ไม่ยุ่งกับข้อความและตัวเลือกที่ทำให้ใช้ยาก */
export const shuffle = controls => Object.fromEntries(controls.filter(c => c.type !== 'text' && c.type !== 'switch').map(c => {
  const any = list => list[Math.floor(Math.random() * list.length)];
  if (c.type === 'colour') return [c.key, any(PRESETS)[0]];
  if (c.type === 'choice') return [c.key, any(c.list)[0]];
  const steps = Math.round((c.max - c.min) / c.step);
  return [c.key, Number((c.min + Math.round(Math.random() * steps) * c.step).toFixed(2))];
}));

/**
 * วาดแผงปรับลงใน box
 * read(control) บอกค่าที่เห็นอยู่จริงเมื่อยังไม่ได้ปรับ, onChange(key, value), onReset(), onShuffle()
 */
export const drawPanel = (box, id, controls, state, { read, onChange, onReset, onShuffle }) => {
  const start = c => c.key in state ? state[c.key] : c.type === 'text' ? word(c.def) : c.def ?? read(c);
  const button = (text, fn) => { const b = el('button', { class: 'feel-btn feel-btn--quiet', type: 'button' }, text); b.onclick = fn; return b; };
  const reset = button(t('Reset', 'คืนค่าเดิม'), onReset);
  reset.className += ' reset';
  reset.disabled = !Object.keys(state).length;
  box.replaceChildren(...controls.map(c => field(id, c, start(c), v => { reset.disabled = false; onChange(c, v); })), el('div', { class: 'row' }, button(t('Shuffle', 'สุ่ม'), onShuffle), reset));
};
