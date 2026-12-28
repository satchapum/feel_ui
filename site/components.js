// component แต่ละชิ้น: html คือสิ่งที่วางบนหน้า และ run คือโค้ดที่ทำงานจริง
// โค้ดที่แสดงดึงมาจากสองค่านี้ตรง ๆ จึงตรงกับเดโมเสมอ คำแปลไทยของข้อความอยู่ใน th.js
// uses = ชื่อที่ต้อง import, from = หลักการที่มาจาก, desc และ api = [อังกฤษ, ไทย]
import { MORE } from './components-more.js';
import { LENS, PAGE } from './components-page.js';
import { translate } from './i18n.js';
import { icon } from './icons.js';
import { applyHtml, controlsOf, cssOf, optionsOf, styleCode } from './tune.js';

/** หมวดของ component ตามงานที่ใช้ */
export const KINDS = [
  ['act', ['Actions', 'ปุ่มและคำสั่ง']], ['form', ['Forms', 'ฟอร์ม']], ['nav', ['Navigation', 'การนำทาง']], ['tell', ['Feedback', 'บอกสถานะ']], ['show', ['Content', 'เนื้อหา']], ['move', ['Touch and motion', 'สัมผัสและขยับ']], ['page', ['Page sections', 'ส่วนของหน้าเว็บ']],
];

