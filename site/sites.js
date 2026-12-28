// ประเภทเว็บที่จะทำ: page คือชิ้นที่ต่อกันเป็นหนึ่งหน้าตามลำดับ, also คือชิ้นเล็กที่มักได้ใช้
export const SITES = [
  ['landing', ['Landing page', 'หน้าแนะนำสินค้า'], { page: ['navbar', 'hero', 'logos', 'features', 'quotes', 'pricing', 'accordion', 'signup', 'footer'], also: ['contact', 'button', 'tabs', 'countdown', 'carousel', 'theme', 'top'] }],
  ['shop', ['Online shop', 'ร้านค้าออนไลน์'], { page: ['navbar', 'products', 'gallery', 'product', 'cart', 'quotes', 'footer'], also: ['add', 'dual', 'chips', 'rating', 'choice', 'timeline', 'search', 'crumbs', 'swatches', 'empty', 'number'] }],
  ['portfolio', ['Portfolio', 'เว็บผลงาน'], { page: ['navbar', 'hero', 'works', 'compare', 'quotes', 'contact', 'footer'], also: ['gallery', 'expand', 'tilt', 'lens', 'tabs', 'theme', 'top'] }],
  ['dashboard', ['Dashboard', 'แดชบอร์ด'], { page: ['stats', 'chart', 'table', 'activity'], also: ['sidebar', 'palette', 'menu', 'tabs', 'segmented', 'ring', 'pages', 'status', 'combobox', 'skeleton', 'progress', 'toast', 'dialog', 'calendar'] }],
  ['blog', ['Blog', 'บล็อก'], { page: ['navbar', 'post', 'toc', 'comments', 'signup', 'footer'], also: ['search', 'tags', 'more', 'crumbs', 'pages', 'like', 'top', 'copy', 'theme'] }],
  ['booking', ['Booking', 'เว็บจอง'], { page: ['navbar', 'hero', 'gallery', 'booking', 'quotes', 'accordion', 'contact', 'footer'], also: ['calendar', 'wizard', 'stepper', 'dual', 'rating', 'submit', 'code', 'sheet'] }],
].map(([id, name, { page, also }]) => ({ id, name, page: page.map(k => `c-${k}`), also: also.map(k => `c-${k}`) }));
