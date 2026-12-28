// เนื้อหาของแต่ละหลักการ เพิ่มข้อใหม่ได้โดยเติมที่นี่ แล้วเขียนเดโมชื่อ id เดียวกันใน demos.js
const L = 'https://lawsofux.com/', D = 'https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation',
  K = 'https://github.com/emilkowalski/skills/blob/main/skills/review-animations/STANDARDS.md';
export const GROUPS = [
  ['motion', ['Animation', 'หลักแอนิเมชัน']],
  ['micro', ['Micro-interactions', 'ลูกเล่นของชิ้นส่วน']],
  ['law', ['Laws of UX', 'กฎ UX']],
  ['layout', ['Layout and attention', 'การจัดวางและสายตา']],
  ['usable', ['Clear and forgiving', 'ชัดเจนและให้อภัย']],
  ['mobile', ['Made for touch', 'สำหรับหน้าจอสัมผัส']],
  ['web', ['Made for the browser', 'สำหรับเว็บบราวเซอร์']],
  ['guide', ['Reference', 'ตารางอ้างอิง']],
];
// ฝั่งที่ใช้: กลุ่ม mobile เป็นของ native app และกลุ่ม web เป็นของเว็บ ข้อใน ONLY เป็นของฝั่งเดียว ที่เหลือใช้ได้ทั้งสองฝั่ง
const ONLY = { rubber: 'app', frequency: 'web', mobile: 'app', web: 'web' };
/** 'app' | 'web' | 'both' */
export const platformOf = ([id, group]) => ONLY[id] ?? ONLY[group] ?? 'both';