const BASE = [
{
  id: 'c-sidebar', kind: 'nav', name: 'Sidebar', tag: 'feel-segmented nav vertical', from: ['jakob', 'serial'],
  desc: ['Navigation whose highlight slides to the item you choose.', 'เมนูข้างที่พื้นหลังเลื่อนตามไปหาหัวข้อที่เลือก'],
  html: `<feel-segmented nav vertical value="projects" aria-label="Main">
  <button value="home">${icon('home')}Home</button>
  <button value="inbox">${icon('inbox')}Inbox</button>
  <button value="projects">${icon('folder')}Projects</button>
  <button value="settings">${icon('gear')}Settings</button>
</feel-segmented>`,
  api: [['nav', 'Marks the choice as the current page', 'ใช้เป็นเมนูนำทาง'], ['vertical', 'Stacks the items', 'เรียงลงมา'], ['feel-change', 'Event with detail.value', 'event ที่มี detail.value']],
},
{
  id: 'c-range', kind: 'form', name: 'Slider', tag: 'feel-range', from: ['fitts'],
  desc: ['A native range input with a wide thumb and a live value.', 'ช่องเลื่อนของเบราว์เซอร์ หัวจับกว้างจับง่าย และบอกค่าทันที'],
  html: `<feel-range unit="%">
  <label>Volume<input type="range" value="42"></label>
</feel-range>`,
  api: [['unit', 'Text after the value', 'หน่วยต่อท้ายค่า'], ['min, max, step', 'Set these on the input', 'ตั้งที่ input']],
},
{
  id: 'c-code', kind: 'form', name: 'Code input', tag: 'feel-code', from: ['miller', 'postel'],
  desc: ['One real input drawn as cells, so pasting and SMS autofill work.', 'เป็นช่องเดียวที่วาดเป็นหลายกล่อง จึงวางรหัสและเติมจาก SMS ได้'],
  html: `<feel-code length="6" value="5284"></feel-code>`,
  api: [['length', 'Number of digits', 'จำนวนหลัก'], ['feel-complete', 'Event when every digit is in', 'event เมื่อครบทุกหลัก'], ['value', 'Digits so far', 'ตัวเลขที่ใส่แล้ว']],
},
{
  id: 'c-ring', kind: 'tell', name: 'Gauge', tag: 'feel-ring', from: ['proximity'],
  desc: ['A ring that shows how much is used. It fills once, the first time you see it.', 'วงแหวนบอกว่าใช้ไปแล้วเท่าไร เส้นวิ่งเติมครั้งเดียวตอนเลื่อนมาเห็นครั้งแรก'],
  html: `<div class="feel-surface row">
  <feel-ring value="71" aria-label="Used space"></feel-ring>
  <div><b>Cloud space</b><br><small>142 of 200 GB</small></div>
</div>`,
  api: [['value, max', 'Max is 100 by default', 'max ปกติคือ 100']],
},
{
  id: 'c-button', kind: 'act', name: 'Button', tag: '.feel-btn', from: ['squash', 'fitts', 'hit'],
  desc: ['Gives a little when pressed and is never under 44 px tall. CSS only.', 'ยุบลงเล็กน้อยตอนกด สูงอย่างน้อย 44 พิกเซล ใช้แค่ CSS'],
  html: `<button class="feel-btn feel-btn--quiet">Reset</button>
<button class="feel-btn">Save changes</button>`,
  api: [['feel-btn--quiet', 'Secondary button', 'ปุ่มรอง'], ['feel-btn--danger', 'Destructive button', 'ปุ่มอันตราย'], ['feel-hit', 'Grows a small icon’s hit area to 44 px', 'ขยายพื้นที่กดของไอคอนเล็กเป็น 44 พิกเซล']],
},
{
  id: 'c-segmented', kind: 'form', name: 'Segmented control', tag: 'feel-segmented', from: ['slow', 'hick'],
  desc: ['Pick one of a few. The thumb slides, so the change is easy to follow.', 'เลือกหนึ่งจากไม่กี่ตัว แผ่นพื้นเลื่อนให้เห็นว่าเปลี่ยนไปไหน'],
  html: `<feel-segmented value="board" aria-label="View">
  <button value="list">${icon('list')}List</button>
  <button value="board">${icon('board')}Board</button>
  <button value="time">${icon('clock')}Time</button>
</feel-segmented>`,
  api: [['value', 'The chosen button', 'ปุ่มที่เลือก'], ['feel-change', 'Event with detail.value', 'event ที่มี detail.value']],
},
{
  id: 'c-submit', kind: 'act', name: 'Submit button', tag: 'feel-submit', from: ['pose', 'doherty'],
  desc: ['Shrinks to a spinner, then becomes the result. Blocks double taps.', 'หดเป็นวงโหลด แล้วกลายเป็นผลลัพธ์ กันการกดซ้ำให้เอง'],
  html: `<feel-submit done-label="Ordered">
  <button class="feel-btn">Place order</button>
</feel-submit>`,
  run: ({ $, opt }) => {
    const submit = $('feel-submit');
    const save = () => new Promise(ok => setTimeout(ok, opt.wait));
    submit.onclick = () => submit.run(save);
  },
  api: [['run(task)', 'Takes a promise or async function and moves through the states', 'รับ promise หรือฟังก์ชัน async แล้วเดินสถานะให้'], ['state', 'idle, loading, done, error', 'idle, loading, done, error'], ['loading-label, done-label, error-label', 'Text for each state', 'ข้อความของแต่ละสถานะ']],
},
{
  id: 'c-calendar', kind: 'form', name: 'Calendar', tag: 'feel-calendar', from: ['region', 'restorff'],
  desc: ['Months slide in from the side you are heading to. By keyboard the change is instant.', 'เดือนใหม่เลื่อนเข้ามาจากทิศที่ไป เลือกวันด้วยเมาส์หรือลูกศร Page Up และ Page Down เปลี่ยนเดือน ภาษาไทยใช้ปี พ.ศ.'],
  html: `<feel-calendar value="2027-02-12"></feel-calendar>`,
  api: [['value', 'Date as YYYY-MM-DD', 'วันที่แบบ YYYY-MM-DD (ค.ศ.)'], ['feel-change', 'Event with detail.value', 'event ที่มี detail.value']],
},
{
  id: 'c-carousel', kind: 'show', name: 'Carousel', tag: 'feel-carousel', from: ['slow'],
  desc: ['Swipe, scroll or use the arrows. Built on native scroll snapping.', 'ปัด เลื่อน หรือกดลูกศร ใช้การเลื่อนของเบราว์เซอร์เอง'],
  html: `<feel-carousel aria-label="Places">
  <div data-track>
    <img src="site/img/dusk.jpg" alt="">
    <img src="site/img/sand.jpg" alt="">
  </div>
</feel-carousel>`,
  api: [['show(i)', 'Goes to a slide, wraps at the ends', 'ไปยังภาพที่ต้องการ วนเมื่อสุดทาง'], ['index', 'Current slide', 'ภาพปัจจุบัน']],
},
{
  id: 'c-switch', kind: 'form', name: 'Switch', tag: '.feel-switch', from: ['squash'],
  desc: ['A native checkbox that slides. The knob stretches while pressed.', 'checkbox ของเบราว์เซอร์ที่เลื่อนได้ หัวปุ่มยืดตอนกด'],
  html: `<label class="feel-option">Notifications<input class="feel-switch" type="checkbox" role="switch" checked></label>`,
  api: [['feel-option', 'Makes the whole row tappable', 'ทำให้กดได้ทั้งแถว']],
},
{
  id: 'c-check', kind: 'form', name: 'Checkbox', tag: '.feel-check', from: ['hit'],
  desc: ['A native checkbox whose tick is drawn in one stroke.', 'checkbox ของเบราว์เซอร์ที่เครื่องหมายถูกถูกขีดเข้ามาทีเดียว'],
  html: `<label class="feel-option"><input class="feel-check" type="checkbox" checked>Remember me</label>`,
  api: [['feel-option', 'Makes the whole row tappable', 'ทำให้กดได้ทั้งแถว']],
},
{
  id: 'c-menu', kind: 'act', name: 'Menu', tag: 'feel-menu', from: ['origin', 'timing', 'frequency'],
  desc: ['Grows from its button. Opened by keyboard, it skips the animation.', 'โตออกมาจากปุ่ม ถ้าเปิดด้วยคีย์บอร์ดจะแสดงทันทีไม่มีแอนิเมชัน'],
  html: `<feel-menu>
  <button class="feel-btn feel-btn--quiet">Options</button>
  <div data-menu>
    <button value="rename">${icon('pen')}Rename</button>
    <button value="copy">${icon('copy')}Duplicate</button>
    <button value="link">${icon('link')}Copy link</button>
    <button value="delete" class="feel-danger">${icon('bin')}Delete</button>
  </div>
</feel-menu>
<p role="status"></p>`,
  run: ({ $ }) => {
    $('feel-menu').addEventListener('feel-select', e => {
      $('p').textContent = e.detail.item.textContent;
    });
  },
  api: [['align="end"', 'Lines up with the button’s right edge', 'ชิดขวาของปุ่ม'], ['feel-select', 'Event with detail.value and detail.item', 'event ที่มี detail.value และ detail.item'], ['show(), hide()', 'Open and close from code', 'สั่งเปิดปิดเอง']],
},
{
  id: 'c-table', kind: 'show', name: 'Sortable table', tag: 'feel-table', from: ['region', 'expand'],
  desc: ['Rows glide to their new place, so you don’t lose the one you were reading.', 'แถวเลื่อนไปที่ใหม่ให้เห็น จึงไม่หลงแถวที่กำลังอ่าน'],
  html: `<feel-table>
  <table>
    <thead><tr><th data-sort>Name</th><th>Status</th><th data-sort>Seen</th></tr></thead>
    <tbody>
      <tr><td>Mali</td><td><span class="feel-badge feel-badge--good">Active</span></td><td data-value="4">4m ago</td></tr>
      <tr><td>Ton</td><td><span class="feel-badge">Invited</span></td><td data-value="120">2h ago</td></tr>
      <tr><td>Fern</td><td><span class="feel-badge feel-badge--good">Active</span></td><td data-value="7200">5d ago</td></tr>
    </tbody>
  </table>
</feel-table>`,
  api: [['data-sort', 'Put on each sortable th', 'ใส่ที่ th ที่ให้เรียงได้'], ['data-value', 'Sort key when it differs from the text', 'ค่าที่ใช้เรียงเมื่อไม่ตรงกับข้อความ']],
},
{
  id: 'c-stepper', kind: 'form', name: 'Stepper', tag: 'feel-stepper', from: ['fitts'],
  desc: ['The number rolls the way it changes, and shakes its head at the limit.', 'ตัวเลขเลื่อนตามทิศที่เพิ่มหรือลด และสั่นเบา ๆ เมื่อถึงขีดจำกัด'],
  html: `<feel-stepper value="4" min="1" max="9" aria-label="Guests"></feel-stepper>`,
  api: [['value, min, max', 'Min is 0 by default', 'min ปกติคือ 0'], ['feel-change', 'Event with detail.value', 'event ที่มี detail.value']],
},
{
  id: 'c-hold', kind: 'act', name: 'Hold to confirm', tag: 'feel-hold', from: ['hold'],
  desc: ['Works only once the bar is full. Enter and Space can be held too, and screen readers press twice.', 'ทำงานเมื่อแถบเต็มเท่านั้น กด Enter หรือ Space ค้างได้ ส่วนโปรแกรมอ่านจอใช้การกดสองครั้ง'],
  html: `<feel-hold duration="1500">
  <button class="feel-btn feel-btn--quiet">Hold to delete</button>
</feel-hold>
<p role="status"><span hidden>Album deleted</span></p>`,
  run: ({ $ }) => {
    $('feel-hold').addEventListener('feel-confirm', () => {
      $('p span').hidden = false;
    });
  },
  api: [['duration', 'Hold time in ms', 'เวลากดค้างเป็นมิลลิวินาที'], ['feel-confirm', 'Event when the hold completes', 'event เมื่อกดครบเวลา']],
},
{
  id: 'c-tabbar', kind: 'nav', name: 'Glass tab bar', tag: 'feel-segmented nav', from: ['serial', 'jakob'],
  desc: ['Any component turns to glass inside .feel-glass. Use it over photos.', 'ใส่ component ใดก็ได้ใน .feel-glass จะกลายเป็นกระจก ใช้เมื่อวางบนภาพ'],
  html: `<div class="photo feel-glass">
  <feel-segmented nav value="home" aria-label="Tabs">
    <button value="home">${icon('home')}Home</button>
    <button value="saved">${icon('heart')}Saved</button>
    <button value="trips">${icon('folder')}Trips</button>
  </feel-segmented>
</div>`,
  api: [['feel-glass', 'Put on the box that sits over the photo', 'ใส่ที่กล่องที่อยู่บนภาพ']],
},
{
  id: 'c-toast', kind: 'tell', name: 'Toast with undo', tag: 'toast()', from: ['undo'], uses: ['toast'],
  desc: ['Undo instead of “are you sure?”. The timer pauses while you point at it.', 'ให้เลิกทำได้แทนการถามว่าแน่ใจไหม หยุดนับเวลาเมื่อชี้อยู่'],
  html: `<button class="feel-btn feel-btn--quiet">Delete file</button>`,
  run: ({ $, toast, opt }) => {
    $('button').onclick = () => {
      $('button').disabled = true;
      toast(opt.message, {
        action: 'Undo',
        duration: opt.duration,
        onClose: () => { $('button').disabled = false; },
      });
    };
  },
  api: [['action, onAction', 'Button text and what it does', 'ข้อความและงานของปุ่ม'], ['onClose(reason)', 'Delete for real here unless reason is "action"', 'ถ้าไม่ใช่ "action" ค่อยลบจริงตรงนี้'], ['duration', 'Time on screen, 5000 by default', 'เวลาแสดง ปกติ 5000']],
},
{
  id: 'c-accordion', kind: 'show', name: 'Accordion', tag: '.feel-accordion', from: ['tesler'],
  desc: ['Native details elements, so find-in-page still works. One open at a time.', 'ใช้ details ของเบราว์เซอร์ เปิดทีละข้อ'],
  html: `<div>
  <details class="feel-accordion" name="faq" open><summary>How do the springs feel?</summary><p>Quick to answer, slow to settle.</p></details>
  <details class="feel-accordion" name="faq"><summary>Can I change the colours?</summary><p>Yes. Override the CSS variables.</p></details>
  <details class="feel-accordion" name="faq"><summary>Does it reduce motion?</summary><p>Yes. It follows the system setting.</p></details>
</div>`,
  api: [['name', 'Same name means one open at a time', 'ชื่อเดียวกันจะเปิดได้ทีละข้อ']],
},
{
  id: 'c-number', kind: 'show', name: 'Rolling number', tag: 'feel-number', from: ['follow'],
  desc: ['Digits roll to the new value, so a change is hard to miss.', 'ตัวเลขกลิ้งไปค่าใหม่ จึงเห็นชัดว่าเปลี่ยน'],
  html: `<feel-number value="1250" currency="THB" decimals="0"></feel-number>
<button class="feel-btn feel-btn--quiet">Add ฿250</button>`,
  run: ({ $ }) => {
    $('button').onclick = () => { $('feel-number').value += 250; };
  },
  api: [['value', 'Set it to roll', 'เปลี่ยนค่าแล้วจะกลิ้ง'], ['currency', 'For example THB or USD', 'เช่น THB หรือ USD'], ['decimals', 'Digits after the point', 'จำนวนทศนิยม']],
},
{
  id: 'c-upload', kind: 'form', name: 'Upload', tag: 'feel-upload', from: ['fitts', 'postel'],
  desc: ['Click or drop. It hands you the files; sending them is up to you.', 'กดเลือกหรือลากมาวาง ส่งไฟล์ให้โค้ดของเรา ตัวมันเองไม่ได้อัปโหลด'],
  html: `<feel-upload>
  <label>${icon('up')}<b>Drop files to upload</b><small>PNG or JPG</small><input type="file" accept="image/png,image/jpeg" multiple></label>
</feel-upload>`,
  api: [['feel-files', 'Event with detail.files', 'event ที่มี detail.files'], ['accept, multiple', 'Set these on the input', 'ตั้งที่ input']],
},
{
  id: 'c-steps', kind: 'tell', name: 'Step progress', tag: 'feel-steps', from: ['goal'],
  desc: ['Says how many steps are left, which makes people want to finish.', 'บอกว่าเหลืออีกกี่ขั้น คนจะเห็นเส้นชัยและอยากทำให้จบ'],
  html: `<feel-steps max="4" value="1"></feel-steps>
<button class="feel-btn feel-btn--quiet">Next step</button>`,
  run: ({ $ }) => {
    const steps = $('feel-steps');
    $('button').onclick = () => {
      steps.value = steps.value < steps.max ? steps.value + 1 : 0;
    };
  },
  api: [['value, max', 'Steps done, steps in total', 'ทำไปแล้วกี่ขั้น จากกี่ขั้น'], ['remaining-label', 'For example "{n} to go"', 'เช่น "เหลืออีก {n} ขั้น"'], ['complete-label', 'Text at the end', 'ข้อความเมื่อครบ']],
},
{
  id: 'c-pages', kind: 'nav', name: 'Pagination', tag: 'feel-pages', from: ['hick'],
  desc: ['The highlight slides to the new page. Far pages fold into dots, and focus stays put.', 'พื้นที่เน้นเลื่อนไปหน้าใหม่ เลขที่ไกลถูกย่อเป็นจุด และโฟกัสอยู่ที่เดิม'],
  html: `<feel-pages page="5" total="12"></feel-pages>`,
  api: [['page, total', 'Current page and page count', 'หน้าปัจจุบันและจำนวนหน้า'], ['feel-change', 'Event with detail.page', 'event ที่มี detail.page']],
},
{
  id: 'c-expand', kind: 'show', name: 'Expanding photo', tag: 'expandFrom()', from: ['expand'], uses: ['expandFrom'],
  desc: ['The thumbnail itself grows, then shrinks back to where it was.', 'รูปย่อขยายเป็นรูปใหญ่ แล้วหดกลับที่เดิม'],
  html: `<button class="thumb" aria-label="View photo"><img src="site/img/dusk.jpg" alt=""></button>
<dialog class="feel-expanded" aria-label="Lake at dusk">
  <img src="site/img/dusk.jpg" alt="">
  <button class="feel-btn feel-btn--quiet" data-close>Close</button>
</dialog>`,
  run: ({ $, expandFrom, opt }) => {
    $('.thumb').onclick = () => expandFrom($('.thumb'), $('dialog'), { duration: opt.duration });
  },
  api: [['expandFrom(thumb, dialog, { duration })', 'Opens, and returns a function that closes', 'เปิด และคืนฟังก์ชันสำหรับปิด'], ['data-close', 'Put on the button that closes it', 'ใส่ที่ปุ่มที่ใช้ปิด']],
},
{
  id: 'c-like', kind: 'act', name: 'Like button', tag: 'feel-like', from: ['secondary', 'pulse'],
  desc: ['A small spark on the way in, and nothing when you undo it.', 'มีประกายเล็ก ๆ ตอนกด แต่ตอนเอาออกจะเงียบ'],
  html: `<feel-like><button class="feel-btn feel-btn--quiet">Like</button></feel-like>`,
  api: [['on', 'Starts liked', 'เริ่มต้นแบบกดแล้ว'], ['feel-change', 'Event with detail.on', 'event ที่มี detail.on']],
},
{
  id: 'c-field', kind: 'form', name: 'Field with error', tag: 'feel-field', from: ['exaggerate', 'proximity'],
  desc: ['Shakes and says what is wrong, then clears as soon as you type.', 'สั่นคู่กับข้อความบอกว่าผิดตรงไหน และหายเองเมื่อเริ่มพิมพ์ใหม่'],
  html: `<form>
  <feel-field error="Enter all 4 digits">
    <label>PIN code<input class="feel-input" value="12" inputmode="numeric" autocomplete="off"></label>
  </feel-field>
  <button class="feel-btn">Unlock</button>
</form>`,
  run: ({ $ }) => {
    $('form').onsubmit = e => {
      e.preventDefault();
      const ok = /^\d{4}$/.test($('input').value);
      if (!ok) $('feel-field').setError();
    };
  },
  api: [['error', 'Default message', 'ข้อความปกติ'], ['setError(text)', 'Shows a message and shakes', 'แสดงข้อความและสั่น'], ['clearError()', 'Clears it', 'ล้างข้อความ']],
},
{
  id: 'c-countdown', kind: 'tell', name: 'Countdown', tag: 'feel-countdown', from: ['region'],
  desc: ['Counts to a moment, so it stays right even after the tab sleeps.', 'นับถอยหลังไปยังเวลาจริง จึงไม่เพี้ยนแม้สลับไปแท็บอื่น'],
  html: `<feel-countdown seconds="8070"></feel-countdown>`,
  api: [['seconds', 'Time from now', 'นับจากตอนนี้กี่วินาที'], ['until', 'Or a date and time', 'หรือกำหนดวันและเวลา'], ['feel-end', 'Event at zero', 'event เมื่อถึงศูนย์']],
},
{
  id: 'c-tags', kind: 'form', name: 'Tag input', tag: 'feel-tags', from: ['region', 'hit'],
  desc: ['Enter or a comma adds a tag, Backspace takes the last one away. The rest close the gap.', 'ตัวที่เหลือเลื่อนมาปิดช่องว่างเมื่อลบ กด Enter หรือจุลภาคเพื่อเพิ่ม กด Backspace เพื่อลบตัวท้าย'],
  html: `<feel-tags value="Quiet,Lakeside"></feel-tags>`,
  api: [['value', 'Starting tags, separated by commas', 'แท็กเริ่มต้น คั่นด้วยจุลภาค'], ['values', 'The tags now', 'แท็กที่มีตอนนี้'], ['feel-change', 'Event with detail.values', 'event ที่มี detail.values']],
},
{
  id: 'c-dialog', kind: 'tell', name: 'Dialog', tag: '.feel-dialog', from: ['staging'],
  desc: ['The browser’s own dialog, so focus and Esc are handled. We add the dimming.', 'ใช้ dialog ของเบราว์เซอร์ จึงกักโฟกัสและปิดด้วย Esc ได้เอง เพิ่มแค่ฉากหลังหรี่'],
  html: `<button class="feel-btn feel-btn--quiet">Delete album</button>
<dialog class="feel-dialog" aria-label="Delete album">
  <b>Delete this album?</b>
  <p>The photos stay in your library.</p>
  <form method="dialog">
    <button class="feel-btn feel-btn--quiet">Keep</button>
    <button class="feel-btn feel-btn--danger" value="delete">Delete</button>
  </form>
</dialog>`,
  run: ({ $ }) => {
    $('button').onclick = () => $('dialog').showModal();
  },
  api: [['showModal()', 'Opens it (built in)', 'เปิด (ของเบราว์เซอร์)'], ['returnValue', 'Value of the button that closed it (built in)', 'value ของปุ่มที่กดปิด (ของเบราว์เซอร์)']],
},
{
  id: 'c-sheet', kind: 'tell', name: 'Sheet', tag: '.feel-sheet', from: ['slow', 'staging'],
  desc: ['Slides in from the side, or from the bottom on a phone.', 'เลื่อนเข้ามาจากด้านข้าง บนมือถือเลื่อนขึ้นจากด้านล่าง'],
  html: `<button class="feel-btn feel-btn--quiet">Open sheet</button>
<dialog class="feel-sheet" closedby="any" aria-label="Filters">
  <b>Filters</b>
  <label class="feel-option"><input class="feel-check" type="checkbox">Near water</label>
  <form method="dialog"><button class="feel-btn">Done</button></form>
</dialog>`,
  run: ({ $ }) => {
    $('button').onclick = () => $('dialog').showModal();
  },
  api: [['closedby="any"', 'Lets a tap outside close it (built in)', 'กดข้างนอกเพื่อปิดได้ (ของเบราว์เซอร์)']],
},
{
  id: 'c-avatars', kind: 'show', name: 'Avatar stack', tag: '.feel-avatars', from: ['region'],
  desc: ['People lift out of the stack when you point at them. CSS only.', 'คนที่ชี้จะยกขึ้นมาจากกอง ใช้แค่ CSS'],
  html: `<div class="feel-avatars" role="img" aria-label="Team members">
  <span style="background:#8a5a2b">MA</span>
  <span style="background:#2f6f62">TO</span>
  <span style="background:#5b4a9e">FE</span>
  <span style="background:#9a3f55">PL</span>
  <span>+2</span>
</div>`,
  api: [['feel-avatars', 'Works with img or span', 'ใช้กับ img หรือ span ก็ได้']],
},
{
  id: 'c-copy', kind: 'act', name: 'Copy command', tag: 'feel-copy', from: ['crossfade', 'pulse'],
  desc: ['Copies the text and swaps the icon to a tick.', 'คัดลอกข้อความ แล้วไอคอนเปลี่ยนเป็นเครื่องหมายถูก'],
  html: `<feel-copy><code>npm i github:satchapum/feel_ui</code></feel-copy>`,
  api: [['code', 'The text to copy goes in here', 'ข้อความที่จะคัดลอกอยู่ในนี้']],
},
{
  id: 'c-swap', kind: 'act', name: 'Icon swap', tag: 'feel-swap', from: ['crossfade'],
  desc: ['A touch of blur makes two icons read as one that changes.', 'เบลอเล็กน้อยให้สองไอคอนดูเป็นตัวเดียวที่เปลี่ยนร่าง'],
  html: `<button class="feel-btn feel-btn--quiet" aria-label="Copy">
  <feel-swap>${icon('copy')}${icon('check')}</feel-swap>
</button>`,
  run: ({ $ }) => {
    const swap = $('feel-swap');
    $('button').onclick = () => {
      swap.on = true;
      setTimeout(() => { swap.on = false; }, 1300);
    };
  },
  api: [['on', 'Shows the second icon', 'แสดงไอคอนตัวที่สอง']],
},
{
  id: 'c-progress', kind: 'tell', name: 'Progress', tag: '.feel-progress', from: ['doherty', 'goal'],
  desc: ['The native progress element. It glides between values, and sweeps when you leave the value out.', 'ใช้ progress ของเบราว์เซอร์ เลื่อนไปค่าใหม่อย่างนุ่มนวล ถ้าไม่ใส่ value จะวิ่งวนระหว่างรอ'],
  html: `<div class="feel-surface">
  <label>Uploading photos<progress class="feel-progress" max="24" value="20"></progress></label>
  <small><span>20</span> of 24 photos</small>
</div>
<button class="feel-btn feel-btn--quiet">Upload again</button>`,
  run: ({ $ }) => {
    const bar = $('progress');
    $('button').onclick = () => {
      bar.removeAttribute('value');
      $('small span').textContent = 0;
      $('button').disabled = true;
      let sent = 0;
      const send = () => {
        bar.value = sent;
        $('small span').textContent = sent;
        if (sent === 24) $('button').disabled = false;
        else { sent += 4; setTimeout(send, 300); }
      };
      setTimeout(send, 1400);
    };
  },
  api: [['value, max', 'Set these on progress (built in)', 'ตั้งที่ progress (ของเบราว์เซอร์)'], ['no value', 'Sweeps until you know how much is left', 'วิ่งวนจนกว่าจะรู้ว่าเหลือเท่าไร']],
},
{
  id: 'c-skeleton', kind: 'tell', name: 'Skeleton', tag: '.feel-skeleton', from: ['doherty'],
  desc: ['Shows the shape of what is coming while it loads.', 'โครงสีจางแสดงทันทีระหว่างรอข้อมูล'],
  html: `<div class="feel-surface">
  <span class="feel-skeleton" style="width:55%;height:18px"></span>
  <span class="feel-skeleton" style="width:100%"></span>
  <span class="feel-skeleton" style="width:75%"></span>
</div>`,
  api: [['feel-skeleton', 'Also set aria-busy="true" on the box while loading', 'ใส่ aria-busy="true" ที่กล่องแม่ระหว่างโหลดด้วย']],
},
{
  id: 'c-tilt', kind: 'move', name: 'Tilt card', tag: 'feel-tilt', from: ['solid'],
  desc: ['Follows the pointer, with light and shadow from the same place.', 'เอียงตามเมาส์ แสงและเงาไปทางเดียวกัน'],
  html: `<feel-tilt max="14">
  <div class="member">Member card</div>
</feel-tilt>`,
  api: [['max', 'Most degrees, 12 by default', 'องศาสูงสุด ปกติ 12'], ['tilt(x, y)', 'Tilt from code, -0.5 to 0.5', 'สั่งเอียงเอง ค่า -0.5 ถึง 0.5']],
},
{
  id: 'c-drag', kind: 'move', name: 'Rubber band drag', tag: 'rubberDrag()', from: ['rubber'], uses: ['rubberDrag'],
  desc: ['Resists past the edge and springs back. Arrow keys work too.', 'เลยขอบแล้วฝืดขึ้นและดีดกลับ ใช้ปุ่มลูกศรแทนได้'],
  html: `<div class="rail">
  <div class="knob" role="group" aria-label="Draggable tile, use left and right arrows">Drag</div>
</div>`,
  run: ({ $, rubberDrag, opt }) => {
    const rail = $('.rail'), knob = $('.knob');
    rubberDrag(knob, {
      min: 0,
      max: () => rail.clientWidth - knob.offsetWidth,
      stretch: opt.stretch,
    });
  },
  api: [['axis', '"x" or "y"', '"x" หรือ "y"'], ['min, max', 'Numbers or functions', 'ตัวเลขหรือฟังก์ชัน'], ['stretch', 'How far it can be pulled past the edge, 120 by default', 'ยืดเลยขอบได้ไกลสุดเท่าไร ปกติ 120'], ['onEnd(value)', 'Where it was let go', 'ตำแหน่งเมื่อปล่อย']],
},
{
  id: 'c-stagger', kind: 'move', name: 'Stagger list', tag: 'stagger()', from: ['stagger'], uses: ['stagger'],
  desc: ['Items arrive one after another. Call it on any parent.', 'รายการเข้ามาทีละชิ้น ใช้กับ element แม่ตัวไหนก็ได้'],
  html: `<ul class="todo"><li>Morning walk</li><li>Call Mali</li><li>Water the plants</li></ul>
<button class="feel-btn feel-btn--quiet">Play again</button>`,
  run: ({ $, stagger, opt }) => {
    $('button').onclick = () => stagger($('ul'), { gap: opt.gap, duration: opt.duration, distance: opt.distance });
  },
  api: [['gap', 'Delay between items, 50 ms by default', 'ระยะห่างต่อชิ้น ปกติ 50 มิลลิวินาที'], ['duration, distance', 'Length and travel', 'ความยาวและระยะเลื่อน']],
},
{
  id: 'c-motion', kind: 'move', name: 'Motion helpers', tag: 'pulse() shake() burst() reveal() pop() flyTo()', from: ['pulse', 'secondary', 'mask', 'arcs'], uses: ['pulse', 'shake', 'burst', 'reveal', 'pop', 'flyTo'],
  desc: ['Small functions for any element. All of them calm down when the system asks.', 'ฟังก์ชันสั้น ๆ ที่เรียกกับ element ไหนก็ได้ ลดการเคลื่อนไหวให้เองเมื่อเครื่องตั้งไว้'],
  html: `<div class="target">Target</div>
<div class="tries">
  <button class="feel-btn feel-btn--quiet">pulse</button>
  <button class="feel-btn feel-btn--quiet">shake</button>
  <button class="feel-btn feel-btn--quiet">burst</button>
  <button class="feel-btn feel-btn--quiet">reveal</button>
  <button class="feel-btn feel-btn--quiet">pop</button>
  <button class="feel-btn feel-btn--quiet">flyTo</button>
</div>`,
  run: ({ $, pulse, shake, burst, reveal, pop, flyTo, opt }) => {
    const play = { pulse, shake, burst, reveal, pop };
    $('.tries').onclick = e => {
      const button = e.target.closest('button');
      if (!button) return;
      const name = button.textContent;
      if (name === 'flyTo') flyTo(button, $('.target'));
      else play[name]($('.target'), { size: opt.size, count: opt.count });
    };
  },
  api: [['pulse, shake, burst, reveal, pop', 'Take an element and options', 'รับ element และตัวเลือก'], ['draw(svg)', 'Draws a line icon stroke by stroke', 'วาดไอคอนเส้นทีละเส้น'], ['flip(els, change)', 'Glides elements to where change() puts them', 'เลื่อน element จากที่เดิมไปที่ใหม่ที่ change() ย้ายไป'], ['flyTo(el, target)', 'Sends a copy along an arc, returns a promise', 'ส่งสำเนาลอยโค้งไปหาเป้า คืน promise']],
},
];

