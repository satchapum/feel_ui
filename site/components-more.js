// component ชุดที่สอง รูปแบบเดียวกับ components.js
import { icon } from './icons.js';

export const MORE = [
{
  id: 'c-tabs', kind: 'nav', name: 'Tabs', tag: 'feel-tabs', from: ['direction', 'recognise', 'chunk'],
  desc: ['The line slides, and the panel comes in from the side you moved to.', 'เส้นใต้เลื่อนตาม และเนื้อหาเข้ามาจากทิศที่กดไป'],
  html: `<feel-tabs aria-label="Trip">
  <button>Plan</button>
  <button>Cost</button>
  <button>People</button>
  <section>Leave at seven, lunch by the lake.</section>
  <section>About ฿1,200 for each person.</section>
  <section>Mali, Ton and Fern.</section>
</feel-tabs>`,
  api: [['button, section', 'Paired in order', 'จับคู่กันตามลำดับ'], ['index', 'The open tab', 'แท็บที่เปิดอยู่'], ['feel-change', 'Event with detail.index', 'event ที่มี detail.index']],
},
{
  id: 'c-combobox', kind: 'form', name: 'Combobox', tag: 'feel-combobox', from: ['recognise', 'postel', 'empty'],
  desc: ['Type a few letters or pick from the list. A half-typed word never gets through.', 'พิมพ์ไม่กี่ตัวหรือเลือกจากรายการ คำที่พิมพ์ค้างไว้จะไม่หลุดไปเป็นคำตอบ'],
  html: `<feel-combobox>
  <label>City<input class="feel-input" placeholder="Try “chi”"></label>
  <ul>
    <li data-value="bkk">Bangkok</li>
    <li data-value="cnx">Chiang Mai</li>
    <li data-value="cei">Chiang Rai</li>
    <li data-value="kkc">Khon Kaen</li>
    <li data-value="hkt">Phuket</li>
  </ul>
</feel-combobox>`,
  api: [['value', 'data-value of the choice', 'data-value ของตัวที่เลือก'], ['feel-change', 'Event with detail.value and detail.label', 'event ที่มี detail.value และ detail.label'], ['empty-label', 'Text when nothing matches', 'ข้อความเมื่อไม่พบ']],
},
{
  id: 'c-rating', kind: 'form', name: 'Star rating', tag: 'feel-rating', from: ['stagger', 'hit'],
  desc: ['Stars fill one after another, up to the one you chose.', 'ดาวเติมไล่กันไปจนถึงดวงที่เลือก'],
  html: `<feel-rating value="3" aria-label="Rate the trip"></feel-rating>`,
  api: [['value, max', 'Max is 5 by default', 'max ปกติคือ 5'], ['feel-change', 'Event with detail.value', 'event ที่มี detail.value']],
},
{
  id: 'c-theme', kind: 'act', name: 'Theme switch', tag: 'feel-theme', from: ['crossfade', 'staging'],
  desc: ['The new theme opens over the old one, so the whole page changes in one move. Six ways to do it.', 'ธีมใหม่ค่อย ๆ เปิดทับของเดิม ทั้งหน้าจึงเปลี่ยนในจังหวะเดียว มีให้เลือกหกแบบ'],
  html: `<div class="themes">
  <feel-theme effect="circle">Circle</feel-theme>
  <feel-theme effect="wipe">Wipe</feel-theme>
  <feel-theme effect="curtain">Curtain</feel-theme>
  <feel-theme effect="doors">Doors</feel-theme>
  <feel-theme effect="blinds">Blinds</feel-theme>
  <feel-theme effect="fade">Fade</feel-theme>
</div>`,
  api: [['effect', 'circle, wipe, curtain, doors, blinds or fade', 'circle, wipe, curtain, doors, blinds หรือ fade'], ['Text inside', 'Optional. Without it, a round icon button', 'ใส่หรือไม่ก็ได้ ถ้าไม่ใส่จะเป็นปุ่มกลมมีแค่ไอคอน'], ['remember', 'Storage name for the choice, feel-theme if left out', 'ชื่อที่ใช้จำค่า ถ้าไม่ใส่คือ feel-theme'], ['data-theme', 'Set on the html element: light or dark', 'ตั้งที่ html เป็น light หรือ dark'], ['feel-change', 'Event with detail.value', 'event ที่มี detail.value'], ['switchTheme(change, { effect, from })', 'The same motion for your own button', 'แอนิเมชันเดียวกันสำหรับปุ่มของคุณเอง']],
},
{
  id: 'c-add', kind: 'act', name: 'Add to cart', tag: 'feel-add', from: ['pose', 'optimistic', 'expand'],
  desc: ['The button becomes a stepper in the same spot, and turns back at zero.', 'ปุ่มกลายเป็นตัวเพิ่มลดในที่เดิม เหลือศูนย์แล้วกลับเป็นปุ่ม'],
  html: `<feel-add max="9">
  <button class="feel-btn">Add to cart</button>
</feel-add>`,
  api: [['value', 'How many, 0 shows the button', 'จำนวน ถ้าเป็น 0 จะเป็นปุ่ม'], ['max', 'The most allowed', 'จำนวนสูงสุด'], ['feel-change', 'Event with detail.value', 'event ที่มี detail.value']],
},
{
  id: 'c-choice', kind: 'form', name: 'Radio cards', tag: '.feel-choice', from: ['region', 'hick', 'similarity'],
  desc: ['A few options with what sets them apart. The whole card is the target. CSS only.', 'ตัวเลือกไม่กี่แบบพร้อมข้อแตกต่าง กดได้ทั้งการ์ด ใช้แค่ CSS'],
  html: `<label class="feel-choice"><input class="feel-radio" type="radio" name="ship" checked><span>Standard<small>3 to 5 days</small></span><span>฿40</span></label>
<label class="feel-choice"><input class="feel-radio" type="radio" name="ship"><span>Express<small>Tomorrow</small></span><span>฿90</span></label>`,
  api: [['feel-radio', 'The dot, also fine on its own', 'จุดเลือก ใช้เดี่ยว ๆ ก็ได้'], ['name', 'Same name means pick one (built in)', 'ชื่อเดียวกันจะเลือกได้หนึ่งตัว (ของเบราว์เซอร์)']],
},
{
  id: 'c-swipe', kind: 'move', name: 'Swipe actions', tag: 'feel-swipe', from: ['swipe', 'rubber', 'undo'],
  desc: ['Swipe left or press the dots. The row folds away when it is dismissed.', 'ปัดซ้ายหรือกดจุดสามจุด เมื่อเอาออกแถวจะพับหายไป'],
  html: `<feel-swipe>
  <div>Lunch on Friday</div>
  <button value="later">Later</button>
  <button value="delete" class="feel-danger">Delete</button>
</feel-swipe>
<feel-swipe>
  <div>Your receipt</div>
  <button value="later">Later</button>
  <button value="delete" class="feel-danger">Delete</button>
</feel-swipe>`,
  run: ({ $ }) => {
    $('feel-swipe').parentNode.addEventListener('feel-select', e => {
      const row = e.target;
      if (e.detail.value === 'delete') row.dismiss();
      else row.toggle(false);
    });
  },
  api: [['feel-select', 'Event with the pressed button’s value', 'event ที่มี value ของปุ่มที่กด'], ['toggle(open)', 'Open or close the row', 'เปิดหรือปิดแถว'], ['dismiss()', 'Folds the row and removes it', 'พับแถวแล้วเอาออก']],
},
{
  id: 'c-search', kind: 'form', name: 'Search field', tag: 'feel-search', from: ['shortcuts', 'status'],
  desc: ['The clear button shows up when there is something to clear. Esc does the same.', 'ปุ่มล้างโผล่มาเมื่อมีอะไรให้ล้าง กด Esc ก็ได้'],
  html: `<feel-search>
  <input class="feel-input" type="search" placeholder="Search trips" aria-label="Search trips">
</feel-search>`,
  api: [['hotkey="/"', 'A key that jumps to the field', 'ปุ่มที่กดแล้วมาที่ช่องนี้'], ['input', 'The normal event, also fired on clear', 'event ปกติ ส่งตอนล้างด้วย']],
},
{
  id: 'c-alert', kind: 'tell', name: 'Alert', tag: 'feel-alert', from: ['colour', 'status', 'region'],
  desc: ['An icon and words carry the message, colour only helps. Closing it folds the space.', 'ไอคอนและข้อความเป็นตัวบอก สีแค่ช่วยเสริม ปิดแล้วพื้นที่พับตาม'],
  html: `<feel-alert tone="warn" closable>Heavy rain on Saturday. Pack a jacket.</feel-alert>
<button class="feel-btn feel-btn--quiet">Show again</button>`,
  run: ({ $ }) => {
    $('.feel-btn').onclick = () => $('feel-alert').show();
  },
  api: [['tone', 'info, good, warn, bad', 'info, good, warn, bad'], ['closable', 'Adds a close button', 'มีปุ่มปิด'], ['show(), hide()', 'From code', 'สั่งจากโค้ด'], ['feel-close', 'Event once it is gone', 'event เมื่อปิดเสร็จ']],
},
{
  id: 'c-reorder', kind: 'move', name: 'Reorder list', tag: 'feel-reorder', from: ['cursor', 'swipe', 'interrupt'],
  desc: ['Drag the grip and the others make way. Or focus it and press the arrows.', 'ลากที่จับแล้วตัวอื่นหลบให้ หรือโฟกัสที่จับแล้วกดลูกศร'],
  html: `<feel-reorder>
  <ul>
    <li>Old pier</li>
    <li>Noodle shop</li>
    <li>Viewpoint</li>
  </ul>
</feel-reorder>`,
  api: [['order', 'The list now, data-value or text', 'ลำดับตอนนี้ เป็น data-value หรือข้อความ'], ['feel-change', 'Event with detail.order', 'event ที่มี detail.order']],
},
{
  id: 'c-tip', kind: 'tell', name: 'Tooltip', tag: 'feel-tip', from: ['frequency', 'hover', 'origin'],
  desc: ['The first waits a moment, the next ones are instant. Shows on keyboard focus too.', 'อันแรกรอนิดหนึ่ง อันถัดไปขึ้นทันที และขึ้นเมื่อโฟกัสด้วยคีย์บอร์ด'],
  html: `<feel-tip text="Rename"><button class="feel-round" aria-label="Rename">${icon('pen')}</button></feel-tip>
<feel-tip text="Duplicate"><button class="feel-round" aria-label="Duplicate">${icon('copy')}</button></feel-tip>
<feel-tip text="Copy link"><button class="feel-round" aria-label="Copy link">${icon('link')}</button></feel-tip>`,
  api: [['text', 'What it says', 'ข้อความที่แสดง'], ['aria-label', 'Still name icon buttons. Touch screens have no hover.', 'ยังต้องตั้งชื่อปุ่มไอคอนเอง เพราะจอสัมผัสไม่มีการชี้']],
},
{
  id: 'c-chips', kind: 'form', name: 'Filter chips', tag: '.feel-chip', from: ['colour', 'chunk'],
  desc: ['A tick pushes the word aside, so a chosen chip isn’t told by colour alone. CSS only.', 'เครื่องหมายถูกดันข้อความออกไป จึงไม่ได้บอกด้วยสีอย่างเดียว ใช้แค่ CSS'],
  html: `<div class="feel-chips" role="group" aria-label="Filters">
  <label class="feel-chip"><input type="checkbox" checked>Quiet</label>
  <label class="feel-chip"><input type="checkbox">Lakeside</label>
  <label class="feel-chip"><input type="checkbox">Near town</label>
</div>`,
  api: [['input', 'checkbox for many, radio for one', 'checkbox เลือกได้หลายตัว radio เลือกได้ตัวเดียว']],
},
{
  id: 'c-compare', kind: 'show', name: 'Before and after', tag: 'feel-compare', from: ['mask', 'recognise'],
  desc: ['Tap anywhere or drag the line. It is a real slider underneath.', 'แตะตรงไหนก็ได้หรือลากเส้น ข้างใต้คือช่องเลื่อนจริง'],
  html: `<feel-compare value="50" aria-label="Before and after">
  <img src="site/img/dusk.jpg" alt="Before" style="filter:grayscale(1)">
  <img src="site/img/dusk.jpg" alt="After">
</feel-compare>`,
  api: [['value', 'Where the line starts, 0 to 100', 'ตำแหน่งเส้น 0 ถึง 100']],
},
{
  id: 'c-password', kind: 'form', name: 'Password field', tag: 'feel-password', from: ['validate', 'goal', 'status'],
  desc: ['Says how many characters are left instead of scolding you, and lets you look.', 'บอกว่าเหลืออีกกี่ตัวแทนการดุ และกดดูรหัสได้'],
  html: `<feel-password min="8">
  <label>New password<input class="feel-input" type="password" autocomplete="new-password"></label>
</feel-password>`,
  api: [['min', 'Length to reach, leave out for sign-in', 'ความยาวที่ต้องถึง ไม่ต้องใส่ในหน้าเข้าสู่ระบบ']],
},
{
  id: 'c-timeline', kind: 'show', name: 'Order timeline', tag: '.feel-timeline', from: ['connected', 'status', 'zeigarnik'],
  desc: ['One line ties the steps together and grows to where things are now. CSS only.', 'เส้นเดียวร้อยทุกขั้นไว้ และยาวไปถึงขั้นปัจจุบัน ใช้แค่ CSS'],
  html: `<ol class="feel-timeline">
  <li data-done>Order placed<small>Mon 09:12</small></li>
  <li aria-current="step">Packed<small>Tue 14:30</small></li>
  <li>On the way<small>Expected Wed</small></li>
  <li>Delivered<small>Expected Thu</small></li>
</ol>
<button class="feel-btn feel-btn--quiet">Next update</button>`,
  run: ({ $ }) => {
    const steps = [...$('ol').children];
    let now = 1;
    $('button').onclick = () => {
      now = (now + 1) % steps.length;
      steps.forEach((li, i) => {
        li.toggleAttribute('data-done', i < now);
        if (i === now) li.setAttribute('aria-current', 'step');
        else li.removeAttribute('aria-current');
      });
    };
  },
  api: [['data-done', 'Finished steps', 'ขั้นที่ผ่านแล้ว'], ['aria-current="step"', 'Where things are now', 'ขั้นปัจจุบัน']],
},
{
  id: 'c-popover', kind: 'act', name: 'Popover', tag: 'feel-popover', from: ['origin', 'disclose'],
  desc: ['For anything richer than a menu. Grows from its button and keeps the page in view.', 'ใช้เมื่อเนื้อหามากกว่าเมนู โตออกมาจากปุ่มและยังเห็นหน้าเดิม'],
  html: `<feel-popover align="center">
  <button class="feel-btn feel-btn--quiet">${icon('share')}Share</button>
  <div data-pop>
    <label class="feel-option">Anyone with the link<input class="feel-switch" type="checkbox" role="switch"></label>
    <button class="feel-btn" data-close>Done</button>
  </div>
</feel-popover>`,
  api: [['align', 'start, center, end', 'start, center, end'], ['data-close', 'Put on buttons that close it', 'ใส่ที่ปุ่มที่ใช้ปิด'], ['show(), hide()', 'From code', 'สั่งจากโค้ด']],
},
{
  id: 'c-wizard', kind: 'form', name: 'Step form', tag: 'feel-wizard', from: ['chunk', 'connected', 'goal', 'direction'],
  desc: ['One small question at a time. Going back never loses what you typed.', 'ถามทีละเรื่องสั้น ๆ ย้อนกลับแล้วสิ่งที่กรอกไม่หาย'],
  html: `<feel-wizard done-label="Book">
  <section aria-label="Who">
    <label>Name<input class="feel-input" autocomplete="off" required></label>
  </section>
  <section aria-label="When">
    <label>Date<input class="feel-input" type="date" value="2027-02-12" required></label>
  </section>
  <section aria-label="Check">Meet at the old pier at 07:00.</section>
</feel-wizard>
<p role="status"></p>`,
  run: ({ $ }) => {
    $('feel-wizard').addEventListener('feel-finish', () => {
      $('p').textContent = 'Booked';
    });
  },
  api: [['section aria-label', 'Name of each step', 'ชื่อของแต่ละขั้น'], ['go(i)', 'Jump to a step', 'ไปยังขั้นที่ต้องการ'], ['feel-finish', 'Event after the last step', 'event เมื่อจบขั้นสุดท้าย']],
},
{
  id: 'c-dual', kind: 'form', name: 'Price range', tag: 'feel-dual', from: ['fitts', 'status'],
  desc: ['Two native sliders on one track. The ends can meet but never cross.', 'ช่องเลื่อนจริงสองอันบนรางเดียว ปลายชนกันได้แต่ไม่สลับข้าง'],
  html: `<feel-dual min="0" max="5000" step="100" values="800,3200" prefix="฿" aria-label="Price"></feel-dual>`,
  api: [['min, max, step', 'Limits', 'ขอบเขต'], ['prefix, unit', 'Text around the number', 'ข้อความหน้าและหลังตัวเลข'], ['feel-change', 'Event with detail.values', 'event ที่มี detail.values']],
},
{
  id: 'c-status', kind: 'tell', name: 'Status badge', tag: '.feel-status', from: ['colour', 'status'],
  desc: ['A dot and a word. Only something live is allowed to pulse. CSS only.', 'จุดคู่กับคำ มีแต่สิ่งที่กำลังเกิดขึ้นจริงเท่านั้นที่กะพริบ ใช้แค่ CSS'],
  html: `<span class="feel-status" data-tone="good" data-live>Live</span>
<span class="feel-status" data-tone="warn">Delayed</span>
<span class="feel-status">Offline</span>`,
  api: [['data-tone', 'good, warn, bad', 'good, warn, bad'], ['data-live', 'Pulses, use it sparingly', 'กะพริบ ใช้เท่าที่จำเป็น']],
},
{
  id: 'c-tree', kind: 'nav', name: 'Tree', tag: '.feel-tree', from: ['connected', 'disclose'],
  desc: ['Folders are native details, so they work before any script loads. CSS only.', 'โฟลเดอร์คือ details ของเบราว์เซอร์ ใช้ได้โดยไม่ต้องมี script'],
  html: `<ul class="feel-tree">
  <li><details open><summary>Trips</summary>
    <ul>
      <li><details><summary>Lake</summary><ul><li><span>map.png</span></li><li><span>plan.txt</span></li></ul></details></li>
      <li><span>packing.txt</span></li>
    </ul>
  </details></li>
  <li><details><summary>Receipts</summary><ul><li><span>hotel.pdf</span></li></ul></details></li>
</ul>`,
  api: [['details open', 'Starts unfolded (built in)', 'เริ่มต้นแบบเปิด (ของเบราว์เซอร์)']],
},
{
  id: 'c-palette', kind: 'nav', name: 'Command palette', tag: 'feel-palette', from: ['shortcuts', 'recognise', 'frequency'],
  desc: ['Type where you want to go. From the keyboard it opens at once. This site uses it too.', 'พิมพ์ว่าจะไปไหน ถ้าเปิดด้วยคีย์ลัดจะขึ้นทันที เว็บนี้ก็ใช้ตัวนี้'],
  html: `<button class="feel-btn feel-btn--quiet">Open palette</button>
<feel-palette placeholder="What do you need?">
  <button value="trip" data-group="Create">New trip</button>
  <button value="note" data-group="Create">New note</button>
  <button value="inbox" data-group="Go to">Inbox</button>
  <button value="settings" data-group="Go to">Settings</button>
</feel-palette>
<p role="status"></p>`,
  run: ({ $ }) => {
    $('.feel-btn').onclick = () => $('feel-palette').show();
    $('feel-palette').addEventListener('feel-select', e => {
      $('p').textContent = e.detail.item.label;
    });
  },
  api: [['hotkey="k"', 'Opens with Ctrl or ⌘ and that key', 'เปิดด้วย Ctrl หรือ ⌘ กับปุ่มนั้น'], ['items', 'Set from code: value, label, group, hint, words', 'กำหนดจากโค้ด: value, label, group, hint, words'], ['feel-select', 'Event with detail.value and detail.item', 'event ที่มี detail.value และ detail.item']],
},
{
  id: 'c-grow', kind: 'form', name: 'Growing text area', tag: 'feel-grow', from: ['status', 'postel'],
  desc: ['Grows as you type, and says how much room is left.', 'สูงขึ้นตามที่พิมพ์ และบอกว่าเหลือที่อีกเท่าไร'],
  html: `<feel-grow>
  <label>Note to the driver<textarea class="feel-input" maxlength="80" rows="1" placeholder="Gate code, landmarks"></textarea></label>
</feel-grow>`,
  api: [['maxlength', 'Shows the counter (built in)', 'ใส่แล้วจะมีตัวนับ (ของเบราว์เซอร์)']],
},
{
  id: 'c-empty', kind: 'tell', name: 'Empty state', tag: '.feel-empty', from: ['empty', 'stagger'],
  desc: ['Says what belongs here and gives the first step. CSS only.', 'บอกว่าตรงนี้ไว้ใส่อะไร และให้ก้าวแรกไว้เลย ใช้แค่ CSS'],
  html: `<div class="feel-empty">
  ${icon('trip')}
  <b>No trips yet</b>
  <p>Trips you plan show up here, with the map and who is coming.</p>
  <button class="feel-btn">Plan a trip</button>
</div>`,
  api: [['feel-empty', 'Children arrive one after another', 'ของข้างในเข้ามาทีละชิ้น']],
},
{
  id: 'c-swatches', kind: 'form', name: 'Colour swatches', tag: '.feel-swatch', from: ['colour', 'hit'],
  desc: ['The name of the colour is always written out. CSS only, one line of script for the name.', 'มีชื่อสีเขียนบอกเสมอ ใช้ CSS และ script บรรทัดเดียวสำหรับชื่อ'],
  html: `<div class="feel-swatches" role="radiogroup" aria-label="Colour">
  <label class="feel-swatch" style="--feel-swatch:#2f6f62"><input type="radio" name="colour" aria-label="Pine" checked></label>
  <label class="feel-swatch" style="--feel-swatch:#c9785a"><input type="radio" name="colour" aria-label="Clay"></label>
  <label class="feel-swatch" style="--feel-swatch:#5b6ea8"><input type="radio" name="colour" aria-label="Dusk"></label>
  <label class="feel-swatch" style="--feel-swatch:#d9d4c7"><input type="radio" name="colour" aria-label="Sand"></label>
</div>
<p>Pine</p>`,
  run: ({ $ }) => {
    $('.feel-swatches').onchange = e => { $('p').textContent = e.target.ariaLabel; };
  },
  api: [['--feel-swatch', 'The colour', 'สี'], ['aria-label', 'The name of the colour', 'ชื่อสี']],
},
{
  id: 'c-crumbs', kind: 'nav', name: 'Breadcrumbs', tag: '.feel-crumbs', from: ['url', 'recognise'],
  desc: ['Shows where you are and the way back up. CSS only.', 'บอกว่าอยู่ตรงไหนและทางกลับขึ้นไป ใช้แค่ CSS'],
  html: `<nav class="feel-crumbs" aria-label="Breadcrumb">
  <ol>
    <li><a href="#home">Home</a></li>
    <li><a href="#trips">Trips</a></li>
    <li aria-current="page">Lake</li>
  </ol>
</nav>`,
  api: [['aria-current="page"', 'The page you are on', 'หน้าที่อยู่ตอนนี้']],
},
{
  id: 'c-more', kind: 'show', name: 'Read more', tag: 'feel-more', from: ['disclose', 'measure'],
  desc: ['Shows the first lines and unfolds in place. No button if the text already fits.', 'แสดงบรรทัดแรก ๆ แล้วคลี่ออกในที่เดิม ถ้าข้อความพอดีอยู่แล้วจะไม่มีปุ่ม'],
  html: `<feel-more lines="2">
  <p>The lake is quiet before six. Mist sits on the water, the first birds start on the far side, and the north path is empty until the old pier.</p>
</feel-more>`,
  api: [['lines', 'Lines to show first, 3 by default', 'จำนวนบรรทัดแรก ปกติ 3']],
},
{
  id: 'c-select', kind: 'form', name: 'Select', tag: '.feel-select', from: ['jakob', 'keypad'],
  desc: ['The native select. New browsers style the list, phones keep their own picker.', 'select ของเบราว์เซอร์เอง ตัวใหม่ ๆ แต่งรายการได้ ที่เหลือใช้ของเครื่อง'],
  html: `<label class="feel-option">Repeat
  <select class="feel-input feel-select">
    <option>Never</option>
    <option selected>Every week</option>
    <option>Every month</option>
  </select>
</label>`,
  api: [['feel-input feel-select', 'Both classes on the select', 'ใส่ทั้งสองคลาสที่ select']],
},
{
  id: 'c-typing', kind: 'tell', name: 'Typing dots', tag: '.feel-typing', from: ['status', 'follow'],
  desc: ['Someone is writing. Take it away the moment they stop. CSS only.', 'มีคนกำลังพิมพ์ เอาออกทันทีเมื่อเขาหยุด ใช้แค่ CSS'],
  html: `<span class="feel-typing" role="img" aria-label="Fern is typing"><i></i><i></i><i></i></span>`,
  api: [['aria-label', 'Who is typing', 'ใครกำลังพิมพ์']],
},
{
  id: 'c-top', kind: 'nav', name: 'Back to top', tag: 'feel-top', from: ['thumb', 'status'],
  desc: ['Appears once you have gone far enough. The ring shows how much is left.', 'โผล่มาเมื่อเลื่อนลงไปไกลพอ วงรอบบอกว่าเหลืออีกแค่ไหน'],
  html: `<div class="reader" data-scroll tabindex="0" role="region" aria-label="Story">
  <p>The lake is quiet before six. Mist sits on the water and the first birds start on the far side.</p>
  <p>If you walk the north path you will meet nobody until the old pier, where the boats are tied up for winter.</p>
  <p>Bring something warm to drink. The bench at the end faces the sunrise, and there is room for three.</p>
  <feel-top></feel-top>
</div>`,
  api: [['data-scroll', 'Put on a scrolling box, or leave out to follow the page', 'ใส่ที่กล่องที่เลื่อนได้ ถ้าไม่มีจะตามทั้งหน้า']],
},
];
