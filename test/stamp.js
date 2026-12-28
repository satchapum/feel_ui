// ใส่ลายนิ้วมือของแต่ละไฟล์ใน index.html เพื่อไม่ให้เบราว์เซอร์ใช้ไฟล์เก่าที่จำไว้ปนกับไฟล์ใหม่
// รันทุกครั้งที่แก้ src/ หรือ site/: npm run stamp
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = path => readFileSync(root + path, 'utf8');
const versioned = path => `${path}?v=${createHash('sha256').update(read(path)).digest('hex').slice(0, 10)}`;

/** index.html ที่ทุกไฟล์มีเลขเวอร์ชันตรงกับเนื้อหาปัจจุบัน */
export const stamped = () => {
  const modules = ['src', 'site'].flatMap(dir => readdirSync(root + dir, { recursive: true }).map(f => `${dir}/${f.replaceAll('\\', '/')}`)).filter(f => f.endsWith('.js')).sort();
  // import map เปลี่ยนที่อยู่ของทุก import ให้มีเลขเวอร์ชัน โดยไม่ต้องแก้ในไฟล์ library
  const map = JSON.stringify({ imports: Object.fromEntries(modules.map(m => [`./${m}`, `./${versioned(m)}`])) }, null, 1);
  return read('index.html')
    .replace(/(<script type="importmap">)[^<]*(<\/script>)/, (_, open, close) => open + map + close)
    .replace(/((?:href|src)=")((?:src|site)\/[\w./-]+\.(?:css|js))(?:\?v=\w+)?"/g, (_, attr, path) => `${attr}${versioned(path)}"`);
};

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(`${root}index.html`, stamped());