// ของใหม่แทรกสลับกับของเดิม ให้หน้าแรกเห็นหลายแบบ
export const COMPONENTS = [...BASE.flatMap((c, i) => i < MORE.length ? [c, MORE[i]] : [c]).toSpliced(5, 0, LENS), ...PAGE];

/** ชิ้นส่วนของโค้ดหลังใส่ค่าที่ปรับ: css, html และบรรทัดของ script ที่ตัดเปลือกฟังก์ชันออก */
const partsOf = (c, state) => {
  const controls = controlsOf(c.id), opt = optionsOf(controls, state), rules = cssOf(controls, state);
  const lines = c.run ? translate(c.run.toString()).replace(/\bopt\.(\w+)/g, (_, k) => typeof opt[k] === 'string' ? `'${opt[k].replace(/[\\']/g, '\\$&')}'` : opt[k]).split('\n').slice(1, -1) : [];
  const indent = Math.min(...lines.filter(l => l.trim()).map(l => l.search(/\S/)));
  return { rules, html: applyHtml(translate(c.html), controls, state), lines: lines.map(l => l.slice(indent)) };
};

/** โค้ดที่ก๊อปไปใช้ได้ของชิ้นเดียว */
export const sourceOf = (c, state = {}) => {
  const { rules, html, lines } = partsOf(c, state);
  const code = styleCode(rules) + html.replace(/<svg.*?<\/svg>/g, '<svg>…</svg>').replaceAll('site/img/', '');
  if (!c.run) return code;
  const uses = c.uses ? `import { ${c.uses.join(', ')} } from 'feel-ui';\n` : "import 'feel-ui';\n";
  return `${code}\n\n<script type="module">\n${uses}const $ = s => document.querySelector(s);\n\n${lines.join('\n')}\n</script>`;
};

