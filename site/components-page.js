// ส่วนของหน้าเว็บ แยกตามประเภทเว็บที่จะทำ รูปแบบเดียวกับ components.js
import { icon } from './icons.js';

const good = (kind, img, tint, name, price) => `
    <li data-kind="${kind}"><div class="feel-product__pic" style="--feel-tint:${tint}"><img src="site/img/${img}.svg" alt=""></div><b>${name}</b><small>${price}</small></li>`;
const work = (kind, img, name, year) => `
    <li data-kind="${kind}" class="feel-work"><img src="site/img/${img}.jpg" alt=""><span>${name}<small>${year}</small></span></li>`;

export const PAGE = [
{
  id: 'c-navbar', kind: 'page', name: 'Site header', tag: 'feel-navbar', from: ['jakob', 'responsive', 'serial'],
  desc: ['The highlight follows the link you point at. In a narrow space the links fold into a menu button.', 'แถบสีเลื่อนตามลิงก์ที่ชี้ พอที่แคบลิงก์จะพับไปอยู่ใต้ปุ่มเมนู'],
  html: `<feel-navbar aria-label="Site menu">
  <a href="#home">Lakeside</a>
  <nav>
    <a href="#trips" aria-current="page">Trips</a>
    <a href="#stories">Stories</a>
    <a href="#prices">Prices</a>
  </nav>
  <button class="feel-btn">Book</button>
</feel-navbar>`,
  api: [['a, nav, button', 'Site name, links and one main action', 'ชื่อเว็บ ลิงก์ และปุ่มหลักหนึ่งปุ่ม'], ['aria-current="page"', 'The page you are on', 'หน้าที่อยู่ตอนนี้'], ['feel-select', 'Event with detail.href', 'event ที่มี detail.href']],
},
{
  id: 'c-hero', kind: 'page', name: 'Hero', tag: '.feel-hero', from: ['stagger', 'staging', 'restorff'], uses: ['reveal', 'stagger', 'whenSeen'],
  desc: ['One promise, one main button. The text rises line by line, then the photo opens.', 'คำสัญญาหนึ่งข้อกับปุ่มหลักหนึ่งปุ่ม ข้อความขึ้นทีละบรรทัด แล้วภาพค่อยเปิด'],
  html: `<section class="feel-section">
  <div class="feel-hero">
    <div>
      <h2>Slow mornings by the water</h2>
      <p>Small cabins on a quiet lake, two hours from the city.</p>
      <div class="feel-hero__do">
        <button class="feel-btn">Find a cabin</button>
        <button class="feel-btn feel-btn--quiet">See the lake</button>
      </div>
    </div>
    <img src="site/img/dusk.jpg" alt="Lake at dusk">
  </div>
</section>`,
  run: ({ $, reveal, stagger, whenSeen, opt }) => {
    whenSeen($('.feel-hero'), hero => {
      stagger(hero.firstElementChild, { gap: opt.gap, duration: 600 });
      reveal(hero.querySelector('img'), { from: 'bottom', duration: 900 });
    });
  },
  api: [['whenSeen(el, fn)', 'Calls fn once, when the element comes into view', 'เรียก fn ครั้งเดียวเมื่อเลื่อนมาเห็น'], ['stagger(), reveal()', 'See Motion helpers', 'ดูที่ Motion helpers']],
},
{
  id: 'c-features', kind: 'page', name: 'Feature grid', tag: '.feel-tile', from: ['chunk', 'stagger', 'responsive'], uses: ['draw', 'stagger', 'whenSeen'],
  desc: ['As many columns as fit. The icons draw themselves when you reach them.', 'เรียงกี่คอลัมน์ก็ได้ตามที่กว้างพอ ไอคอนวาดตัวเองเมื่อเลื่อนมาถึง'],
  html: `<section class="feel-section">
  <ul class="feel-grid" style="--feel-col: 160px">
    <li class="feel-tile">${icon('home')}<h3>Six cabins</h3><p>Never more than twelve guests on the lake.</p></li>
    <li class="feel-tile">${icon('trip')}<h3>Paths from the door</h3><p>Four marked walks, from one hour to a day.</p></li>
    <li class="feel-tile">${icon('clock')}<h3>Late checkout</h3><p>Stay until two. Nobody will knock.</p></li>
  </ul>
</section>`,
  run: ({ $, draw, stagger, whenSeen }) => {
    whenSeen($('.feel-grid'), grid => {
      stagger(grid, { gap: 90 });
      grid.querySelectorAll('.feel-icon').forEach((icon, i) => draw(icon, { duration: 700, delay: 200 + i * 90 }));
    });
  },
  api: [['--feel-col', 'Narrowest a column may get', 'คอลัมน์แคบสุดได้เท่าไร'], ['draw(icon)', 'Draws the lines of an svg', 'วาดเส้นของ svg']],
},
{
  id: 'c-logos', kind: 'page', name: 'Logo strip', tag: '.feel-marquee', from: ['peek', 'reduced'],
  desc: ['Drifts slowly and stops while you point at it. Stands still under reduced motion. CSS only.', 'ไหลช้า ๆ และหยุดเมื่อชี้ ถ้าตั้งลดการเคลื่อนไหวไว้จะอยู่นิ่ง ใช้แค่ CSS'],
  html: `<div class="feel-marquee">
  <ul aria-label="Seen in"><li>Northlight</li><li>Paperboat</li><li>Fieldnote</li><li>Harbour</li></ul>
  <ul aria-hidden="true"><li>Northlight</li><li>Paperboat</li><li>Fieldnote</li><li>Harbour</li></ul>
</div>`,
  api: [['ul, ul', 'The same list twice, so the loop has no gap', 'รายการเดียวกันสองชุด วนแล้วจะไม่เห็นรอยต่อ'], ['--feel-gap', 'Space between names', 'ระยะระหว่างชื่อ']],
},
{
  id: 'c-pricing', kind: 'page', name: 'Pricing', tag: 'feel-segmented + feel-number', from: ['hick', 'restorff', 'recognise'],
  desc: ['Switch the period and only the digits that change roll. One plan stands out.', 'สลับช่วงเวลา แล้วกลิ้งเฉพาะหลักที่เปลี่ยน มีแพ็กเกจเดียวที่เด่น'],
  html: `<section class="feel-section feel-pricing">
  <feel-segmented value="month" aria-label="Paid">
    <button value="month">Monthly</button>
    <button value="year">Yearly</button>
  </feel-segmented>
  <div class="feel-grid">
    <div class="feel-tile"><h3>Solo</h3><feel-number value="190" currency="THB" decimals="0"></feel-number><small>each month</small>
      <ul><li>${icon('check')}One site</li><li>${icon('check')}Email help</li></ul><button class="feel-btn feel-btn--quiet">Choose Solo</button></div>
    <div class="feel-tile" data-best><h3>Studio</h3><feel-number value="490" currency="THB" decimals="0"></feel-number><small>each month</small>
      <ul><li>${icon('check')}Ten sites</li><li>${icon('check')}Same-day help</li></ul><button class="feel-btn">Choose Studio</button></div>
  </div>
</section>`,
  run: ({ $, opt }) => {
    const prices = [...$('.feel-grid').querySelectorAll('feel-number')], monthly = prices.map(p => p.value);
    $('feel-segmented').addEventListener('feel-change', e => {
      const less = e.detail.value === 'year' ? 1 - opt.off / 100 : 1;
      prices.forEach((p, i) => { p.value = Math.round(monthly[i] * less); });
    });
  },
  api: [['data-best', 'Marks the plan you suggest', 'แพ็กเกจที่แนะนำ'], ['feel-number', 'See Rolling number', 'ดูที่ Rolling number']],
},
{
  id: 'c-quotes', kind: 'page', name: 'Customer quotes', tag: 'feel-quotes', from: ['direction', 'miller', 'shift'],
  desc: ['One voice at a time. The box keeps the height of the longest quote, so nothing below jumps.', 'อ่านทีละคน กล่องสูงเท่าคำพูดที่ยาวที่สุด ของข้างล่างจึงไม่กระโดด'],
  html: `<feel-quotes>
  <figure><blockquote>We came for two nights and stayed for five.</blockquote><figcaption>Mali<small>Teacher</small></figcaption></figure>
  <figure><blockquote>The first weekend in years when nobody looked at a phone.</blockquote><figcaption>Ton<small>Father of three</small></figcaption></figure>
  <figure><blockquote>Coffee on the pier at six. That is the whole review.</blockquote><figcaption>Fern<small>Photographer</small></figcaption></figure>
</feel-quotes>`,
  api: [['figure', 'One quote with a figcaption', 'คำพูดหนึ่งคนพร้อม figcaption'], ['feel-change', 'Event with detail.index', 'event ที่มี detail.index']],
},
{
  id: 'c-signup', kind: 'page', name: 'Email signup', tag: '.feel-signup', from: ['tesler', 'validate', 'peak'], uses: ['burst', 'pop'],
  desc: ['One field, one button. The form turns into the answer, in the same place.', 'ช่องเดียวปุ่มเดียว ส่งแล้วฟอร์มกลายเป็นคำตอบที่ตำแหน่งเดิม'],
  html: `<section class="feel-section">
  <div class="feel-signup">
    <div><h3>A letter from the lake</h3><p>Once a month. Leave any time.</p></div>
    <form>
      <input class="feel-input" type="email" required autocomplete="email" placeholder="you@example.com" aria-label="Email">
      <button class="feel-btn">Sign up</button>
    </form>
    <p role="status" hidden>Done. The next letter is yours.</p>
  </div>
</section>`,
  run: ({ $, burst, pop }) => {
    $('form').onsubmit = e => {
      e.preventDefault();
      const done = $('[role=status]');
      $('form').hidden = true;
      done.hidden = false;
      pop(done);
      burst(done);
    };
  },
  api: [['type="email"', 'Shows the @ keyboard on phones', 'มือถือจะขึ้นแป้นที่มี @'], ['onsubmit', 'Send the address to your own server here', 'ส่งอีเมลไปเซิร์ฟเวอร์ของคุณตรงนี้']],
},
{
  id: 'c-contact', kind: 'page', name: 'Contact form', tag: 'form + feel-submit', from: ['tesler', 'status', 'proximity'],
  desc: ['Asks only for what a reply needs, and the button tells you when it is sent.', 'ถามเท่าที่ต้องใช้ตอบกลับ และปุ่มบอกเองเมื่อส่งแล้ว'],
  html: `<form class="feel-booking">
  <div class="feel-grid">
    <label>Name<input class="feel-input" autocomplete="name"></label>
    <label>Email<input class="feel-input" type="email" autocomplete="email" required></label>
  </div>
  <feel-grow><label>What would you like to make?<textarea class="feel-input" rows="2" maxlength="300" required></textarea></label></feel-grow>
  <feel-submit done-label="Sent"><button class="feel-btn">Send message</button></feel-submit>
</form>`,
  run: ({ $, opt }) => {
    const send = () => new Promise(done => setTimeout(done, opt.wait));
    $('form').onsubmit = e => {
      e.preventDefault();
      $('feel-submit').run(send).then(() => e.target.reset());
    };
  },
  api: [['run(task)', 'Waits for your request, then shows the result', 'รอคำขอของคุณ แล้วแสดงผลลัพธ์'], ['feel-grow', 'See Growing text area', 'ดูที่ Growing text area']],
},
{
  id: 'c-footer', kind: 'page', name: 'Site footer', tag: '.feel-footer', from: ['jakob', 'similarity', 'proximity'],
  desc: ['Links in named groups, two columns on a phone. CSS only.', 'ลิงก์แบ่งเป็นกลุ่มมีชื่อ บนมือถือเหลือสองคอลัมน์ ใช้แค่ CSS'],
  html: `<div class="feel-section">
  <footer class="feel-footer">
    <div><b>Lakeside</b><p>Six cabins on a quiet lake.</p></div>
    <nav aria-label="Visit"><b>Visit</b><a href="#cabins">Cabins</a><a href="#map">Map</a><a href="#prices">Prices</a></nav>
    <nav aria-label="About"><b>About</b><a href="#stories">Stories</a><a href="#contact">Contact</a><a href="#privacy">Privacy</a></nav>
  </footer>
</div>`,
  api: [['nav', 'One group of links', 'ลิงก์หนึ่งกลุ่ม']],
},
{
  id: 'c-product', kind: 'page', name: 'Product card', tag: '.feel-product', from: ['pulse', 'optimistic', 'recognise'], uses: ['pop'],
  desc: ['Pick a colour and the backdrop follows. The button turns into a counter once it is in the cart.', 'เลือกสีแล้วฉากหลังเปลี่ยนตาม หยิบใส่ตะกร้าแล้วปุ่มกลายเป็นตัวนับ'],
  html: `<div class="feel-product">
  <div class="feel-product__pic"><img src="site/img/mug.svg" alt="Stoneware mug"></div>
  <div class="feel-product__row"><b>Stoneware mug</b><span>฿390</span></div>
  <div class="feel-product__row">
    <div class="feel-swatches" role="radiogroup" aria-label="Colour">
      <label class="feel-swatch" style="--feel-swatch:#c9b79c"><input type="radio" name="mug" value="#c9b79c" aria-label="Sand" checked></label>
      <label class="feel-swatch" style="--feel-swatch:#7fa08c"><input type="radio" name="mug" value="#7fa08c" aria-label="Pine"></label>
      <label class="feel-swatch" style="--feel-swatch:#7f95bf"><input type="radio" name="mug" value="#7f95bf" aria-label="Dusk"></label>
    </div>
    <feel-add><button class="feel-btn">Add to cart</button></feel-add>
  </div>
</div>`,
  run: ({ $, pop }) => {
    $('.feel-swatches').onchange = e => {
      $('.feel-product__pic').style.setProperty('--feel-tint', e.target.value);
      pop($('.feel-product__pic img'), { from: 0.94 });
    };
  },
  api: [['--feel-tint', 'Colour behind the product', 'สีหลังสินค้า'], ['feel-add', 'See Add to cart', 'ดูที่ Add to cart']],
},
{
  id: 'c-products', kind: 'page', name: 'Product list', tag: 'feel-filter', from: ['hick', 'connected', 'status'],
  desc: ['Filter, and what stays glides into its new place so you never lose it.', 'กรองแล้วของที่ยังอยู่เลื่อนไปที่ใหม่ให้เห็น จึงไม่หลงว่าหายไปไหน'],
  html: `<feel-filter label="Type">
  <button value="all">All</button>
  <button value="light">Light</button>
  <button value="table">For the table</button>
  <ul class="feel-grid feel-goods" style="--feel-col: 130px">${good('table', 'mug', '#c9b79c', 'Stoneware mug', '฿390')}${good('light', 'lamp', '#b9a7c9', 'Reading lamp', '฿1,290')}${good('table', 'vase', '#d9b7a0', 'Bud vase', '฿450')}${good('seat', 'chair', '#a9bfc9', 'Low chair', '฿3,900')}
  </ul>
</feel-filter>`,
  api: [['button', 'One filter. “all” shows everything', 'ตัวกรองหนึ่งตัว all คือทั้งหมด'], ['data-kind', 'What an item matches, separated by spaces', 'รายการนั้นตรงกับตัวกรองไหน คั่นด้วยเว้นวรรค'], ['feel-change', 'Event with detail.value and count', 'event ที่มี detail.value และ count']],
},
{
  id: 'c-gallery', kind: 'page', name: 'Photo gallery', tag: 'feel-gallery', from: ['direction', 'recognise', 'interrupt'],
  desc: ['Small photos pick the big one. It comes in from the side you moved to.', 'กดรูปเล็กเพื่อดูรูปใหญ่ รูปใหม่เข้ามาจากทิศที่กดไป'],
  html: `<feel-gallery>
  <img src="site/img/dusk.jpg" alt="Lake at dusk">
  <img src="site/img/sand.jpg" alt="Sand by the shore">
  <img src="site/img/glass-dark.jpg" alt="Paper waves at night">
  <img src="site/img/glass-light.jpg" alt="Paper waves by day">
</feel-gallery>`,
  api: [['img', 'Photos in order, with alt text', 'รูปเรียงตามลำดับ พร้อม alt'], ['index', 'The photo on show', 'รูปที่แสดงอยู่'], ['feel-change', 'Event with detail.index', 'event ที่มี detail.index']],
},
{
  id: 'c-cart', kind: 'page', name: 'Cart', tag: 'feel-cart', from: ['goal', 'optimistic', 'status'],
  desc: ['Adds up by itself and shows how close free delivery is. Zero takes the item out.', 'รวมราคาเอง และบอกว่าใกล้ส่งฟรีแค่ไหน ลดเหลือศูนย์แล้วของจะออกจากตะกร้า'],
  html: `<feel-cart currency="THB" free="1500">
  <ul>
    <li data-price="390"><img src="site/img/mug.svg" alt=""><span>Stoneware mug</span><feel-stepper value="2" max="9" aria-label="Stoneware mug"></feel-stepper></li>
    <li data-price="450"><img src="site/img/vase.svg" alt=""><span>Bud vase</span><feel-stepper value="1" max="9" aria-label="Bud vase"></feel-stepper></li>
  </ul>
  <button class="feel-btn">Check out</button>
</feel-cart>`,
  api: [['data-price', 'Price of one', 'ราคาต่อชิ้น'], ['free', 'Total that earns free delivery', 'ยอดที่ส่งฟรี'], ['currency', 'Currency code', 'รหัสสกุลเงิน'], ['feel-change', 'Event with detail.total', 'event ที่มี detail.total']],
},
{
  id: 'c-works', kind: 'page', name: 'Project grid', tag: 'feel-filter', from: ['appeal', 'connected', 'hover'],
  desc: ['Your work first, words second. Filter by kind and the rest closes the gap.', 'ให้งานนำ คำอธิบายตาม กรองตามชนิดแล้วที่เหลือเลื่อนมาชิดกัน'],
  html: `<feel-filter label="Kind of work">
  <button value="all">All</button>
  <button value="photo">Photo</button>
  <button value="print">Print</button>
  <ul class="feel-grid" style="--feel-col: 210px">${work('photo', 'dusk', 'Lake at dusk', '2026')}${work('print', 'glass-light', 'Paper waves', '2026')}${work('photo', 'sand', 'Low tide', '2025')}${work('print', 'glass-dark', 'Night waves', '2025')}
  </ul>
</feel-filter>`,
  api: [['button', 'One filter. “all” shows everything', 'ตัวกรองหนึ่งตัว all คือทั้งหมด'], ['data-kind', 'What an item matches, separated by spaces', 'รายการนั้นตรงกับตัวกรองไหน คั่นด้วยเว้นวรรค']],
},
{
  id: 'c-stats', kind: 'page', name: 'Key numbers', tag: '.feel-tile + feel-number', from: ['chunk', 'colour', 'measure'], uses: ['draw', 'whenSeen'],
  desc: ['The number, which way it moved, and the shape of the week. Arrows say up or down, not colour alone.', 'ตัวเลข ทิศที่เปลี่ยน และรูปทรงของทั้งสัปดาห์ บอกขึ้นลงด้วยลูกศร ไม่ใช้สีอย่างเดียว'],
  html: `<section class="feel-section">
  <div class="feel-grid">
    <div class="feel-tile"><small>Sales this week</small><feel-number value="0" data-to="48250" currency="THB" decimals="0"></feel-number><span class="feel-trend">12% on last week</span>
      <svg class="feel-spark" viewBox="0 0 120 38" preserveAspectRatio="none" aria-hidden="true"><path d="M2 30L21 24L40 27L60 16L79 19L98 9L118 5"/></svg></div>
    <div class="feel-tile"><small>New orders</small><feel-number value="0" data-to="126"></feel-number><span class="feel-trend feel-trend--down">3% on last week</span>
      <svg class="feel-spark" viewBox="0 0 120 38" preserveAspectRatio="none" aria-hidden="true"><path d="M2 10L21 14L40 8L60 18L79 15L98 24L118 21"/></svg></div>
  </div>
</section>`,
  run: ({ $, draw, whenSeen }) => {
    whenSeen($('.feel-grid'), grid => {
      grid.querySelectorAll('feel-number').forEach(n => { n.value = n.dataset.to; });
      grid.querySelectorAll('.feel-spark').forEach(line => draw(line, { duration: 900 }));
    });
  },
  api: [['data-to', 'The value to roll to', 'ค่าที่จะกลิ้งไปหา'], ['feel-trend--down', 'For a number that went down', 'ใช้เมื่อตัวเลขลดลง']],
},
{
  id: 'c-chart', kind: 'page', name: 'Bar chart', tag: 'feel-chart', from: ['hover', 'staging', 'colour'],
  desc: ['Point at a bar, or use the arrow keys, and its value takes the headline. New data slides into place.', 'ชี้ที่แท่งหรือใช้ลูกศร ค่าของแท่งนั้นจะขึ้นไปอยู่ด้านบน ข้อมูลใหม่เลื่อนเข้าที่'],
  html: `<feel-segmented value="week" aria-label="Range">
  <button value="week">This week</button>
  <button value="last">Last week</button>
</feel-segmented>
<feel-chart label="Sales" currency="THB" names="Mon,Tue,Wed,Thu,Fri,Sat,Sun" values="4200,5100,4700,6900,8250,10400,8700"></feel-chart>`,
  run: ({ $ }) => {
    const chart = $('feel-chart'), week = chart.getAttribute('values');
    $('feel-segmented').addEventListener('feel-change', e => {
      chart.setAttribute('values', e.detail.value === 'week' ? week : '3900,4400,5200,5600,7100,9300,7600');
    });
  },
  api: [['values, names', 'Lists separated by commas', 'รายการคั่นด้วยจุลภาค'], ['label', 'What the bars count. The headline shows the total', 'แท่งนับอะไร ด้านบนแสดงผลรวม'], ['currency', 'Leave out for plain numbers', 'ไม่ใส่ก็ได้ถ้าเป็นตัวเลขธรรมดา']],
},
{
  id: 'c-activity', kind: 'page', name: 'Activity feed', tag: '.feel-feed', from: ['status', 'serial', 'region'], uses: ['flip', 'pop'],
  desc: ['The newest comes in at the top and the rest make room.', 'เรื่องใหม่สุดเข้ามาด้านบน ที่เหลือขยับหลบให้'],
  html: `<ul class="feel-feed" aria-live="polite">
  <li><i aria-hidden="true">M</i><p>Mali placed an order</p><small>2 minutes ago</small></li>
  <li><i aria-hidden="true">T</i><p>Ton left a review</p><small>1 hour ago</small></li>
</ul>
<button class="feel-btn feel-btn--quiet">New order</button>`,
  run: ({ $, flip, pop }) => {
    const list = $('.feel-feed'), fresh = list.firstElementChild.cloneNode(true);
    fresh.lastElementChild.textContent = 'Just now';
    $('button').onclick = () => {
      const item = fresh.cloneNode(true);
      flip(list.children, () => { list.prepend(item); if (list.children.length > 3) list.lastElementChild.remove(); });
      pop(item, { from: 0.96 });
    };
  },
  api: [['flip(items, change)', 'Slides what moved to its new place', 'เลื่อนชิ้นที่ย้ายไปยังที่ใหม่'], ['aria-live', 'Screen readers hear new items', 'โปรแกรมอ่านจออ่านเรื่องใหม่ให้']],
},
{
  id: 'c-post', kind: 'page', name: 'Article card', tag: '.feel-post', from: ['fitts', 'proximity', 'follow'],
  desc: ['The whole card is one link. The underline draws across the title. CSS only.', 'กดได้ทั้งใบ เส้นใต้ชื่อเรื่องลากไปตามตัวหนังสือ ใช้แค่ CSS'],
  html: `<div class="feel-section">
  <a class="feel-post" href="#quiet">
    <img src="site/img/sand.jpg" alt="">
    <span><small>Notes, 4 minutes</small><b><span>What a quiet beach taught me about spacing</span></b><small>Fern, 12 February</small></span>
  </a>
</div>`,
  api: [['feel-post', 'Put on a link', 'ใส่ที่ลิงก์'], ['b > span', 'The part that gets the underline', 'ส่วนที่มีเส้นใต้']],
},
{
  id: 'c-toc', kind: 'page', name: 'Table of contents', tag: 'feel-toc', from: ['status', 'recognise', 'measure'],
  desc: ['Built from the headings. The line follows the part you are reading.', 'สร้างจากหัวข้อในบทความ เส้นเลื่อนตามส่วนที่กำลังอ่าน'],
  html: `<feel-toc>
  <div data-scroll tabindex="0" role="article" aria-label="Article">
    <h3>Start early</h3>
    <p>The lake is quiet before six. Mist sits on the water and the first birds start on the far side. Bring something warm to drink and take the north path.</p>
    <h3>What to pack</h3>
    <p>A jacket, dry socks and a small torch. The path is flat, but the grass is wet until nine, and there is nowhere to buy anything on the way.</p>
    <h3>The way back</h3>
    <p>Follow the shore south. The noodle shop opens at ten, and from there it is twenty minutes to the road. The bus stops by the old pier.</p>
  </div>
</feel-toc>`,
  api: [['h2, h3, h4', 'Headings inside make the list', 'รายการมาจากหัวข้อข้างใน'], ['data-scroll', 'For an article that scrolls in its own box', 'ใช้เมื่อบทความเลื่อนในกล่องของตัวเอง']],
},
{
  id: 'c-comments', kind: 'page', name: 'Comments', tag: '.feel-feed + feel-grow', from: ['optimistic', 'empty', 'undo'], uses: ['pop'],
  desc: ['Your comment appears at once, and the button waits until there is something to post.', 'ความเห็นขึ้นทันที และปุ่มจะรอจนกว่าจะพิมพ์อะไรสักอย่าง'],
  html: `<ul class="feel-feed">
  <li><i aria-hidden="true">T</i><p><b>Ton</b></p><p>We went last week. The noodle shop is worth the walk.</p>
    <div class="feel-feed__do"><feel-like><button class="feel-round">Like</button></feel-like></div></li>
</ul>
<form>
  <feel-grow><label>Add a comment<textarea class="feel-input" rows="1" maxlength="200"></textarea></label></feel-grow>
  <button class="feel-btn" disabled>Post</button>
</form>`,
  run: ({ $, pop }) => {
    const text = $('textarea'), post = $('form > button');
    text.oninput = () => { post.disabled = !text.value.trim(); };
    $('form').onsubmit = e => {
      e.preventDefault();
      const item = document.createElement('li');
      item.innerHTML = '<i aria-hidden="true">★</i><p><b>You</b></p><p></p>';
      item.lastElementChild.textContent = text.value.trim();
      $('.feel-feed').append(item);
      pop(item, { from: 0.96 });
      text.value = '';
      text.dispatchEvent(new Event('input', { bubbles: true }));
    };
  },
  api: [['feel-grow', 'See Growing text area', 'ดูที่ Growing text area'], ['feel-like', 'See Like button', 'ดูที่ Like button']],
},
{
  id: 'c-booking', kind: 'page', name: 'Booking box', tag: '.feel-booking', from: ['tesler', 'status', 'keypad'],
  desc: ['Dates and guests in one box, and the total answers every change. It never lets you leave before you arrive.', 'วันและจำนวนคนอยู่ในกล่องเดียว ยอดรวมเปลี่ยนตามทันที และเลือกวันกลับก่อนวันไปไม่ได้'],
  html: `<form class="feel-booking">
  <div class="feel-grid" style="--feel-col: 140px">
    <label>Arrive<input class="feel-input" type="date" name="from" value="2027-02-12" required></label>
    <label>Leave<input class="feel-input" type="date" name="to" value="2027-02-14" required></label>
  </div>
  <div class="feel-booking__row">Guests<feel-stepper value="2" min="1" max="4" aria-label="Guests"></feel-stepper></div>
  <div class="feel-booking__row"><b>Total<small><span data-nights>2</span> nights</small></b><feel-number value="3600" currency="THB" decimals="0"></feel-number></div>
  <button class="feel-btn">Book the cabin</button>
</form>`,
  run: ({ $, opt }) => {
    const from = $('[name=from]'), to = $('[name=to]');
    const count = () => {
      const next = new Date(from.valueAsNumber + 864e5).toISOString().slice(0, 10);
      to.min = next;
      if (to.value < next) to.value = next;
      const nights = Math.round((to.valueAsNumber - from.valueAsNumber) / 864e5);
      $('[data-nights]').textContent = nights;
      $('feel-number').value = nights * opt.price + Math.max(0, $('feel-stepper').value - 2) * 300 * nights;
    };
    from.onchange = to.onchange = () => { if (from.value && to.value) count(); };
    $('feel-stepper').addEventListener('feel-change', count);
    $('form').onsubmit = e => e.preventDefault();
    count();
  },
  api: [['type="date"', 'The device’s own date picker', 'ตัวเลือกวันที่ของเครื่องเอง'], ['feel-number', 'See Rolling number', 'ดูที่ Rolling number']],
},
];

/** เลนส์อยู่ในหมวดสัมผัส ไม่ใช่ส่วนของหน้า */
export const LENS = {
  id: 'c-lens', kind: 'move', name: 'Glass lens', tag: 'feel-lens', from: ['follow', 'squash', 'solid'],
  desc: ['Drag the drop of glass. Its edge bends the photo, and it stretches with your hand. The bending needs Chrome or Edge, others show clear glass.', 'ลากหยดแก้วดู ขอบจะหักเหภาพข้างหลัง และเนื้อแก้วยืดตามมือ การหักเหต้องใช้ Chrome หรือ Edge เบราว์เซอร์อื่นเห็นเป็นแก้วใส'],
  html: `<feel-lens size="130" bend="100">
  <img src="site/img/dusk.jpg" alt="Lake at dusk">
</feel-lens>`,
  api: [['size', 'Width in pixels', 'ความกว้างเป็นพิกเซล'], ['bend', 'How strongly the edge bends, 0 to 150', 'ขอบหักเหแรงแค่ไหน 0 ถึง 150'], ['bendEdges(el)', 'Gives any element the same edge', 'ทำขอบแบบเดียวกันให้ element อื่น']],
};
