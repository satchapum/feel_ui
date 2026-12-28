# feel ui

Small UI components built on UX and animation principles, plus a showcase site where you can try them all.
No framework, no build step, no runtime dependencies.

**[Open the site](https://satchapum.github.io/feel_ui/)**

ชุด component และเว็บรวมหลักการ UX กับแอนิเมชันที่ลองกดได้ทุกชิ้น ใช้กับ HTML ธรรมดาหรือ framework ไหนก็ได้

## Run the site / เปิดเว็บในเครื่อง

```sh
npm install
npm run dev     # http://localhost:5173
npm test        # needs a browser: npx playwright install chromium
```

The site is plain files, so any static host can serve the repository root.

After changing anything in `src/` or `site/`, run `npm run stamp`. It updates the file versions in `index.html`, so browsers never mix cached old files with new ones. A test fails if you forget.

## Use the components / ใช้ component

```sh
npm i github:satchapum/feel_ui
```

```html
<link rel="stylesheet" href="node_modules/feel-ui/src/feel.css">

<feel-hold duration="1500">
  <button class="feel-btn feel-btn--quiet">Hold to delete</button>
</feel-hold>

<script type="module">
  import { toast } from 'feel-ui'; // a bundler resolves this name
  document.querySelector('feel-hold').addEventListener('feel-confirm', () => toast('Deleted'));
</script>
```

Code and options for every component are on the site, behind each “Code” button.

Press “Adjust” on any component to change its colour, corners, speed and more. The code you copy includes your changes.

## Themes / ธีม

Seven themes, each with a light and a dark version: Clear (the default), `glass`, `moss`, `clay`, `dusk`, `bloom` and `ink`.

```html
<html data-look="moss" data-theme="dark">
<link rel="stylesheet" href="node_modules/feel-ui/src/feel.css">
<link rel="stylesheet" href="node_modules/feel-ui/src/themes.css">
```

To make your own, set the same variables as `src/themes.css`. They also work on a single component: `--feel-time: 2` makes its motion twice as slow.

### Liquid Glass / กระจกเหลว

`glass` follows the material Apple describes for its own platforms: glass for controls and navigation, edges that bend what is behind them, highlights that follow the light, a glow where you touch. It is written from scratch, with no Apple code or assets.

```html
<html data-look="glass">
<script type="module">
  import { liquidGlass } from 'feel-ui';
  liquidGlass(); // returns a function that turns it off
</script>
```

- Put a picture or colour behind it. Glass over a flat page has nothing to bend.
- The bending uses `backdrop-filter: url()`, which only Chromium browsers (Chrome, Edge) draw today. Safari and Firefox show clear frosted glass with the same moving highlights.
- It turns nearly solid under `prefers-reduced-transparency` and `prefers-contrast: more`, and holds still under `prefers-reduced-motion`.
- For one element only, use `feel-lens` or `bendEdges(el)`.

## Pages by kind of website / หน้าเว็บตามประเภท

Choose what you are building (landing page, online shop, portfolio, dashboard, blog or booking) and the site shows the parts for it. “See the whole page” joins them into one page, and “Copy page” gives you a single HTML file that runs as it is, in the theme you are viewing. It loads the library and pictures from this site, so install the package and host your own pictures before you publish. The lists live in `site/sites.js`.

## Web and native app / เว็บและแอป

The code is for the web. Each component is labelled Web, Native app or both, and its “Code” panel names the closest SwiftUI and Jetpack Compose parts. The labels live in `site/platforms.js`.

- **Theme:** override the `--feel-*` variables at the top of `src/feel.css`. Dark mode follows `color-scheme: light dark`.
- **Over photos:** put `class="feel-glass"` on the box and the surfaces inside turn to frosted glass, light or dark to match `color-scheme`.
- **Language:** built-in labels are English, or Thai under `lang="th"`.
- **Motion:** everything follows `prefers-reduced-motion`.

## Layout / โครงสร้าง

| Path | What |
| --- | --- |
| `src/` | The library: `feel.css`, `themes.css`, `motion.js` (functions), `glass.js`, `toast.js`, `elements/` (custom elements) |
| `site/` | The showcase: `components*.js` and `principles.js` hold the content, `demos*.js` the principle demos |
| `test/` | Browser tests with Playwright |

To add a component, add it to `src/`, export it from `src/index.js`, then add an entry to `site/components-page.js` (page sections) or `site/components-more.js` with the principles it uses in `from`, and its controls to `site/tune.js`.
The code shown on the site is taken from that entry, so it always matches the demo.

## Limits / ข้อจำกัด

- `feel-menu`, `feel-popover`, `feel-combobox` and `feel-tip` are positioned inside their parent, so a parent with `overflow: hidden` clips them.
- `feel-select` shows a styled list only in browsers with customizable select. Others show their own list.
- `feel-upload` only collects files. Sending them is up to you.
- Exit animations of dialogs and the accordion need a recent browser. Older ones open and close without them.

The photos in `site/img/` were computer-generated for this project.
