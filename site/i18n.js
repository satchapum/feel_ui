// อังกฤษเป็นภาษาหลัก ไทยเป็นตัวเลือก
import { TH } from './th.js';

let lang = 'en';
try { lang = localStorage.getItem('feel-lang') === 'th' ? 'th' : 'en'; } catch { /* เก็บค่าไม่ได้ก็ใช้อังกฤษ */ }
document.documentElement.lang = lang;

export const getLang = () => lang;
export const setLang = v => {
  lang = v;
  document.documentElement.lang = v;
  try { localStorage.setItem('feel-lang', v); } catch { /* ไม่จำก็ยังใช้ได้ */ }
};

/** t('Save', 'บันทึก') เลือกตามภาษา */
export const t = (en, th) => lang === 'th' ? th : en;

const look = s => TH[s] ?? s;
/** แปลข้อความเดี่ยวจากพจนานุกรม th.js */
export const word = s => lang === 'th' ? look(s) : s;
/** แปลข้อความและ attribute ใน HTML หรือสตริงในโค้ด โดยแตะเฉพาะที่ตรงกับพจนานุกรมทั้งก้อน */
export const translate = code => lang !== 'th' ? code : code
  .replace(/(>\s*)([^<>]*[^<>\s])(?=\s*<)/g, (_, a, s) => a + look(s))
  .replace(/="([^"]+)"/g, (_, s) => `="${look(s)}"`)
  .replace(/'([^'\n]+)'/g, (_, s) => `'${look(s)}'`);