// [id, กลุ่ม, ชื่อ, [คำอธิบายอังกฤษ, ไทย], [ใช้เมื่อไรอังกฤษ, ไทย], โค้ด, แหล่งอ้างอิง]
export const PRINCIPLES = [
['squash','motion','Squash & stretch',
  ["Things stretch as they speed up and flatten on impact, which gives them weight and softness.", "วัตถุยืดตอนพุ่งและแบนตอนกระแทก ทำให้รู้สึกว่ามีน้ำหนักและความนุ่ม"],
  ["Buttons that give when pressed, bouncing icons. A little is enough.", "ปุ่มที่กดแล้วยุบ ไอคอนเด้ง ใช้แค่นิดเดียวก็พอ"],
  `.button:active {
  transform: scale(1.03, 0.95);
}`,D],
['anticipation','motion','Anticipation',
  ["A small wind-up before the move tells the eye what is about to happen.", "ง้างถอยหลังเล็กน้อยก่อนพุ่ง ตาจึงรู้ล่วงหน้าว่ากำลังจะเกิดอะไร"],
  ["Sending a message, throwing a card away.", "การส่งข้อความ การปัดการ์ดทิ้ง"],
  `@keyframes send {
  0%   { transform: translateX(0) }
  30%  { transform: translateX(-18px) }
  100% { transform: translateX(200px) }
}`,D],
['staging','motion','Staging',
  ["Dim everything that doesn’t matter, so there is one place left to look.", "หรี่ทุกอย่างที่ไม่สำคัญลง ให้เหลือจุดเดียวที่ต้องมอง"],
  ["Confirmations, checkout, first-run tips.", "กล่องยืนยัน หน้าต่างชำระเงิน การสอนใช้ครั้งแรก"],
  `dialog::backdrop {
  background: rgb(0 0 0 / .5);
  backdrop-filter: blur(2px);
}`,D],
['pose','motion','Pose to pose',
  ["Fix the key poses first, then fill in between. In an interface, the states are the poses.", "กำหนดท่าหลักให้ชัดก่อน แล้วค่อยเติมช่วงระหว่างท่า สถานะของ UI ก็คือท่าหลัก"],
  ["Buttons with several states: ready, sending, sent.", "ปุ่มที่มีหลายสถานะ เช่น พร้อมส่ง กำลังส่ง ส่งแล้ว"],
  `.btn { transition: width .3s ease-in-out }
.btn[data-state=idle]    { width: 160px }
.btn[data-state=loading] { width: 48px }
.btn[data-state=done]    { width: 130px }`,D],
['follow','motion','Follow through',
  ["The main part has stopped but what hangs from it keeps swinging. Not everything stops at once.", "ตัวหลักหยุดแล้ว แต่ส่วนที่ห้อยอยู่ยังแกว่งต่อ ทุกอย่างไม่ได้หยุดพร้อมกัน"],
  ["Price tags, cards sliding in, illustrations.", "ป้ายราคา การ์ดที่เลื่อนเข้ามา ภาพประกอบ"],
  `.card { animation: slide .45s ease-out }
.tag  {
  transform-origin: top center;
  animation: swing .9s .3s ease-out;
}`,D],
['slow','motion','Slow in & slow out',
  ["Real things don’t start or stop instantly. Each dot marks an equal slice of time, so close dots mean slow.", "ของจริงไม่ได้เริ่มและหยุดทันที จุดบนเส้นคือตำแหน่งในเวลาที่ห่างเท่ากัน จุดชิดแปลว่าช้า"],
  ["Things moving from one spot to another. For things that just appear, use ease-out.", "ของที่เคลื่อนจากจุดหนึ่งไปอีกจุดบนจอ ส่วนของที่เพิ่งโผล่เข้ามาใช้ ease-out"],
  `.box {
  transition: transform .6s
    cubic-bezier(.77, 0, .175, 1);
}`,D],
['arcs','motion','Arcs',
  ["Living things move in curves. A perfectly straight path feels mechanical.", "สิ่งมีชีวิตเคลื่อนที่เป็นเส้นโค้ง เส้นตรงเป๊ะจะดูเป็นเครื่องจักร"],
  ["Adding to a cart, an icon flying to the menu.", "หยิบสินค้าใส่ตะกร้า ไอคอนลอยไปที่เมนู"],
  `.item {
  offset-path: path("M0 0 Q90 -140 200 -60");
  animation: fly .7s ease-in-out;
}
@keyframes fly {
  to { offset-distance: 100% }
}`,D],
['secondary','motion','Secondary action',
  ["A supporting movement that tells the same story without stealing the scene.", "การเคลื่อนไหวเสริมที่ช่วยเล่าเรื่องเดียวกับตัวหลัก โดยไม่แย่งความสนใจ"],
  ["Likes, saves, finished tasks.", "ถูกใจ บันทึก ทำภารกิจสำเร็จ"],
  `heart.animate(
  { scale: [1, 0.8, 1.25, 1] }, 400);
sparks.forEach(s => s.animate(
  { opacity: [1, 0] }, 500));`,D],
['timing','motion','Timing',
  ["Speed sets the mood. A menu that opens in 180 ms feels snappy; at 800 ms it drags.", "ความเร็วกำหนดความรู้สึก เมนูที่เปิดใน 180 มิลลิวินาทีรู้สึกฉับไว ส่วน 800 รู้สึกหน่วง"],
  ["Everywhere, above all menus and tooltips.", "ทุกที่ โดยเฉพาะเมนูและ tooltip"],
  `.menu {
  transition: opacity 180ms ease-out,
              transform 180ms ease-out;
}`,D],
['exaggerate','motion','Exaggeration',
  ["Push the reaction slightly past real, so nobody misses that something failed or worked.", "ขยายปฏิกิริยาให้เกินจริงนิดหน่อย คนจะได้ไม่พลาดว่ามีบางอย่างผิดหรือสำเร็จ"],
  ["Wrong passwords, incomplete forms. Always add a message too.", "กรอกรหัสผิด ฟอร์มไม่ครบ แต่ต้องมีข้อความบอกด้วยเสมอ"],
  `input.animate(
  { translate: ['0','-10px','10px',
                '-6px','6px','0'] },
  { duration: 380 });`,D],
['solid','motion','Solid drawing',
  ["Light, shadow and perspective have to agree before something feels solid. Move over the card.", "แสง เงา และมุมมองต้องไปทางเดียวกัน ของจึงดูมีมิติจริง ลองเลื่อนเมาส์หรือนิ้วบนการ์ด"],
  ["Feature cards, member cards, product shots.", "การ์ดเด่น บัตรสมาชิก ภาพสินค้า"],
  `card.onpointermove = e => {
  const x = e.offsetX / card.offsetWidth - .5;
  const y = e.offsetY / card.offsetHeight - .5;
  card.style.transform = \`perspective(600px)
    rotateY(\${x * 24}deg)
    rotateX(\${-y * 24}deg)\`;
};`,D],
['appeal','motion','Appeal',
  ["Same content, but spacing, order and care make one of them nicer to use.", "เนื้อหาเดียวกัน แต่ระยะห่าง ลำดับ และความใส่ใจทำให้คนอยากใช้มากกว่า"],
  ["Every screen, first impressions most of all.", "ทุกหน้าจอ โดยเฉพาะจุดที่คนเห็นครั้งแรก"],
  `.card {
  display: grid;
  gap: 12px;
  padding: 20px;
  border-radius: 16px;
}`,L+'aesthetic-usability-effect/'],
['direction','micro',"Move the way you’re going",
  ["Forward comes in from one side and back returns from the other, so people keep a map of where they are.", "ไปต่อเข้ามาจากด้านหนึ่ง ย้อนกลับเข้ามาจากอีกด้าน คนจึงจำทางในหัวได้"],
  ["Tabs, steps, months, opening a detail page.", "แท็บ ขั้นตอน เดือนในปฏิทิน การเปิดหน้ารายละเอียด"],
  `const by = Math.sign(next - current);
page.animate({
  transform: [\`translateX(\${by * 18}px)\`, 'none'],
  opacity: [0, 1],
}, { duration: 260, easing: 'ease-out' });`,'https://learn.microsoft.com/en-us/windows/apps/design/motion/directionality-and-gravity'],
['interrupt','micro',"Let it be interrupted",
  ["People change their mind halfway. A transition turns around from where it is, a keyframe animation starts over.", "คนเปลี่ยนใจกลางทางได้ transition จะกลับตัวจากจุดที่อยู่ ส่วน keyframes จะเริ่มใหม่จากศูนย์"],
  ["Switches, menus, toasts, anything pressed quickly.", "สวิตช์ เมนู toast และทุกอย่างที่ถูกกดรัว ๆ"],
  `/* retargets smoothly */
.knob { transition: transform .3s ease-out }
.on .knob { transform: translateX(20px) }`,K],
['pulse','micro','Pulse to confirm',
  ["One beat from the button says “got it”, so nobody wonders whether the tap worked.", "ปุ่มเต้นหนึ่งครั้งเพื่อบอกว่ารับคำสั่งแล้ว ไม่ต้องเดาว่ากดติดหรือยัง"],
  ["Save, copy, add to favourites.", "บันทึก คัดลอก เพิ่มลงรายการโปรด"],
  `button.animate([
  { boxShadow: '0 0 0 0 #f0442a99' },
  { boxShadow: '0 0 0 18px #f0442a00' }
], { duration: 500, easing: 'ease-out' });`,K],
['expand','micro','Expand the same element',
  ["The card itself grows into the detail view, so you know where it came from and where it goes back to.", "การ์ดใบเดิมขยายเป็นหน้ารายละเอียด คนจึงรู้ว่ามาจากไหนและปิดแล้วกลับไปที่ใด"],
  ["Galleries, product cards, playlists.", "รูปในแกลเลอรี การ์ดสินค้า รายการเพลง"],
  `thumb.style.viewTransitionName = 'photo';
document.startViewTransition(() => {
  thumb.style.viewTransitionName = '';
  detail.style.viewTransitionName = 'photo';
  detail.hidden = false;
});`,K],
['crossfade','micro','Crossfade icons with blur',
  ["A little blur while icons swap makes the eye see one shape changing, not two overlapping.", "เบลอเล็กน้อยตอนสลับไอคอน ตาจะเห็นเป็นรูปเดียวที่เปลี่ยนร่าง แทนที่จะเห็นสองรูปซ้อนกัน"],
  ["Copy, play and pause, mute.", "ปุ่มคัดลอก เล่น/หยุด เปิด/ปิดเสียง"],
  `.icon { transition: .2s ease;
  transition-property: opacity, filter, scale }
.icon.off {
  opacity: 0; scale: .8;
  filter: blur(4px);
}`,K],
['rubber','micro','Rubber band past the edge',
  ["Past the edge it still moves, but with more and more resistance. You know it’s the end, not a freeze. Drag the tile.", "ลากจนสุดขอบแล้วยังขยับได้แต่ฝืดขึ้นเรื่อย ๆ จึงรู้ว่าสุดทางแล้ว ไม่ใช่เครื่องค้าง ลองลากกล่อง"],
  ["Scrolling lists, bottom sheets, image croppers.", "รายการเลื่อน แผ่นเลื่อนขึ้นจากด้านล่าง ตัวครอบรูป"],
  `const damp = over =>
  (1 - 1 / (over * .55 / size + 1)) * size;

x = pos > max ? max + damp(pos - max) : pos;`,K],
['mask','micro','Reveal with masks',
  ["Uncover content with a moving edge while the content stays still. It looks crisp and steady.", "เปิดเผยเนื้อหาผ่านขอบที่เลื่อน ตัวเนื้อหาอยู่นิ่ง จึงดูคมและไม่กระตุก"],
  ["Headlines, hero images, before and after sliders.", "หัวเรื่อง รูปเปิดหน้า ตัวเลื่อนเทียบก่อนหลัง"],
  `.photo {
  clip-path: inset(0 100% 0 0);
  transition: clip-path .6s
    cubic-bezier(.77, 0, .175, 1);
}
.photo.show { clip-path: inset(0) }`,K],
['stagger','micro','Stagger',
  ["Let items in one by one, 30–80 ms apart, and the eye follows the order.", "ปล่อยรายการเข้ามาทีละชิ้น ห่างกัน 30–80 มิลลิวินาที ตาจะไล่ตามลำดับได้"],
  ["Freshly loaded lists, menus opened now and then.", "รายการที่เพิ่งโหลด เมนูที่เปิดนาน ๆ ครั้ง"],
  `li {
  animation: rise .3s ease-out backwards;
  animation-delay: calc(var(--i) * 50ms);
}`,K],
['origin','micro','Origin-aware popover',
  ["The menu grows out of the button you pressed, so you can see whose menu it is.", "เมนูโตออกมาจากปุ่มที่กด จึงเห็นทันทีว่าเป็นของปุ่มไหน"],
  ["Popovers, menus, tooltips. Centred dialogs should grow from the centre.", "เมนู popover และ tooltip ส่วนกล่องกลางจอให้ขยายจากกลาง"],
  `.popover {
  transform-origin: top right;
  transition: .18s ease-out;
}
.popover.closed {
  opacity: 0; transform: scale(.95);
}`,K],
['hold','micro','Hold to confirm',
  ["Hold to do something dangerous. It fills slowly and lets go fast. Press and hold the button.", "กดค้างเพื่อทำเรื่องอันตราย ตอนกดเดินช้า ปล่อยแล้วคืนเร็ว ลองกดปุ่มค้างไว้"],
  ["Permanent deletes, cancelling a plan. Offer another way for people who can’t hold.", "ลบถาวร ยกเลิกการสมัคร อย่าลืมทางเลือกสำหรับคนที่กดค้างไม่ได้"],
  `.fill { clip-path: inset(0 100% 0 0);
  transition: clip-path .2s ease-out }
button:active .fill {
  clip-path: inset(0);
  transition: clip-path 1.5s linear;
}`,K],
['reduced','micro','Reduced motion',
  ["Movement makes some people dizzy. Take out the travel and keep a fade to show the change.", "บางคนเวียนหัวกับภาพเคลื่อนไหว ให้ตัดการเลื่อนออก แต่เหลือการจางไว้บอกสถานะ"],
  ["Every site that animates.", "ทุกเว็บที่มีแอนิเมชัน"],
  `@media (prefers-reduced-motion: reduce) {
  .panel {
    transform: none;
    transition: opacity .2s;
  }
}`,'https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html'],
['fitts','law','Fitts’s law',
  ["The bigger and closer the target, the faster you hit it. Tap the target in both modes and compare.", "ยิ่งเป้าใหญ่และอยู่ใกล้ ยิ่งกดได้เร็ว ลองกดเป้า 5 ครั้งทั้งสองแบบแล้วเทียบเวลา"],
  ["Main buttons, mobile buttons, context menus.", "ปุ่มหลัก ปุ่มบนมือถือ เมนูที่เปิดตรงจุดที่กด"],
  `.primary {
  min-height: 48px;
  width: 100%;   /* full width on phones */
}`,L+'fittss-law/'],
['hit','law','Bigger hit areas',
  ["The icon can look small, but the area you can press should be big. WCAG 2.2 AA asks for at least 24×24 px, and 44 is comfortable for a finger.", "ไอคอนดูเล็กได้ แต่พื้นที่กดควรใหญ่ WCAG 2.2 ระดับ AA กำหนดอย่างน้อย 24×24 พิกเซล และ 44 จะกดด้วยนิ้วได้สบายกว่า"],
  ["Icon buttons, close buttons, menu links.", "ปุ่มไอคอน ปุ่มปิด ลิงก์ในแถบเมนู"],
  `.icon-btn { position: relative }
.icon-btn::after {
  content: "";
  position: absolute;
  inset: -12px;  /* 20px becomes 44px */
}`,'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html'],
['hick','law','Hick’s law',
  ["More and harder choices take longer. Time yourself finding green tea.", "ยิ่งตัวเลือกเยอะและซับซ้อน ยิ่งตัดสินใจช้า ลองจับเวลาหาชาเขียวดู"],
  ["Menus, pricing pages, filters. Group them or show the popular ones first.", "เมนู หน้าเลือกแพ็กเกจ ตัวกรอง ให้แบ่งหมวดหรือแสดงตัวที่นิยมก่อน"],
  `const top = items.slice(0, 4);
const rest = items.slice(4);
// show top, keep rest behind "See all"`,L+'hicks-law/'],
['miller','law','Miller’s law',
  ["Short-term memory holds about 7±2 items, and grouping helps. This is about remembering; it doesn’t cap menus at seven.", "ความจำระยะสั้นเก็บได้ราว 7±2 ชิ้น การแบ่งเป็นกลุ่มช่วยให้จำง่ายขึ้น กฎนี้พูดถึงการจำ ไม่ได้แปลว่าเมนูห้ามเกิน 7 ข้อ"],
  ["Phone numbers, card numbers, codes.", "เบอร์โทร เลขบัตร รหัสยืนยัน"],
  `phone.replace(
  /(\\d{3})(\\d{3})(\\d{4})/, '$1 $2 $3');
// 0815550142 becomes 081 555 0142`,L+'millers-law/'],
['doherty','law','Doherty threshold',
  ["Respond within 400 ms and people stay in the flow. Both versions load for the same time, but one answers right away.", "ตอบสนองภายใน 400 มิลลิวินาที คนจะไม่หลุดจากงาน ทั้งสองแบบโหลดนานเท่ากัน แต่แบบหนึ่งตอบรับทันที"],
  ["Loading data, search, sending forms.", "การโหลดข้อมูล การค้นหา การส่งฟอร์ม"],
  `list.innerHTML = skeleton;   // right away
const data = await fetch(url)
  .then(r => r.json());
list.replaceChildren(...render(data));`,L+'doherty-threshold/'],
['postel','law','Postel’s law',
  ["Accept input in any shape and tidy it yourself. Try a phone number with dashes, spaces or +66.", "รับข้อมูลเข้าแบบยืดหยุ่น แล้วจัดรูปแบบให้เอง ลองพิมพ์เบอร์แบบมีขีด เว้นวรรค หรือ +66"],
  ["Phone numbers, dates, card numbers, search.", "เบอร์โทร วันที่ เลขบัตร ช่องค้นหา"],
  `const clean = v => v
  .replace(/[^\\d+]/g, '')
  .replace(/^\\+66/, '0');`,L+'postels-law/'],
['jakob','law','Jakob’s law',
  ["People spend most of their time on other sites, so they expect yours to work the same way. Find the cart.", "คนใช้เวลาส่วนใหญ่บนเว็บอื่น จึงคาดว่าเว็บเราจะวางของไว้ที่เดียวกัน ลองกดหาตะกร้า"],
  ["Site headers, carts, sign-in forms.", "ส่วนหัวเว็บ ตะกร้า ฟอร์มเข้าสู่ระบบ"],
  `<header>
  <a href="/">Logo</a>
  <input type="search">
  <a href="/cart">Cart</a>
</header>`,L+'jakobs-law/'],
['frequency','law','Frequency of use',
  ["What opens a hundred times a day shouldn’t animate. Press play to open the command bar five times.", "สิ่งที่เปิดวันละร้อยครั้งไม่ควรมีแอนิเมชัน กดเล่นเพื่อดูการเปิดช่องคำสั่ง 5 ครั้งติดกัน"],
  ["Shortcuts, command bars, switching tabs.", "คีย์ลัด ช่องคำสั่ง การสลับแท็บ"],
  `// opened by shortcut: show at once
if (openedByKeyboard)
  palette.style.transition = 'none';`,'https://emilkowal.ski/ui/you-dont-need-animations'],
['goal','law','Goal-gradient effect',
  ["The closer the finish looks, the harder people push. Click through both and compare.", "ยิ่งเห็นว่าใกล้เส้นชัย คนยิ่งเร่งทำให้จบ กดต่อไปเรื่อย ๆ แล้วเทียบความรู้สึก"],
  ["Sign-up steps, profile setup, loyalty points.", "ขั้นตอนสมัคร การกรอกโปรไฟล์ สะสมแต้ม"],
  `<progress max="4" value="3"></progress>
<p>1 step left</p>`,L+'goal-gradient-effect/'],
['tesler','law','Tesler’s law',
  ["Complexity never disappears; someone has to carry it. Let the system do it. Try 50200, 10200 or 83000.", "ความซับซ้อนหายไปไหนไม่ได้ มีแค่ว่าใครจะแบก ให้ระบบแบกแทนผู้ใช้ ลอง 50200, 10200 หรือ 83000"],
  ["Addresses, defaults, time zones.", "ที่อยู่ ค่าเริ่มต้น การเลือกเขตเวลา"],
  `zip.oninput = () => {
  const a = areas[zip.value];
  if (a) [province.value,
          district.value] = a;
};`,L+'teslers-law/'],
['chunk','law',"Chunking",
  ["Split long things into small groups and they become easier to read, check and remember.", "แบ่งของยาวเป็นกลุ่มเล็ก ๆ แล้วจะอ่าน ตรวจ และจำได้ง่ายขึ้น"],
  ["Phone and card numbers, long forms, settings.", "เบอร์โทร เลขบัตร ฟอร์มยาว หน้าตั้งค่า"],
  `phone.replace(
  /(\\d{3})(\\d{3})(\\d{4})/,
  '$1 $2 $3');`,L+'chunking/'],
['zeigarnik','law',"Zeigarnik effect",
  ["Unfinished things stay on our mind. Show what is left and people come back to finish it.", "เรื่องที่ค้างไว้จะติดอยู่ในใจ ถ้าบอกว่าเหลืออะไร คนจะกลับมาทำให้จบ"],
  ["Profile setup, courses, order tracking. Don’t invent tasks just to nag.", "ตั้งค่าโปรไฟล์ คอร์สเรียน ติดตามพัสดุ แต่อย่าสร้างงานปลอมมาตามตื๊อ"],
  `<feel-steps max="4" value="3"
  remaining-label="{n} thing left">
</feel-steps>`,L+'zeigarnik-effect/'],
['peak','law',"Peak-end rule",
  ["People remember the strongest moment and the last one. Spend your care on the ending.", "คนจำช่วงที่เด่นที่สุดและช่วงสุดท้าย จึงควรใส่ใจตอนจบเป็นพิเศษ"],
  ["After paying, booking or finishing something long.", "หลังจ่ายเงิน จองเสร็จ หรือทำเรื่องยาว ๆ จบ"],
  `await book();
show('See you at the lake');
burst(tick);`,L+'peak-end-rule/'],
['undo','law','Undo over confirm',
  ["Do it now and allow undo. Asking “are you sure?” every time only trains people to click through.", "ให้ทำได้ทันทีแล้วย้อนกลับได้ ดีกว่าถามว่าแน่ใจไหมทุกครั้งจนคนกดผ่านโดยไม่อ่าน"],
  ["Deleting, archiving, moving files.", "ลบรายการ เก็บเข้าคลัง ย้ายไฟล์"],
  `hide(item);
const t = setTimeout(() => remove(item), 5000);
toast('Deleted', { undo() {
  clearTimeout(t); show(item);
}});`,'https://www.nngroup.com/articles/ten-usability-heuristics/'],
['proximity','layout','Law of proximity',
  ["Things close together read as one, so a label belongs right next to its own field.", "ของที่อยู่ใกล้กันถูกมองเป็นเรื่องเดียวกัน ป้ายชื่อจึงต้องชิดช่องของตัวเอง"],
  ["Forms, headings with text, captions.", "ฟอร์ม หัวข้อกับเนื้อหา รูปกับคำบรรยาย"],
  `.field { display: grid; gap: 4px }
.form  { display: grid; gap: 20px }
/* tighter inside a group than between groups */`,L+'law-of-proximity/'],
['region','layout','Law of common region',
  ["A shared background or border makes a group at a glance.", "พื้นหรือกรอบเดียวกันทำให้เห็นเป็นกลุ่มทันที"],
  ["Cards, grouped settings, order summaries.", "การ์ด การตั้งค่าเป็นหมวด สรุปคำสั่งซื้อ"],
  `.group {
  background: var(--surface);
  border-radius: 14px;
  padding: 14px;
}`,L+'law-of-common-region/'],
['restorff','layout','Von Restorff effect',
  ["The odd one out gets seen and remembered first. Highlight everything and you highlight nothing.", "สิ่งที่ต่างจากพวกจะถูกจำและถูกมองก่อน ถ้าเน้นทุกอย่างก็เท่ากับไม่ได้เน้นอะไร"],
  ["Recommended plans, main buttons, important alerts.", "แพ็กเกจแนะนำ ปุ่มหลัก การแจ้งเตือนสำคัญ"],
  `.plan { background: white }
.plan.pick {      /* only ever one */
  background: #20173a;
  color: white;
}`,L+'von-restorff-effect/'],
['serial','layout','Serial position effect',
  ["People remember the first and last items best, so put what matters at the ends.", "คนจำของชิ้นแรกและชิ้นสุดท้ายได้ดีที่สุด วางสิ่งสำคัญไว้หัวท้าย"],
  ["Mobile tab bars, feature lists.", "แถบเมนูล่างบนมือถือ ลำดับจุดเด่นสินค้า"],
  `<nav>
  <a>Home</a>   <!-- matters -->
  <a>News</a> <a>Help</a>
  <a>Account</a>      <!-- matters -->
</nav>`,L+'serial-position-effect/'],
['similarity','layout',"Law of similarity",
  ["Things that look alike are taken to work alike. Keep one look for one job.", "ของที่หน้าตาเหมือนกัน คนจะคิดว่าทำงานเหมือนกัน หน้าตาหนึ่งแบบจึงควรมีหน้าที่เดียว"],
  ["Links, buttons, tags, anything you can press.", "ลิงก์ ปุ่ม แท็ก ทุกอย่างที่กดได้"],
  `a, .link { color: var(--accent) }
/* never on text that
   can’t be pressed */`,L+'law-of-similarity/'],
['connected','layout',"Uniform connectedness",
  ["A line between things ties them together more strongly than being close does.", "เส้นที่ลากเชื่อมกันทำให้ดูเป็นเรื่องเดียวกัน มากกว่าแค่วางไว้ใกล้กัน"],
  ["Steps, order tracking, folders inside folders.", "ขั้นตอน การติดตามพัสดุ โฟลเดอร์ซ้อนกัน"],
  `li + li::after {
  content: '';
  position: absolute;
  width: 2px;
  background: var(--accent);
}`,L+'law-of-uniform-connectedness/'],
['shift','layout','Hold the space',
  ["Late images push the page down just as you go to click. Reserve their space first. Press play and watch the button.", "รูปที่โหลดช้าจะดันหน้าเลื่อนลงตอนกำลังจะกดพอดี ให้จองที่ไว้ก่อน กดเล่นแล้วดูที่ปุ่ม"],
  ["Images, ads, embeds, banners. Matters on phones too.", "รูป โฆษณา สิ่งที่ฝังมา แบนเนอร์ สำคัญบนมือถือไม่แพ้กัน"],
  `<img src="photo.jpg" width="1200" height="800">

img { width: 100%; height: auto }
/* the browser keeps a 3:2 gap */`,'https://web.dev/articles/cls'],
['status','usable',"Always say what’s happening",
  ["Every press deserves an answer: working on it, done, or it failed. Silence makes people press again.", "ทุกการกดควรมีคำตอบ ว่ากำลังทำ เสร็จแล้ว หรือไม่สำเร็จ ถ้าเงียบคนจะกดซ้ำ"],
  ["Saving, sending, loading, anything that takes time.", "การบันทึก การส่ง การโหลด ทุกอย่างที่ใช้เวลา"],
  `submit.run(async () => {
  await save();
}); // saving, saved or failed`,'https://www.nngroup.com/articles/ten-usability-heuristics/'],
['recognise','usable',"Recognise, don’t recall",
  ["Picking from what you can see is easier than remembering a name. Show recent and likely choices.", "เลือกจากสิ่งที่เห็นง่ายกว่านึกชื่อเอง จึงควรแสดงตัวเลือกล่าสุดและที่น่าจะใช้"],
  ["Search, pickers, menus, command palettes.", "ช่องค้นหา ตัวเลือก เมนู กล่องคำสั่ง"],
  `input.onfocus = () =>
  showList(recent);`,'https://www.nngroup.com/articles/recognition-and-recall/'],
['disclose','usable',"Progressive disclosure",
  ["Show what most people need and keep the rest one press away.", "แสดงสิ่งที่คนส่วนใหญ่ใช้ก่อน ที่เหลือเก็บไว้หลังการกดหนึ่งครั้ง"],
  ["Settings, filters, long text, checkout.", "หน้าตั้งค่า ตัวกรอง ข้อความยาว หน้าชำระเงิน"],
  `<details>
  <summary>More options</summary>
  …
</details>`,'https://www.nngroup.com/articles/progressive-disclosure/'],
['validate','usable',"Check at the right time",
  ["Wait until someone leaves the field before saying it is wrong, then clear the message the moment it is fixed.", "รอให้ออกจากช่องก่อนแล้วค่อยบอกว่าผิด และเอาข้อความออกทันทีที่แก้ถูก"],
  ["Email, phone, card number, any typed field.", "อีเมล เบอร์โทร เลขบัตร ทุกช่องที่ต้องพิมพ์"],
  `input.onblur = check;
input.oninput = () => {
  if (showingError) check();
};`,'https://baymard.com/blog/inline-form-validation'],
['optimistic','usable',"Optimistic updates",
  ["When it almost always works, show the result now and save behind the scenes. Put it back if it fails.", "ถ้าเกือบทุกครั้งสำเร็จ ให้แสดงผลเลยแล้วบันทึกอยู่เบื้องหลัง ถ้าพลาดค่อยคืนค่าเดิม"],
  ["Likes, saves, adding to a cart. Not payments.", "ถูกใจ บันทึก หยิบใส่ตะกร้า แต่ไม่ใช้กับการจ่ายเงิน"],
  `setLiked(true);
try { await api.like(id) }
catch { setLiked(false) }`,'https://simonhearne.com/2021/optimistic-ui-patterns'],
['empty','usable',"Useful empty states",
  ["An empty screen should say what goes here and how to start. Blank looks broken.", "หน้าว่างควรบอกว่าตรงนี้ไว้ใส่อะไรและเริ่มอย่างไร ถ้าว่างเฉย ๆ จะดูเหมือนเสีย"],
  ["First use, no results, cleared lists.", "ใช้ครั้งแรก ค้นไม่เจอ รายการที่ล้างแล้ว"],
  `<div class="feel-empty">
  <b>Nothing saved yet</b>
  <p>Tap the heart on a place.</p>
  <button class="feel-btn">Find places</button>
</div>`,'https://www.nngroup.com/articles/empty-state-interface-design/'],
['colour','usable',"Never colour alone",
  ["Some people can’t tell red from green. Add a word, an icon or a shape that says the same thing.", "บางคนแยกสีแดงกับเขียวไม่ออก ให้มีคำ ไอคอน หรือรูปทรงที่บอกเรื่องเดียวกันด้วย"],
  ["Status, errors, charts, chosen items.", "สถานะ ข้อผิดพลาด กราฟ ตัวที่ถูกเลือก"],
  `<span class="feel-status"
  data-tone="bad">Stopped</span>`,'https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html'],
['contrast','usable',"Enough contrast",
  ["Pale grey text looks calm on your screen and vanishes in the sun. Aim for 4.5 to 1 for normal text.", "ตัวหนังสือเทาอ่อนดูสบายบนจอเรา แต่หายไปกลางแดด ข้อความปกติควรได้อย่างน้อย 4.5 ต่อ 1"],
  ["All text, most of all hints and captions.", "ข้อความทุกชนิด โดยเฉพาะคำใบ้และคำอธิบายใต้ภาพ"],
  `.hint {
  color: #5a5a55; /* 6.9 : 1 on white */
}`,'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum'],
['thumb','mobile','Thumb zone',
  ["Most people steer a phone with one thumb. The bottom is easy to reach and the top corners are a stretch, so put the main action low.", "คนส่วนใหญ่ใช้นิ้วโป้งนิ้วเดียวคุมมือถือ ด้านล่างเอื้อมง่าย ส่วนมุมบนต้องยืดนิ้ว จึงควรวางปุ่มหลักไว้ล่าง"],
  ["Main buttons, tab bars, search on tall phones.", "ปุ่มหลัก แถบเมนู ช่องค้นหาบนมือถือจอยาว"],
  `.actions {
  position: sticky;
  bottom: 0;
  padding: 12px 16px;
}`,'https://www.smashingmagazine.com/2016/09/the-thumb-zone-designing-for-mobile-users/'],
['swipe','mobile','Gestures need a button too',
  ["A swipe is fast once you know it, but nobody can see it. Keep a visible button that does the same thing. Drag the row, or press the dots.", "การปัดเร็วมากเมื่อรู้ว่ามี แต่ไม่มีใครมองเห็น จึงต้องมีปุ่มที่ทำเรื่องเดียวกันให้เห็นด้วย ลองลากแถวหรือกดจุดสามจุด"],
  ["Mail lists, chats, to-dos. WCAG 2.2 also asks for a way without dragging.", "รายการอีเมล แชต งานที่ต้องทำ และ WCAG 2.2 ก็กำหนดให้มีทางเลือกที่ไม่ต้องลาก"],
  `<li>
  Lunch on Friday
  <button aria-label="Actions">⋯</button>
</li>
<!-- swipe and button open the same actions -->`,'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html'],
['bottomsheet','mobile','Sheets follow the finger',
  ["A bottom sheet should move with your finger and close when you pull it down, not only through a small cross at the top.", "แผ่นจากด้านล่างควรขยับตามนิ้วและปิดเมื่อดึงลง ไม่ใช่ปิดได้แค่กากบาทเล็ก ๆ ด้านบน"],
  ["Filters, share menus, details over a map. Keep a close button as well.", "ตัวกรอง เมนูแชร์ รายละเอียดบนแผนที่ และควรมีปุ่มปิดไว้ด้วย"],
  `rubberDrag(sheet, {
  axis: 'y', min: 0, max: sheet.offsetHeight,
  onEnd: y => y > 80 && close(),
});`,'https://www.nngroup.com/articles/bottom-sheet/'],
['refresh','mobile','Pull to refresh',
  ["Pulling a list down asks for something new. Show the pull, then the wait, then what arrived. Drag the list down.", "ดึงรายการลงคือการขอของใหม่ ให้เห็นทั้งตอนดึง ตอนรอ และสิ่งที่เข้ามา ลองลากรายการลง"],
  ["Feeds, inboxes, order status.", "ฟีด กล่องข้อความ สถานะคำสั่งซื้อ"],
  `.feed {
  overflow-y: auto;
  /* your own refresh, not the browser's */
  overscroll-behavior-y: contain;
}`,'https://developer.mozilla.org/en-US/docs/Web/CSS/overscroll-behavior'],
['safe','mobile','Safe areas',
  ["Phones have rounded corners, a camera cutout and a home bar. Let colour run to the edge, but keep content clear of them.", "มือถือมีมุมโค้ง ช่องกล้อง และแถบโฮม ปล่อยให้สีเต็มขอบจอได้ แต่ต้องกันเนื้อหาให้พ้น"],
  ["Full-screen pages, fixed headers and bottom bars.", "หน้าเต็มจอ ส่วนหัวและแถบล่างที่ตรึงไว้"],
  `<meta name="viewport" content="width=device-width,
  initial-scale=1, viewport-fit=cover">

.bar {
  padding-bottom: max(12px,
    env(safe-area-inset-bottom));
}`,'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/env'],
['keypad','mobile','The right keyboard',
  ["Asking for a number? Open the number pad. Its keys are bigger and there is nothing to switch. Type 0815 both ways.", "ถ้าขอตัวเลขก็เปิดแป้นตัวเลขให้เลย ปุ่มใหญ่กว่าและไม่ต้องสลับแป้น ลองพิมพ์ 0815 ทั้งสองแบบ"],
  ["Phone numbers, codes, prices, email, search.", "เบอร์โทร รหัส ราคา อีเมล ช่องค้นหา"],
  `<input type="tel" autocomplete="tel">
<input inputmode="numeric"
       autocomplete="one-time-code">
<input type="email" autocomplete="email">`,'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode'],
['peek','mobile','Let the next one peek',
  ["If cards end exactly at the edge, the row looks finished. Show a slice of the next card and people know to swipe.", "ถ้าการ์ดจบพอดีขอบจอ แถวนั้นจะดูเหมือนหมดแล้ว ให้โผล่ใบถัดไปมานิดหนึ่ง คนจะรู้ว่าปัดต่อได้"],
  ["Sideways rows, onboarding, photo strips.", "แถวที่เลื่อนข้าง หน้าแนะนำการใช้งาน แถบรูป"],
  `.row {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 82%;  /* not 100% */
  overflow-x: auto;
  scroll-snap-type: x mandatory;
}`,'https://www.nngroup.com/articles/illusion-of-completeness/'],
['hover','web','Hover is a bonus',
  ["Hover can add emphasis, but never hide something behind it. Touch screens and keyboards have no hover. Try to find Delete.", "hover ใช้เสริมได้ แต่อย่าซ่อนของสำคัญไว้ข้างหลัง เพราะจอสัมผัสและคีย์บอร์ดไม่มี hover ลองหาปุ่มลบดู"],
  ["Row actions, tooltips, image overlays.", "ปุ่มในแถว tooltip ข้อความบนรูป"],
  `.actions { opacity: .7 }

@media (hover: hover) {
  .row:hover .actions { opacity: 1 }
}`,'https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html'],
['focus','web','Visible focus',
  ["People who use the keyboard need to see where they are. Press play, or use Tab, and try to follow.", "คนที่ใช้คีย์บอร์ดต้องเห็นว่าตอนนี้อยู่ตรงไหน กดเล่นหรือใช้ปุ่ม Tab แล้วลองไล่ตามดู"],
  ["Every link, button and field. :focus-visible keeps it away from mouse clicks.", "ทุกลิงก์ ปุ่ม และช่องกรอก ใช้ :focus-visible จะไม่ขึ้นตอนคลิกเมาส์"],
  `:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 2px;
}
/* never: outline: none */`,'https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html'],
['cursor','web','The cursor tells you',
  ["The pointer changes before you click: a hand, a text bar, a grab, a stop sign. Move over each tile.", "เคอร์เซอร์บอกล่วงหน้าก่อนกด ว่ากดได้ พิมพ์ได้ ลากได้ หรือใช้ไม่ได้ ลองเลื่อนเมาส์ผ่านแต่ละช่อง"],
  ["Drag handles, resizable panes, disabled buttons.", "ที่จับลาก แผงที่ปรับขนาดได้ ปุ่มที่ปิดอยู่"],
  `.handle        { cursor: grab }
.handle:active { cursor: grabbing }
.divider       { cursor: col-resize }
button:disabled { cursor: not-allowed }`,'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/cursor'],
['measure','web','Comfortable line length',
  ["On a wide screen, text that runs the full width makes your eye lose the next line. Stop at about 80 characters or fewer.", "บนจอกว้าง ถ้าปล่อยข้อความเต็มความกว้าง ตาจะหลงบรรทัด ควรหยุดที่ราว 80 ตัวอักษรหรือน้อยกว่า"],
  ["Articles, docs, long descriptions.", "บทความ เอกสาร คำอธิบายยาว ๆ"],
  `article {
  max-width: 65ch;
  line-height: 1.6;
}`,'https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html'],
['responsive','web','Reflow, don’t shrink',
  ["Browser windows come in every width. Let columns fold so nothing is cut off or scrolls sideways. Drag the slider.", "หน้าต่างเบราว์เซอร์มีทุกขนาด ให้คอลัมน์พับลงเอง จะได้ไม่มีอะไรถูกตัดหรือต้องเลื่อนข้าง ลองลากแถบเลื่อน"],
  ["Grids, dashboards, anything beside a sidebar.", "ตารางการ์ด แดชบอร์ด ทุกอย่างที่อยู่ข้าง sidebar"],
  `.grid {
  display: grid;
  gap: 16px;
  grid-template-columns:
    repeat(auto-fit, minmax(min(100%, 220px), 1fr));
}`,'https://www.w3.org/WAI/WCAG22/Understanding/reflow.html'],
['url','web','The address remembers',
  ["A view worth sharing deserves its own address, and Back should undo the last step. Switch tabs, then press Back.", "มุมมองที่น่าแชร์ควรมีที่อยู่ของตัวเอง และปุ่มย้อนกลับควรพากลับไปขั้นก่อน ลองสลับแท็บแล้วกดย้อนกลับ"],
  ["Tabs, filters, search results, open items.", "แท็บ ตัวกรอง ผลค้นหา รายการที่เปิดอยู่"],
  `tab.onclick = () => {
  history.pushState({}, '', '?view=board');
  show('board');
};
addEventListener('popstate', () => show(
  new URLSearchParams(location.search).get('view')));`,'https://developer.mozilla.org/en-US/docs/Web/API/History_API'],
['shortcuts','web',"Shortcuts for regulars",
  ["Newcomers use the menu, regulars use the keyboard. Print the key next to the command so one becomes the other.", "คนใหม่ใช้เมนู คนประจำใช้คีย์บอร์ด เขียนปุ่มลัดไว้ข้างคำสั่ง แล้วคนใหม่จะค่อย ๆ กลายเป็นคนประจำ"],
  ["Tools people open every day.", "เครื่องมือที่ใช้ทุกวัน"],
  `<feel-palette hotkey="k">
</feel-palette>
<feel-search hotkey="/">…</feel-search>`,'https://www.nngroup.com/articles/ui-accelerators/'],
['duration','guide','How long should it take',
  ["Suggested length for each kind of movement. Longer than this starts to feel slow. The more often something is seen, the less it should move.", "ช่วงเวลาที่แนะนำของแต่ละชิ้นส่วน ยาวกว่านี้มักเริ่มรู้สึกหน่วง และยิ่งเจอบ่อยก็ควรขยับน้อยลง"],
  ["A starting point, not a rule.", "ใช้เป็นจุดเริ่มต้น ไม่ใช่กฎตายตัว"],
  `:root {
  --press: 140ms;
  --tooltip: 160ms;
  --menu: 200ms;
  --dialog: 300ms;
}`,K],
];
