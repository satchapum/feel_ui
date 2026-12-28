import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, describe, test } from 'node:test';
import { chromium } from 'playwright';
import { serve } from './serve.js';
import { stamped } from './stamp.js';

let server, browser, url;
before(async () => {
  server = await serve(0);
  url = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.close(); });

/** แต่ละข้อมีหน้าของตัวเอง จึงรันพร้อมกันได้ และทุกข้อต้องไม่มี error ในหน้า */
const ui = (name, fn, options = {}) => test(name, async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, ...options }), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/^https:/, r => r.abort()); // ไม่พึ่งฟอนต์จากอินเทอร์เน็ต
  try {
    await page.goto(url);
    await page.waitForSelector('article');
    await fn(page, id => page.locator(`#${id} .demo`), errors);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});
const text = (locator, value) => locator.filter({ hasText: value }).waitFor({ timeout: 5000 });

describe('feel ui', { concurrency: 4 }, () => {
  test('เลขเวอร์ชันใน index.html ตรงกับไฟล์ ถ้าไม่ผ่านให้รัน npm run stamp', () => {
    assert.ok(readFileSync(new URL('../index.html', import.meta.url), 'utf8') === stamped(), 'index.html ยังไม่อัปเดต: npm run stamp');
  });

  ui('ทุกไฟล์ css และ js โหลดด้วยเลขเวอร์ชัน จึงไม่ปนกับไฟล์เก่าที่จำไว้', async page => {
    const loaded = await page.evaluate(() => performance.getEntriesByType('resource').map(r => r.name).filter(n => /\/(src|site)\/.*\.(js|css)/.test(n)));
    assert.ok(loaded.length > 15);
    assert.deepEqual(loaded.filter(n => !/\?v=\w{10}$/.test(n)), []);
  });

  ui('ทุกหลักการมีเดโม ลิงก์ภายในถูกต้อง และแปลครบ', async page => {
    const r = await page.evaluate(async () => {
      const { PRINCIPLES } = await import('/site/principles.js'), DEMOS = { ...(await import('/site/demos.js')).DEMOS, ...(await import('/site/demos-platform.js')).PLATFORM_DEMOS, ...(await import('/site/demos-more.js')).MORE_DEMOS }, { COMPONENTS } = await import('/site/components.js');
      const ids = new Set([...PRINCIPLES.map(p => p[0]), ...COMPONENTS.map(c => c.id)]);
      const thai = /[\u0e00-\u0e7f]/, pair = ([en, th]) => en && th && !thai.test(en);
      return {
        missing: PRINCIPLES.filter(p => !DEMOS[p[0]]).map(p => p[0]),
        broken: COMPONENTS.flatMap(c => c.from.filter(id => !ids.has(id))),
        double: ids.size - PRINCIPLES.length - COMPONENTS.length,
        untranslated: [...PRINCIPLES.filter(p => !pair(p[3]) || !pair(p[4])).map(p => p[0]), ...COMPONENTS.filter(c => !pair(c.desc) || c.api.some(a => a.length !== 3)).map(c => c.id)],
        sources: PRINCIPLES.filter(p => !/^https:/.test(p[6])).map(p => p[0]),
      };
    });
    assert.deepEqual(r, { missing: [], broken: [], double: 0, untranslated: [], sources: [] });
  });

  for (const lang of ['en', 'th']) ui(`เล่นทุกหลักการทั้งสองแบบ (${lang})`, async page => {
    if (lang === 'th') await page.click('#lang [value=th]');
    const r = await page.evaluate(async lang => {
      const bad = [], seen = [];
      for (const a of [...document.querySelectorAll('#index a')]) {
        const id = a.hash.slice(1);
        document.querySelector(`#index a[href="#${id}"]`).click();
        await new Promise(r => setTimeout(r, 40));
        for (const v of ['0', '1']) {
          document.querySelector(`#mode [value="${v}"]`).click();
          const s = document.querySelector('#stage').innerHTML;
          if (!s || s.includes('${') || s.includes('undefined') || (lang === 'en' && /[\u0e01-\u0e3a\u0e40-\u0e7f]/.test(s))) bad.push(`${id} ${v}`);
        }
        seen.push(document.querySelector('#pname').textContent);
      }
      return { bad, seen: new Set(seen).size };
    }, lang);
    assert.deepEqual(r, { bad: [], seen: 67 });
    await page.waitForTimeout(1500);
  });

  ui('สลับภาษา: เปลี่ยนทั้งหน้า จำไว้ และไม่มีไทยหลุดในหน้าอังกฤษ', async page => {
    const thai = () => page.evaluate(() => (document.querySelector('main').innerText.replace(/฿/g, '').match(/[\u0e00-\u0e7f]+/g) ?? []));
    assert.deepEqual(await thai(), []);
    await page.click('#lang [value=th]');
    assert.ok((await thai()).length > 100);
    await page.reload();
    assert.equal(await page.getAttribute('html', 'lang'), 'th');
    assert.match(await page.locator('#c-calendar .feel-calendar__head').innerText(), /2570/);
  });

  ui('กรองฝั่งมือถือและเว็บ: รายการ ปุ่มถัดไป และลิงก์ข้ามฝั่ง', async page => {
    const ids = () => page.$$eval('#index a', a => a.map(e => e.hash.slice(1)));
    await page.click('#side [value=app]');
    let now = await ids();
    assert.ok(now.includes('thumb') && now.includes('squash') && !now.includes('hover') && !now.includes('frequency'));
    await page.click('#index a[href="#peek"]');
    await text(page.locator('#pside'), 'Native app');
    await page.click('#next');
    assert.equal(await page.innerText('#pname'), 'How long should it take');
    await page.click('#index a[href="#peek"]');
    await page.click('#side [value=web]');
    now = await ids();
    assert.ok(now.includes('hover') && !now.includes('peek'));
    assert.equal(await page.innerText('#pname'), 'Hover is a bonus');
    await page.goto(`${url}#thumb`);
    await text(page.locator('#pname'), 'Thumb zone');
    assert.equal(await page.getAttribute('#side', 'value'), 'all');
  });

  ui('เดโมฝั่งมือถือและเว็บ: ปัด ดึงแผ่น พิมพ์แป้นตัวเลข และย้อนกลับ', async page => {
    const stage = page.locator('#stage'), go = async id => { await page.goto(`${url}#${id}`); await page.waitForTimeout(250); };
    const drag = async (sel, dx, dy) => {
      const b = await stage.locator(sel).first().boundingBox(), x = b.x + b.width * .4, y = b.y + Math.min(20, b.height / 2);
      await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 6 }); await page.mouse.up();
    };
    await go('swipe');
    await page.waitForTimeout(900);
    const rows = await stage.locator('.tap-row').count();
    await drag('.tap-row > div:last-child', -90, 0);
    await page.waitForTimeout(400);
    await stage.locator('.tap-row button', { hasText: 'Delete' }).first().click();
    assert.equal(await stage.locator('.tap-row').count(), rows - 1);
    await go('bottomsheet');
    await page.waitForTimeout(1800);
    await drag('.sheet', 0, 130);
    await stage.locator('.sheet[data-shut]').waitFor({ state: 'attached' });
    await go('keypad');
    for (const k of '0815') await stage.locator('.keys button', { hasText: k }).first().click();
    assert.match(await stage.locator('output').innerText(), /0815/);
    await go('url');
    await stage.getByRole('radio', { name: 'Board' }).click();
    assert.match(await stage.locator('.url span').innerText(), /view=board/);
    await stage.getByRole('button', { name: 'Back' }).click();
    assert.match(await stage.locator('.url span').innerText(), /view=list/);
  });

  ui('สลับโทน: ทั้งหน้าเปลี่ยนตาม และจำไว้', async page => {
    const ink = () => page.evaluate(() => ['#h1', '#h2', '#pname', '.cap'].map(q => getComputedStyle(document.querySelector(q)).color));
    const light = await ink();
    await page.click('#tone');
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
    const dark = await ink();
    light.forEach((c, i) => assert.notEqual(c, dark[i]));
    await page.reload();
    assert.deepEqual(await ink(), dark);
  });

  ui('ปุ่มสลับธีม: ครบหกแบบ ปุ่มทุกอันตรงกัน กดซ้ำระหว่างเล่นได้ และไม่ค้าง', async (page, demo) => {
    const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
    const ran = () => page.evaluate(() => document.getAnimations().filter(a => a.effect.pseudoElement === '::view-transition-new(root)').map(a => Object.keys(a.effect.getKeyframes()[0]).find(k => k === 'clipPath' || k === 'opacity'))[0]);
    const idle = () => page.waitForFunction(() => !document.documentElement.classList.contains('feel-turning'));
    const buttons = demo('c-theme').locator('button');
    assert.equal(await buttons.count(), 6);
    let want = 'dark';
    for (let i = 0; i < 6; i++) {
      await buttons.nth(i).click();
      await page.waitForFunction(() => document.getAnimations().some(a => a.effect.pseudoElement === '::view-transition-new(root)'));
      assert.equal(await ran(), i === 5 ? 'opacity' : 'clipPath');
      assert.equal(await theme(), want);
      await idle();
      want = want === 'dark' ? 'light' : 'dark';
    }
    assert.equal(await page.locator('#tone button').getAttribute('aria-label'), 'Use dark theme');
    await page.evaluate(() => { const b = document.querySelector('#tone button'); b.click(); setTimeout(() => b.click(), 150); setTimeout(() => b.click(), 300); });
    await page.waitForTimeout(400);
    await idle();
    assert.equal(await theme(), 'dark');
    assert.equal(await page.locator('#tone button').getAttribute('aria-label'), 'Use light theme');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await buttons.first().click();
    await page.waitForFunction(() => document.getAnimations().some(a => a.effect.pseudoElement === '::view-transition-new(root)'));
    assert.equal(await ran(), 'opacity');
  });

  ui('แต่ละ component มีกรอบของตัวเอง ชื่อและปุ่มโค้ดอยู่ในกรอบ และกรอบไม่ทับกัน', async page => {
    const r = await page.evaluate(() => {
      const box = e => e.getBoundingClientRect(), all = [...document.querySelectorAll('article')];
      return {
        bare: all.filter(a => parseFloat(getComputedStyle(a).borderTopWidth) < 1).length,
        out: all.filter(a => { const o = box(a), c = box(a.querySelector('.cap')); return c.left < o.left || c.right > o.right || c.bottom > o.bottom + 1; }).length,
        overlap: all.filter((a, i) => all.slice(i + 1).some(b => { const p = box(a), q = box(b); return p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom; })).length,
      };
    });
    assert.deepEqual(r, { bare: 0, out: 0, overlap: 0 });
  });

  ui('ลิงก์ไปหลักการ: เห็นทั้งเดโมและปุ่มควบคุมในจอเดียว', async page => {
    await page.goto(`${url}#undo`);
    await page.waitForTimeout(300);
    assert.equal(await page.locator('body > feel-top').isVisible(), false);
    const r = await page.evaluate(() => ['#stage', '.controls'].map(q => document.querySelector(q).getBoundingClientRect()).every(b => b.top >= 60 && b.bottom <= innerHeight));
    assert.equal(r, true);
  });

  ui('ค้นหา: กรอง component และชี้ไปหลักการ', async page => {
    await page.fill('#q', 'feel-hold');
    assert.deepEqual(await page.$$eval('#wall article', a => a.map(e => e.id)), ['c-hold']);
    await page.fill('#q', 'miller');
    assert.match(await page.innerText('#none'), /Miller/);
    await page.fill('#q', 'zzz');
    assert.match(await page.innerText('#none'), /Nothing found/);
  });

  ui('แผ่นโค้ด: เปิด ปิด และลิงก์ไปหลักการ', async page => {
    await page.click('#c-menu .getcode');
    await text(page.locator('#scode'), '<feel-menu>'); // hashchange มาหลังคลิกเล็กน้อย
    await page.waitForTimeout(500);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('#sheet').open && location.hash === '#components');
    await page.click('#c-menu .getcode');
    await page.click('#sfrom a');
    await text(page.locator('#pname'), 'Origin-aware');
    assert.equal(await page.locator('#sheet').evaluate(d => d.open), false);
  });

  ui('feel-submit: โหลด สำเร็จ กลับที่เดิม และกันกดซ้ำ', async (page, demo) => {
    const el = demo('c-submit').locator('feel-submit'), btn = el.locator('button');
    const wide = (await btn.boundingBox()).width;
    await btn.click();
    assert.equal(await el.getAttribute('state'), 'loading');
    // ระหว่างโหลดต้องเป็นวงกลม
    await page.waitForFunction(() => { const e = document.querySelector('#c-submit feel-submit'), b = e.querySelector('button').getBoundingClientRect(); return e.getAttribute('state') === 'loading' && Math.abs(b.width - b.height) < 1; });
    await btn.click({ force: true });
    await page.waitForSelector('#c-submit feel-submit[state=done]');
    await page.waitForSelector('#c-submit feel-submit[state=idle]');
    await page.waitForTimeout(400);
    assert.equal((await btn.boundingBox()).width, wide);
  });

  ui('feel-submit: งานพลาดแสดง error และส่งต่อให้ผู้เรียก', async page => {
    assert.deepEqual(await page.evaluate(async () => {
      const el = document.querySelector('#c-submit feel-submit');
      return [await el.run(async () => { throw new Error('พัง'); }).catch(e => e.message), el.state];
    }), ['พัง', 'error']);
  });

  ui('feel-hold: แตะสั้นไม่ทำงาน กดค้างทำงาน', async (page, demo) => {
    const btn = demo('c-hold').locator('button'), out = demo('c-hold').locator('p span');
    await btn.click();
    await page.waitForTimeout(1700);
    assert.equal(await out.isVisible(), false);
    await btn.hover();
    await page.mouse.down();
    await out.waitFor({ timeout: 5000 });
    await page.mouse.up();
  });

  ui('feel-hold: คีย์บอร์ดกดค้าง และโปรแกรมอ่านจอกดสองครั้ง', async (page, demo) => {
    const btn = demo('c-hold').locator('button'), out = demo('c-hold').locator('p span');
    await btn.focus();
    await page.keyboard.down('Enter');
    await out.waitFor({ timeout: 5000 });
    await page.keyboard.up('Enter');
    await out.evaluate(p => { p.hidden = true; });
    await btn.evaluate(b => b.click());
    assert.equal(await out.isVisible(), false);
    await btn.evaluate(b => b.click());
    assert.equal(await out.isVisible(), true);
  });

  ui('feel-menu: คีย์บอร์ด Esc คลิกข้างนอก และเลือก', async (page, demo) => {
    const menu = demo('c-menu').locator('feel-menu'), btn = menu.locator('> button');
    const focused = () => page.evaluate(() => document.activeElement.textContent.trim());
    await btn.focus();
    await page.keyboard.press('ArrowDown');
    assert.equal(await focused(), 'Rename');
    await page.keyboard.press('ArrowUp');
    assert.equal(await focused(), 'Delete');
    await page.keyboard.press('ArrowDown');
    assert.equal(await focused(), 'Rename');
    await page.keyboard.press('Escape');
    assert.equal(await focused(), 'Options');
    assert.equal(await btn.getAttribute('aria-expanded'), 'false');
    await btn.click();
    await page.click('#lead');
    assert.equal(await btn.getAttribute('aria-expanded'), 'false');
    await btn.click();
    await menu.locator('[value=copy]').click();
    await text(demo('c-menu').locator('> p'), 'Duplicate');
  });

  ui('toast: เลิกทำ จำกัด 3 อัน และบอกเหตุผลที่ปิด', async (page, demo) => {
    const btn = demo('c-toast').locator('button');
    await btn.click();
    assert.equal(await btn.isDisabled(), true);
    await page.click('.feel-toast__action');
    assert.equal(await btn.isDisabled(), false);
    await page.mouse.move(5, 300); // ชี้ค้างบน toast จะหยุดนับเวลา
    assert.deepEqual(await page.evaluate(async () => {
      const { toast } = await import('/src/index.js'), why = [];
      for (let i = 0; i < 4; i++) toast(`${i}`, { duration: 600, onClose: r => why.push(`${i} ${r}`) });
      await new Promise(r => setTimeout(r, 1500));
      return why;
    }), ['0 replaced', '1 timeout', '2 timeout', '3 timeout']);
  });

  ui('dialog แผ่นข้าง และรูปขยาย: เปิดและปิดด้วย Esc', async (page, demo) => {
    for (const [id, trigger] of [['c-dialog', '> button'], ['c-sheet', '> button'], ['c-expand', '.thumb']]) {
      const open = v => page.waitForFunction(([id, v]) => document.querySelector(`#${id} dialog`).open === v, [id, v]);
      await demo(id).locator(trigger).click();
      await open(true);
      await page.waitForTimeout(600);
      await page.keyboard.press('Escape');
      await open(false);
      await page.waitForTimeout(600);
    }
  });

  ui('feel-field: ผูกข้อความกับช่อง และล้างเมื่อพิมพ์', async (page, demo) => {
    const input = demo('c-field').locator('input');
    await demo('c-field').locator('button').click();
    assert.equal(await input.getAttribute('aria-invalid'), 'true');
    assert.equal(await page.locator(`#${await input.getAttribute('aria-describedby')}`).textContent(), 'Enter all 4 digits');
    await input.fill('1234');
    assert.equal(await input.getAttribute('aria-invalid'), null);
  });

  ui('feel-steps: เดินจนครบแล้วเริ่มใหม่', async (page, demo) => {
    const seen = [];
    for (let i = 0; i < 4; i++) { await demo('c-steps').locator('button').click(); seen.push(await demo('c-steps').locator('feel-steps').getAttribute('aria-valuetext')); }
    assert.deepEqual(seen, ['2 steps left', '1 step left', 'All done', '4 steps left']);
  });

  ui('rubberDrag: เลยขอบแล้วฝืด ปล่อยแล้วกลับมาที่ขอบ', async (page, demo) => {
    const knob = demo('c-drag').locator('.knob');
    await knob.scrollIntoViewIfNeeded();
    const a = await knob.boundingBox(), x = a.x + 40, y = a.y + 40;
    const max = await knob.evaluate(k => k.parentNode.clientWidth - k.offsetWidth);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + max + 200, y, { steps: 5 });
    const over = (await knob.boundingBox()).x - a.x - max;
    assert.ok(over > 5 && over < 120, `เลยขอบ ${over}`);
    await page.mouse.up();
    await page.waitForTimeout(800);
    assert.ok(Math.abs((await knob.boundingBox()).x - a.x - max) < 1);
  });

  ui('feel-segmented: ลูกศรเปลี่ยนตัวเลือก และแผ่นพื้นตามไป', async (page, demo) => {
    const seg = demo('c-segmented').locator('feel-segmented');
    await seg.locator('[value=board]').focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await seg.getAttribute('value'), 'time');
    assert.equal(await seg.locator('[aria-checked=true]').innerText(), 'Time');
    await page.waitForTimeout(500);
    const a = await seg.locator('.feel-segmented__thumb').boundingBox(), b = await seg.locator('[value=time]').boundingBox();
    assert.ok(Math.abs(a.x - b.x) < 1 && Math.abs(a.width - b.width) < 1);
  });

  ui('feel-calendar: ลูกศร ข้ามเดือน และเดือนสั้น', async (page, demo) => {
    const cal = demo('c-calendar').locator('feel-calendar'), title = cal.locator('.feel-calendar__head > span');
    await cal.locator('[data-day="2027-02-12"]').click();
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowDown');
    assert.equal(await title.innerText(), 'March 2027');
    await page.keyboard.press('Enter');
    assert.equal(await cal.getAttribute('value'), '2027-03-05');
    await cal.evaluate(c => { c.value = '2027-01-31'; });
    await cal.locator('button').nth(1).click();
    assert.equal(await title.innerText(), 'February 2027');
    assert.equal(await cal.locator('[tabindex="0"]').innerText(), '28');
  });

  ui('ช่องกรอก: รหัสรับการวาง แท็กเพิ่มลบ และตัวเพิ่มลดหยุดที่ขอบ', async (page, demo) => {
    const code = demo('c-code').locator('input');
    await code.fill('528 461 99');
    assert.equal(await code.inputValue(), '528461');
    const tags = demo('c-tags').locator('feel-tags'), values = () => tags.evaluate(t => t.values);
    await tags.locator('input').fill('Near town');
    await page.keyboard.press('Enter');
    await tags.locator('input').fill('Quiet');
    await page.keyboard.press('Enter');
    assert.deepEqual(await values(), ['Quiet', 'Lakeside', 'Near town']);
    await page.keyboard.press('Backspace');
    assert.deepEqual(await values(), ['Quiet', 'Lakeside']);
    const more = demo('c-stepper').locator('button').nth(1);
    for (let i = 0; i < 7; i++) await more.click({ force: true });
    assert.equal(await demo('c-stepper').locator('output').innerText(), '9');
    assert.equal(await more.getAttribute('aria-disabled'), 'true');
  });

  ui('ตารางเรียงได้ แบ่งหน้าคงโฟกัส และตัวเลขกลิ้งถูกค่า', async (page, demo) => {
    const names = () => demo('c-table').locator('tbody td:first-child').allInnerTexts();
    await demo('c-table').getByRole('button', { name: 'Seen' }).click();
    assert.deepEqual(await names(), ['Mali', 'Ton', 'Fern']);
    await demo('c-table').getByRole('button', { name: 'Seen' }).click();
    assert.deepEqual(await names(), ['Fern', 'Ton', 'Mali']);
    const pages = demo('c-pages');
    await pages.getByRole('button', { name: 'Next page' }).click();
    assert.equal(await pages.locator('[aria-current]').innerText(), '6');
    assert.equal(await page.evaluate(() => document.activeElement.ariaLabel), 'Next page');
    await demo('c-number').locator('button').click();
    assert.equal(await demo('c-number').locator('.feel-sr').textContent(), '฿1,500');
  });

  ui('อัปโหลด: รับไฟล์ที่กำหนด และบอกเมื่อไฟล์ใช้ไม่ได้', async (page, demo) => {
    const up = demo('c-upload').locator('feel-upload');
    await up.locator('input').setInputFiles([{ name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('x') }]);
    assert.deepEqual(await up.locator('li').allInnerTexts(), ['a.png']);
    await up.evaluate(el => {
      const d = new DataTransfer(); d.items.add(new File(['x'], 'b.txt', { type: 'text/plain' }));
      el.dispatchEvent(new DragEvent('drop', { dataTransfer: d, bubbles: true, cancelable: true }));
    });
    assert.match(await up.locator('li[data-bad]').innerText(), /b\.txt \(not accepted\)/);
  });

  ui('carousel เลื่อนและวน ถูกใจสลับได้ และช่องเลื่อนบอกค่า', async (page, demo) => {
    const car = demo('c-carousel').locator('feel-carousel'), index = i => page.waitForFunction(i => document.querySelector('#c-carousel feel-carousel').index === i, i);
    await car.getByRole('button', { name: 'Next' }).click();
    await index(1);
    await page.waitForTimeout(400);
    await car.getByRole('button', { name: 'Next' }).click();
    await index(0);
    const like = demo('c-like').locator('button');
    await like.click();
    assert.equal(await like.getAttribute('aria-pressed'), 'true');
    await demo('c-range').locator('input').fill('70');
    assert.equal(await demo('c-range').locator('output').innerText(), '70%');
  });

  ui('feel-countdown: เดินถึงศูนย์แล้วแจ้ง', async page => {
    assert.equal(await page.evaluate(() => new Promise(ok => {
      const c = document.createElement('feel-countdown');
      c.setAttribute('seconds', '1');
      c.addEventListener('feel-end', () => ok(c.querySelectorAll('b')[2].textContent));
      document.body.append(c);
    })), '00');
  });

  ui('โค้ดของทุกชิ้นก๊อปไปวางหน้าเปล่าแล้วใช้ได้ ทั้งสองภาษา', async (page, demo, errors) => {
    const read = () => page.evaluate(async () => { const { COMPONENTS, sourceOf } = await import('/site/components.js'); const { controlsOf } = await import('/site/tune.js'); const far = k => ({ range: k.max, colour: '#ad4526', text: `It’s "new" 'x' <b>`, switch: !k.def, choice: k.list?.at(-1)[0] })[k.type]; return COMPONENTS.flatMap(c => [[c.id, sourceOf(c)], [`${c.id} ปรับแล้ว`, sourceOf(c, Object.fromEntries(controlsOf(c.id).map(k => [k.key, far(k)])))]]); });
    const en = await read();
    await page.click('#lang [value=th]');
    let code;
    await page.route('**/blank.html', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!DOCTYPE html><script type="importmap">{"imports":{"feel-ui":"/src/index.js"}}</script><link rel="stylesheet" href="/src/feel.css">${code}` }));
    for (const [id, source] of [...en, ...await read()]) {
      code = source;
      await page.goto(`${url}blank.html`);
      const b = page.locator('button:visible:not([inert] button)').first();
      if (await b.count()) await b.click();
      assert.deepEqual(errors, [], id);
    }
  });

  // ชื่อ, วิธีกด, element ที่ต้องขยับ
  const act = {
    'c-lens': [async d => { const b = await d.locator('.feel-lens__drop').boundingBox(), m = d.page().mouse; await m.move(b.x + 60, b.y + 60); await m.down(); await m.move(b.x + 20, b.y + 60, { steps: 4 }); await m.up(); }, '.feel-lens__drop'],
    'c-navbar': [d => d.getByRole('link', { name: 'Prices' }).click(), '.feel-navbar__pill'], 'c-hero': [async () => {}, '.feel-hero h2'], 'c-features': [async () => {}, 'li'], 'c-logos': [async () => {}, 'ul'], 'c-pricing': [d => d.locator('[value=year]').click(), '.feel-number__digit > span'],
    'c-quotes': [d => d.locator('button').nth(1).click(), '[data-on]'], 'c-signup': [d => d.locator('input').fill('a@b.co').then(() => d.locator('form button').click()), '[role=status]'], 'c-contact': [d => d.locator('[type=email]').fill('a@b.co').then(() => d.locator('textarea').fill('a')).then(() => d.locator('button').click()), 'feel-submit button'],
    'c-footer': [d => d.locator('a').first().hover(), 'a'], 'c-product': [d => d.locator('input').nth(1).click(), '.feel-product__pic img'], 'c-products': [d => d.locator('input').nth(1).click(), 'li:nth-child(2)'], 'c-gallery': [d => d.locator('button').nth(1).click(), '.feel-gallery__main [data-on]'],
    'c-cart': [d => d.getByRole('button', { name: 'Increase' }).first().click(), '.feel-steps__bar'], 'c-works': [d => d.locator('input').nth(2).click(), 'li:nth-child(2)'], 'c-stats': [async () => {}, '.feel-spark path'], 'c-chart': [d => d.locator('[value=last]').click(), '.feel-chart__col i'],
    'c-activity': [d => d.locator('button').click(), 'li'], 'c-post': [d => d.locator('a').hover(), 'b > span'], 'c-toc': [d => d.locator('nav button').nth(1).click(), 'nav i'], 'c-comments': [d => d.locator('textarea').fill('a').then(() => d.locator('form > button').click()), 'li:last-child'], 'c-booking': [d => d.getByRole('button', { name: 'Increase' }).click(), '.feel-number__digit > span'],
    'c-sidebar': [d => d.locator('[value=home]').click(), '[value=home] svg'], 'c-tabbar': [d => d.locator('[value=trips]').click(), '[value=trips] svg'], 'c-segmented': [d => d.locator('[value=list]').click(), '.feel-segmented__thumb'],
    'c-code': [d => d.locator('input').fill('528461'), '.feel-code__cell:last-child'], 'c-calendar': [d => d.getByRole('button', { name: 'Next month' }).click(), '[data-day]'],
    'c-stepper': [d => d.getByRole('button', { name: 'Increase' }).click(), 'output'], 'c-pages': [d => d.getByRole('button', { name: 'Next page' }).click(), '[aria-current]'],
    'c-tags': [d => d.locator('.feel-tag__x').first().click(), '.feel-tag:not([inert])'], 'c-table': [d => d.getByRole('button', { name: 'Name' }).click(), 'tbody tr'],
    'c-check': [d => d.locator('input').click(), 'input'], 'c-switch': [d => d.locator('input').click(), 'input'], 'c-accordion': [d => d.locator('summary').nth(1).click(), '[open] > p'],
    'c-number': [d => d.locator('button').click(), '.feel-number__digit > span'], 'c-steps': [d => d.locator('button').click(), '.feel-steps__bar'], 'c-field': [d => d.locator('button').click(), '.feel-field__msg'],
    'c-progress': [d => d.locator('button').click(), 'progress'], 'c-like': [d => d.locator('button').click(), 'svg'], 'c-submit': [d => d.locator('button').click(), 'button'], 'c-swap': [d => d.locator('button').click(), 'svg'],
    'c-menu': [d => d.locator('button').first().click(), '[data-menu]'], 'c-stagger': [d => d.locator('button').click(), 'li'], 'c-avatars': [d => d.locator('span').first().hover(), 'span:last-child'], 'c-tilt': [d => d.locator('.member').hover({ position: { x: 20, y: 20 } }), '.member'],
    'c-tabs': [d => d.getByRole('tab').nth(1).click(), 'section:not([hidden])'], 'c-combobox': [d => d.locator('input').click(), 'ul'], 'c-rating': [d => d.locator('button').nth(4).click(), 'button:nth-child(5) svg'], 'c-add': [d => d.locator('button').first().click(), 'feel-stepper'],
    'c-choice': [d => d.locator('input').nth(1).click(), 'input'], 'c-swipe': [d => d.locator('.feel-swipe__front button').first().click(), '.feel-swipe__front'], 'c-search': [d => d.locator('input').fill('a'), '.feel-search__clear'], 'c-alert': [d => d.locator('feel-alert button').click(), 'feel-alert'],
    'c-reorder': [d => d.locator('button').first().press('ArrowDown'), 'li'], 'c-tip': [d => d.locator('button').first().hover().then(() => new Promise(r => setTimeout(r, 600))), '.feel-tip__text'], 'c-chips': [d => d.locator('input').nth(1).click(), 'label'], 'c-compare': [d => d.locator('input').click({ position: { x: 40, y: 60 } }), 'img:nth-of-type(2)'],
    'c-password': [d => d.locator('input').fill('lake'), '.feel-steps__bar'], 'c-timeline': [d => d.locator('button').click(), 'li'], 'c-popover': [d => d.locator('button').first().click(), '[data-pop]'], 'c-wizard': [d => d.locator('input').first().fill('Mali').then(() => d.getByRole('button', { name: 'Next' }).click()), 'section:not([hidden])'],
    'c-status': [async () => {}, '[data-live]'], 'c-typing': [async () => {}, 'i'], 'c-grow': [d => d.locator('textarea').fill('a\nb\nc'), 'textarea'], 'c-swatches': [d => d.locator('input').nth(1).click(), 'label'], 'c-tree': [d => d.locator('summary').nth(2).click(), 'summary'], 'c-more': [d => d.locator('button').click(), 'p'], 'c-crumbs': [d => d.locator('a').first().hover(), 'a'],
    'c-select': [d => d.locator('select').click(), 'select'], 'c-top': [d => d.locator('.reader').evaluate(e => e.scrollTo(0, 150)), 'feel-top'],
    'c-skeleton': [async () => {}, '.feel-skeleton'], 'c-countdown': [() => new Promise(r => setTimeout(r, 1100)), 'b:last-of-type'],
  };
  ui('ทุกชิ้นขยับเมื่อใช้งาน', async (page, demo) => {
    const still = [];
    // จดทุก animation ที่เริ่ม เพราะบางตัวจบก่อนที่เทสต์จะมาดู
    await page.evaluate(() => {
      window.moved = new Set();
      const note = () => { for (const a of document.getAnimations()) if (a.effect?.target) window.moved.add(a.effect.target); requestAnimationFrame(note); };
      note();
    });
    for (const [id, [go, target]] of Object.entries(act)) {
      await demo(id).scrollIntoViewIfNeeded();
      await go(demo(id));
      // รอได้ถึงสองวินาที เพราะเฟรมมาช้าเมื่อหลายหน้ารันพร้อมกัน
      await page.waitForFunction(([id, q]) => [...document.querySelectorAll(`#${id} .demo ${q}`)].some(e => window.moved.has(e)), [id, target], { timeout: 2000 }).catch(() => still.push(id));
    }
    assert.deepEqual(still, []);
  });

  ui('วงแหวน: เส้นวิ่งเมื่อเห็นครั้งแรก แล้วจบที่ค่าจริง', async (page, demo) => {
    const arc = demo('c-ring').locator('circle').last(), dash = () => arc.evaluate(a => parseFloat(getComputedStyle(a).strokeDasharray));
    await demo('c-ring').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1300);
    assert.equal(await dash(), 71);
    await demo('c-ring').locator('feel-ring').evaluate(r => { r.setAttribute('value', '30'); });
    await page.waitForTimeout(800);
    assert.equal(await dash(), 30);
  });

  ui('แท็ก: ลบแล้วค่าเปลี่ยนทันที ชิ้นที่จางออกไม่ค้าง', async (page, demo) => {
    const tags = demo('c-tags').locator('feel-tags');
    await tags.locator('.feel-tag__x').first().click();
    assert.deepEqual(await tags.evaluate(t => t.values), ['Lakeside']);
    await page.waitForFunction(() => document.querySelectorAll('#c-tags .feel-tag').length === 1);
  });

  ui('progress: วิ่งวนระหว่างรอ แล้วเดินจนครบ', async (page, demo) => {
    await demo('c-progress').locator('button').click();
    assert.equal(await demo('c-progress').locator('progress').evaluate(p => p.matches(':indeterminate')), true);
    await page.waitForFunction(() => document.querySelector('#c-progress progress').value === 24);
    assert.equal(await demo('c-progress').locator('small').innerText(), '24 of 24 photos');
  });

  ui('combobox: กรอง เลือกด้วยคีย์บอร์ด และไม่ปล่อยคำที่พิมพ์ค้าง', async (page, demo) => {
    const box = demo('c-combobox').locator('feel-combobox'), input = box.locator('input');
    await input.fill('chi');
    assert.deepEqual(await box.locator('li:not([hidden])').allInnerTexts(), ['Chiang Mai', 'Chiang Rai']);
    await page.keyboard.press('ArrowDown');
    assert.equal(await box.locator(`#${await input.getAttribute('aria-activedescendant')}`).innerText(), 'Chiang Rai');
    await page.keyboard.press('Enter');
    assert.equal(await box.evaluate(b => b.value), 'cei');
    await input.fill('zzz');
    assert.match(await box.locator('.feel-combobox__none').innerText(), /No match/);
    await page.keyboard.press('Tab');
    assert.equal(await input.inputValue(), 'Chiang Rai');
  });

  ui('แท็บ ดาว ช่วงราคา และรหัสผ่าน ใช้คีย์บอร์ดได้', async (page, demo) => {
    await demo('c-tabs').getByRole('tab').first().focus();
    await page.keyboard.press('ArrowLeft');
    assert.match(await demo('c-tabs').getByRole('tabpanel').innerText(), /Mali/);
    await demo('c-rating').getByRole('radio', { name: '3 of 5' }).focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await demo('c-rating').locator('[aria-checked=true]').getAttribute('aria-label'), '4 of 5');
    const dual = demo('c-dual').locator('feel-dual');
    await dual.locator('input').first().focus();
    await page.keyboard.press('End');
    assert.deepEqual(await dual.evaluate(d => d.values), [3200, 3200]);
    const pass = demo('c-password').locator('input');
    await pass.fill('12345');
    assert.equal(await demo('c-password').locator('[role=status]').innerText(), '3 more to go');
    await demo('c-password').getByRole('button').click();
    assert.equal(await pass.getAttribute('type'), 'text');
  });

  ui('ฟอร์มทีละขั้น: ช่องว่างไปต่อไม่ได้ ย้อนกลับแล้วค่าไม่หาย และจบได้', async (page, demo) => {
    const w = demo('c-wizard'), next = w.locator('.feel-wizard__foot button').nth(1), step = () => w.locator('feel-wizard').evaluate(f => f.step);
    await next.click();
    assert.equal(await step(), 0);
    await w.locator('input').first().fill('Mali');
    await next.click(); await next.click();
    assert.equal(await step(), 2);
    await w.getByRole('button', { name: 'Back' }).click(); await w.getByRole('button', { name: 'Back' }).click();
    assert.equal(await w.locator('input').first().inputValue(), 'Mali');
    await next.click(); await next.click(); await next.click();
    await text(w.locator('> p'), 'Booked');
  });

  ui('จัดลำดับ: ลากและใช้ลูกศร', async (page, demo) => {
    const list = demo('c-reorder').locator('feel-reorder'), order = () => list.evaluate(l => l.order), grip = list.locator('button').first();
    await grip.scrollIntoViewIfNeeded();
    const b = await grip.boundingBox();
    await page.mouse.move(b.x + 20, b.y + 20);
    await page.mouse.down();
    await page.mouse.move(b.x + 20, b.y + 145, { steps: 12 });
    await page.mouse.up();
    assert.deepEqual(await order(), ['Noodle shop', 'Viewpoint', 'Old pier']);
    await page.waitForTimeout(300);
    await list.locator('li').last().locator('button').press('ArrowUp');
    assert.deepEqual(await order(), ['Noodle shop', 'Old pier', 'Viewpoint']);
    assert.match(await page.evaluate(() => document.activeElement.ariaLabel), /Old pier/);
  });

  ui('ปัดแถว: ปัดด้วยนิ้ว ลบแล้วแถวหาย และแถบแจ้งปิดเปิดได้', async (page, demo) => {
    const rows = demo('c-swipe').locator('feel-swipe'), front = rows.first().locator('.feel-swipe__front');
    await front.scrollIntoViewIfNeeded();
    const b = await front.boundingBox();
    await page.mouse.move(b.x + 150, b.y + 25);
    await page.mouse.down();
    await page.mouse.move(b.x + 50, b.y + 25, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(450);
    await rows.first().getByRole('button', { name: 'Delete' }).click();
    await page.waitForFunction(() => document.querySelectorAll('#c-swipe feel-swipe').length === 1);
    const alert = demo('c-alert').locator('feel-alert');
    const high = (await alert.boundingBox()).height;
    await alert.getByRole('button').click();
    await alert.waitFor({ state: 'hidden' });
    await demo('c-alert').getByRole('button', { name: 'Show again' }).click();
    await page.waitForTimeout(400);
    assert.equal((await alert.boundingBox()).height, high);
  });

  ui('หยิบใส่ตะกร้า: ปุ่มกลายเป็นตัวเพิ่มลดและกลับได้', async (page, demo) => {
    const add = demo('c-add').locator('feel-add'), value = () => add.evaluate(a => a.value);
    await add.getByRole('button', { name: 'Add to cart' }).click();
    await add.getByRole('button', { name: 'Increase' }).click();
    assert.equal(await value(), 2);
    for (let i = 0; i < 2; i++) await add.getByRole('button', { name: 'Decrease' }).click();
    assert.equal(await value(), 0);
    assert.equal(await add.getByRole('button', { name: 'Add to cart' }).isVisible(), true);
  });

  ui('ค้นหาทั้งเว็บด้วย Ctrl K และช่องค้นหาด้วย /', async page => {
    await page.keyboard.press('Control+k');
    await page.keyboard.type('peak-end');
    await page.keyboard.press('Enter');
    await text(page.locator('#pname'), 'Peak-end rule');
    await page.keyboard.press('/');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'q');
  });

  ui('หมวด: กรองได้ ลิงก์จำหมวด และหลักการในแผ่นโค้ดพากลับได้', async page => {
    await page.check('#kinds [value=nav]');
    const names = () => page.$$eval('#wall article', a => a.map(e => e.id).sort());
    const nav = await names();
    assert.ok(nav.length > 5 && nav.includes('c-tabs') && !nav.includes('c-button'));
    await page.reload();
    await page.waitForSelector('article');
    assert.deepEqual(await names(), nav);
    await page.click('#c-tabs .getcode');
    await page.locator('#sfrom a').filter({ hasText: 'Move the way' }).click();
    await text(page.locator('#pname'), 'Move the way');
    assert.match(await page.innerText('#puse'), /Tabs/);
  });

  ui('ป้าย web และ native app: กรองทั้งสองส่วน นับถูก ลิงก์จำได้ และบอกชื่อใน iOS กับ Android', async page => {
    const names = () => page.$$eval('#wall article', a => a.map(e => e.id));
    assert.equal(await page.locator('#wall .for').count(), 89);
    await page.click('#for [value=app]');
    const app = await names();
    assert.ok(app.includes('c-swipe') && app.includes('c-button') && !app.includes('c-pages'));
    assert.equal(await page.locator('#kinds small').first().innerText(), String(app.length));
    assert.equal(await page.getAttribute('#side', 'value'), 'app');
    await page.reload();
    await page.waitForSelector('article');
    assert.equal((await names()).length, app.length);
    await page.click('#c-switch .getcode');
    await text(page.locator('#snative'), 'Android, Compose');
    await page.click('#sclose');
    await page.click('#for [value=web]');
    const web = await names();
    assert.ok(web.includes('c-pages') && !web.includes('c-swipe'));
    await page.click('#c-pages .getcode');
    await text(page.locator('#sname'), 'Pagination');
    assert.equal(await page.isVisible('#snative'), false);
  });

  ui('ปรับแต่ง: ทุกตัวปรับของทุกชิ้นเปลี่ยนเดโมและโค้ดจริง และคืนค่าเดิมได้', async page => {
    const bad = await page.evaluate(async () => {
      const load = p => import(new URL(p, location.href));
      const { COMPONENTS, sourceOf } = await load('site/components.js'), { controlsOf } = await load('site/tune.js');
      const bad = [], few = [];
      for (const c of COMPONENTS) {
        const card = document.getElementById(c.id), demo = card.querySelector('.demo'), controls = controlsOf(c.id), plain = sourceOf(c);
        if (controls.length < 2) few.push(c.id);
        card.querySelector('.adjust').click();
        const box = card.querySelector('.tune'), sheet = document.querySelector('#sheet');
        const code = async () => {
          card.querySelector('.getcode').click();
          while (!sheet.open) await new Promise(r => setTimeout(r, 2));
          const text = document.querySelector('#scode').textContent, shut = new Promise(r => sheet.addEventListener('close', r, { once: true }));
          sheet.close();
          await shut;
          return text;
        };
        // หนึ่งแถวต่อหนึ่งตัวปรับ เรียงตามลำดับ
        for (const [i, k] of controls.entries()) {
          const row = box.children[i], input = row.querySelector('input'), set = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
          const targets = () => k.css ? [...demo.querySelectorAll(k.on)].map(e => e.style.cssText).join() : demo.innerHTML;
          const before = targets();
          if (k.type === 'range') set(input, Number(input.value) === k.max ? k.min : k.max);
          else if (k.type === 'text') set(input, 'It’s "new" <b>');
          else if (k.type === 'switch') input.click();
          else if (k.type === 'choice') row.querySelector(`button:not([value="${k.def}"])`).click();
          else row.querySelectorAll('input')[1].click();
          if (!k.opt && targets() === before) bad.push(`${c.id} ${k.key} demo`);
          const now = await code();
          if (now === plain) bad.push(`${c.id} ${k.key} code`);
          box.querySelector('.reset').click();
          if (await code() !== plain) bad.push(`${c.id} ${k.key} reset`);
        }
        card.querySelector('.adjust').click();
      }
      return { bad, few };
    });
    assert.deepEqual(bad, { bad: [], few: [] });
  });

  ui('ปรับแต่ง: ความเร็วมีผลกับแอนิเมชันจริง มุมโค้งและสีมีผลกับหน้าตา และสุ่มได้', async (page, demo) => {
    const css = (q, k) => page.locator(q).first().evaluate((e, k) => getComputedStyle(e)[k], k);
    await page.click('#c-button .adjust');
    await page.locator('#c-button .tune [value="#ad4526"]').check();
    assert.equal(await css('#c-button .demo .feel-btn:last-child', 'backgroundColor'), 'rgb(173, 69, 38)');
    await page.locator('#c-button .tune input[type=range]').first().fill('0');
    assert.equal(await css('#c-button .demo .feel-btn', 'borderRadius'), '0px');
    await page.click('#c-stepper .adjust');
    await page.locator('#c-stepper .tune input[type=range]').last().fill('0.25');
    await demo('c-stepper').getByRole('button', { name: 'Increase' }).click();
    assert.equal(await demo('c-stepper').locator('output').evaluate(e => e.getAnimations({ subtree: true })[0]?.playbackRate ?? e.parentNode.getAnimations({ subtree: true })[0]?.playbackRate), 0.25);
    await page.click('#c-button .tune .row button >> nth=0');
    assert.match(await demo('c-button').locator('.feel-btn').first().getAttribute('style'), /zoom/);
    await page.click('#c-button .reset');
    assert.equal(await demo('c-button').locator('.feel-btn').first().getAttribute('style'), null);
  });

  ui('ธีมของเว็บ: เปลี่ยนทั้งหน้า จำไว้ แชร์ลิงก์ได้ และอ่านออกทุกธีมทั้งสว่างและมืด', async page => {
    const page$ = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
    const clear = await page$();
    await page.locator('#looks [value=clay]').check({ force: true });
    await page.waitForFunction(() => document.documentElement.dataset.look === 'clay' && !document.documentElement.classList.contains('feel-turning'));
    assert.notEqual(await page$(), clear);
    assert.match(page.url(), /look=clay/);
    await page.goto(url);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.look), 'clay');
    await page.click('#c-tabs .getcode');
    await text(page.locator('#slook'), 'data-look="clay"');
    await page.click('#sclose');
    const weak = await page.evaluate(() => {
      const root = document.documentElement, ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), probe = document.body.appendChild(document.createElement('i')), out = [];
      const light = v => { probe.style.color = v; ctx.fillStyle = getComputedStyle(probe).color; ctx.fillRect(0, 0, 1, 1); const c = [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3).map(x => x / 255).map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722; };
      const ratio = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
      for (const look of ['', 'moss', 'clay', 'dusk', 'bloom', 'ink', 'glass']) for (const theme of ['light', 'dark']) {
        root.dataset.look = look; root.dataset.theme = theme;
        for (const [a, b] of [['text', 'page'], ['text', 'solid'], ['soft', 'page'], ['soft', 'solid'], ['accent', 'page'], ['accent', 'solid'], ['on-primary', 'primary'], ['danger-text', 'solid']]) {
          const r = ratio(`var(--feel-${a})`, `var(--feel-${b})`);
          if (r < 4.5) out.push(`${look || 'clear'} ${theme} ${a}/${b} ${r.toFixed(2)}`);
        }
      }
      return out;
    });
    assert.deepEqual(weak, []);
  });

  ui('ธีมกระจก: ขอบหักเห กระจกไม่ซ้อนกระจก ตัวหนังสืออ่านออกบนภาพทุกจุด และเลิกใช้แล้วไม่เหลือร่องรอย', async (page, demo) => {
    const back = () => page.evaluate(() => getComputedStyle(document.body, '::before').backgroundImage);
    assert.equal(await back(), 'none');
    await page.locator('#looks [value=glass]').check({ force: true });
    await page.waitForFunction(() => document.querySelectorAll('filter[id^=feel-lens]').length > 5 && !document.documentElement.classList.contains('feel-turning'));
    assert.match(await back(), /glass-light\.jpg/);
    const nav = page.locator('#nav');
    assert.match(await nav.evaluate(e => getComputedStyle(e).backdropFilter), /blur\(5px\) url\(.*#feel-lens-\d+.*\) saturate/);
    assert.equal(await page.locator('[data-glass] [data-glass]').count(), 0);
    await demo('c-segmented').locator('feel-segmented').scrollIntoViewIfNeeded();
    const b = await demo('c-segmented').locator('feel-segmented').boundingBox();
    await page.mouse.move(b.x + 20, b.y + 20);
    await page.mouse.down();
    await page.waitForFunction(() => Number(document.querySelector('#c-segmented feel-segmented').style.scale) > 1);
    await page.mouse.up();
    await page.waitForFunction(() => !document.querySelector('#c-segmented feel-segmented').style.scale);
    const weak = await page.evaluate(async () => {
      const lum = c => { const v = c.map(x => x / 255).map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return v[0] * 0.2126 + v[1] * 0.7152 + v[2] * 0.0722; };
      const ctx = Object.assign(document.createElement('canvas'), { width: 200, height: 130 }).getContext('2d', { willReadFrequently: true }), probe = document.body.appendChild(document.createElement('i')), out = [];
      for (const theme of ['light', 'dark']) {
        document.documentElement.dataset.theme = theme;
        const img = new Image(); img.src = `site/img/glass-${theme}.jpg`; await img.decode();
        ctx.drawImage(img, 0, 0, 200, 130);
        const d = ctx.getImageData(0, 0, 200, 130).data, all = [];
        for (let i = 0; i < d.length; i += 4) all.push(lum([d[i], d[i + 1], d[i + 2]]));
        for (const k of ['text', 'soft', 'accent']) {
          probe.style.color = `var(--feel-${k})`;
          const l = lum(getComputedStyle(probe).color.match(/[\d.]+/g).slice(0, 3).map(Number)), worst = Math.min(...[Math.min(...all), Math.max(...all)].map(p => (Math.max(p, l) + 0.05) / (Math.min(p, l) + 0.05)));
          if (worst < 4.5) out.push(`${theme} ${k} ${worst.toFixed(2)}`);
        }
      }
      return out;
    });
    assert.deepEqual(weak, []);
    await page.locator('#looks [value=clear]').check({ force: true });
    await page.waitForFunction(() => !document.documentElement.dataset.look && !document.documentElement.classList.contains('feel-turning'));
    assert.deepEqual(await page.evaluate(() => [document.querySelectorAll('[data-glass], [data-look]').length, [...document.querySelectorAll('filter[id^=feel-lens]')].filter(f => !document.querySelector('.feel-lens__drop').style.cssText.includes(f.id)).length, document.querySelector('#nav').getAttribute('style')]), [0, 0, null]);
  });

  ui('ประเภทเว็บ: กรองชิ้นที่ใช้ ลิงก์จำได้ และทุกประเภทเปิดเป็นหน้าเต็มที่ทำงานได้ทั้งสองภาษา', async (page, demo, errors) => {
    const names = () => page.$$eval('#wall article', a => a.map(e => e.id));
    await page.locator('#sites [value=shop]').check({ force: true });
    let now = await names();
    assert.ok(now.includes('c-cart') && now.includes('c-rating') && !now.includes('c-toc'));
    assert.match(page.url(), /build=shop/);
    await page.reload();
    await page.waitForSelector('article');
    assert.deepEqual((await names()).sort(), now.sort());
    const wrong = await page.evaluate(async () => { const { SITES } = await import('/site/sites.js'), { COMPONENTS } = await import('/site/components.js'); const ids = COMPONENTS.map(c => c.id), used = SITES.flatMap(s => [...s.page, ...s.also]); return { unknown: used.filter(id => !ids.includes(id)), twice: SITES.filter(s => new Set([...s.page, ...s.also]).size < s.page.length + s.also.length).map(s => s.id), lost: COMPONENTS.filter(c => c.kind === 'page' && !used.includes(c.id)).map(c => c.id) }; });
    assert.deepEqual(wrong, { unknown: [], twice: [], lost: [] });
    for (const lang of ['en', 'th']) {
      await page.click(`#lang [value=${lang}]`);
      for (const id of ['landing', 'shop', 'portfolio', 'dashboard', 'blog', 'booking']) {
        await page.locator(`#sites [value=${id}]`).check({ force: true });
        await page.click('#seepage');
        const frame = page.frameLocator('#pageframe iframe'), want = await page.evaluate(async id => (await import('/site/sites.js')).SITES.find(s => s.id === id).page.length, id);
        await frame.locator('main > div').last().waitFor();
        assert.equal(await frame.locator('main > div').count(), want);
        await page.waitForTimeout(350);
        const r = await frame.locator('body').evaluate((b, lang) => ({ wide: b.scrollWidth <= innerWidth, thai: lang === 'th' || !/[\u0e01-\u0e3a]/.test(b.innerText), alive: [...b.querySelectorAll('*')].filter(e => e.localName.startsWith('feel-') && !customElements.get(e.localName)).length }), lang);
        assert.deepEqual(r, { wide: true, thai: true, alive: 0 }, `${id} ${lang}`);
        assert.deepEqual(errors, [], id);
        await page.click('#pageclose');
      }
    }
  });

  ui('ชิ้นของร้านค้า บล็อก และเว็บจอง: ตะกร้ารวมราคา กรองสินค้า สารบัญตามที่อ่าน และวันที่ไม่ย้อน', async (page, demo) => {
    const cart = demo('c-cart').locator('feel-cart'), total = () => cart.evaluate(c => c.total);
    assert.equal(await total(), 1230);
    await cart.getByRole('button', { name: 'Increase' }).first().click();
    assert.equal(await total(), 1620);
    assert.match(await cart.locator('.feel-cart__note').innerText(), /free delivery/);
    await cart.locator('li').nth(1).getByRole('button', { name: 'Decrease' }).click();
    await page.waitForFunction(() => document.querySelectorAll('#c-cart li').length === 1);
    for (let i = 0; i < 3; i++) await cart.getByRole('button', { name: 'Decrease' }).click();
    await cart.locator('.feel-cart__empty').waitFor();
    assert.equal(await cart.locator('> .feel-btn').isDisabled(), true);
    await demo('c-products').getByRole('radio', { name: 'Light' }).check();
    assert.deepEqual(await demo('c-products').locator('li:visible b').allInnerTexts(), ['Reading lamp']);
    const toc = demo('c-toc');
    await toc.locator('[data-scroll]').evaluate(e => e.scrollTo(0, 9999));
    await text(toc.locator('nav [aria-current]'), 'The way back');
    await toc.getByRole('button', { name: 'Start early' }).click();
    await text(toc.locator('nav [aria-current]'), 'Start early');
    const box = demo('c-booking');
    await box.locator('[name=from]').fill('2027-03-01');
    assert.equal(await box.locator('[name=to]').inputValue(), '2027-03-02');
    assert.equal(await box.locator('.feel-sr').textContent(), '฿1,800');
    const chart = demo('c-chart').locator('.feel-chart__plot');
    await chart.focus();
    await page.keyboard.press('End');
    assert.match(await demo('c-chart').locator('.feel-chart__head').innerText(), /Sun\s*฿8,700/);
    const nav = demo('c-navbar').locator('feel-navbar');
    await page.setViewportSize({ width: 390, height: 800 });
    await nav.getByRole('button', { name: 'Menu' }).click();
    await nav.getByRole('link', { name: 'Stories' }).click();
    assert.equal(await nav.getAttribute('open'), null);
    assert.equal(await nav.locator('[aria-current]').innerText(), 'Stories');
  });

  ui('ลดการเคลื่อนไหว: ไม่มีการเลื่อน และ component ยังทำงาน', async (page, demo) => {
    assert.equal(await page.evaluate(async () => {
      const m = await import('/src/index.js'), el = document.querySelector('.target');
      const all = [m.shake(el), m.reveal(el), m.pop(el), ...m.stagger(el.parentNode)];
      return all.flatMap(a => a.effect.getKeyframes()).filter(k => (k.transform ?? 'none') !== 'none' || k.translate || k.scale || k.clipPath).length;
    }), 0);
    await demo('c-submit').locator('button').click();
    await page.waitForSelector('#c-submit feel-submit[state=done]');
  }, { reducedMotion: 'reduce' });

  ui('ไม่มีการเลื่อนแนวนอน และไม่มีชิ้นไหนล้นคอลัมน์', async page => {
    for (const lang of ['en', 'th']) {
      await page.click(`#lang [value=${lang}]`);
      for (const width of [360, 390, 720, 1024, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        await page.waitForTimeout(150);
        const r = await page.evaluate(() => [document.documentElement.scrollWidth <= innerWidth, [...document.querySelectorAll('article')].filter(a => [...a.firstChild.children].some(c => c.getBoundingClientRect().width > a.clientWidth + 1)).map(a => a.id)]);
        assert.deepEqual(r, [true, []], `${lang} ${width}px`);
      }
    }
  });

  test('import ฝั่งเซิร์ฟเวอร์ได้โดยไม่พัง', async () => {
    assert.equal(typeof (await import('../src/index.js')).toast, 'function');
  });
});