/** ทั้งหน้าเว็บจากหลายชิ้นต่อกัน เปิดเป็นไฟล์เดียวได้เลย home คือที่อยู่ของเว็บนี้ ใช้โหลด library และรูป */
export const pageOf = (list, { title, lang, look, theme, home, tuned = {}, map = { imports: {} } }) => {
  const glass = look === 'glass', all = list.map(c => ({ c, name: c.id.slice(2), ...partsOf(c, tuned[c.id] ?? {}) }));
  const uses = [...new Set([...list.flatMap(c => c.uses ?? []), ...(glass ? ['liquidGlass'] : [])])].sort();
  const css = all.flatMap(p => [...p.rules].map(([on, o]) => `  #${p.name} ${on} { ${Object.entries(o).map(([k, v]) => `${k}: ${v}`).join('; ')} }`));
  const script = all.filter(p => p.lines.length).map(p => `{\n  const $ = inside('${p.name}');\n${p.lines.map(l => l && `  ${l}`).join('\n')}\n}`);
  return `<!DOCTYPE html>
<html lang="${lang}"${look === 'clear' ? '' : ` data-look="${look}"`} data-theme="${theme}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="stylesheet" href="${home}src/feel.css">
<link rel="stylesheet" href="${home}src/themes.css">
<script type="importmap">${JSON.stringify({ imports: { ...map.imports, 'feel-ui': map.main ?? `${home}src/index.js` } })}</script>
<style>
  :root { color-scheme: ${theme}; background: var(--feel-page) }
  body { margin: 0; color: var(--feel-text); font: 16px/1.6 var(--feel-font, system-ui, "Noto Sans Thai", sans-serif) }
${glass ? `  body::before { content: ""; position: fixed; z-index: -1; inset: 0; background: url(${home}site/img/glass-${theme}.jpg) 50% / cover }\n` : ''}  main { display: grid; gap: clamp(56px, 9vw, 104px); max-width: 1040px; margin: auto; padding: 16px 16px 48px }
  main > div { min-width: 0 }
  main > div > * + * { margin-top: 16px }
  #navbar { position: sticky; top: 12px; z-index: 10 }
${css.length ? `${css.join('\n')}\n` : ''}</style>
</head>
<body>
<main>
${all.map(p => `<div id="${p.name}">\n${p.html.replaceAll('site/img/', `${home}site/img/`)}\n</div>`).join('\n\n')}
</main>

<script type="module">
import ${uses.length ? `{ ${uses.join(', ')} } from ` : ''}'feel-ui';
${script.length ? `const inside = id => s => document.querySelector(\`#\${id} \${s}\`);\n\n${script.join('\n\n')}\n` : ''}${glass ? '\nliquidGlass();\n' : ''}</script>
</body>
</html>`;
};
