// แต่ละ component เหมาะกับ web หรือ native app: 'web' | 'app' ที่ไม่อยู่ในนี้ใช้ได้ทั้งคู่
const ONLY = { pages: 'web', crumbs: 'web', table: 'web', upload: 'web', copy: 'web', tip: 'web', tilt: 'web', top: 'web', palette: 'web', combobox: 'web', motion: 'web', tree: 'web', navbar: 'web', hero: 'web', logos: 'web', footer: 'web', toc: 'web', lens: 'web', tabbar: 'app', swipe: 'app', drag: 'app' };
/** 'app' | 'web' | 'both' */
export const madeFor = id => ONLY[id.slice(2)] ?? 'both';

// ชื่อของชิ้นเดียวกันใน [SwiftUI, Jetpack Compose] ค่า 0 คือไม่มีให้สำเร็จรูป
const NATIVE = {
  chart: ['Chart, BarMark', 0], gallery: ['TabView, .page', 'HorizontalPager'], booking: ['DatePicker', 'DateRangePicker'], works: ['LazyVGrid', 'LazyVerticalGrid'], products: ['LazyVGrid', 'LazyVerticalGrid'],
  sidebar: ['NavigationSplitView', 'NavigationRail'], range: ['Slider', 'Slider'], ring: ['Gauge', 'CircularProgressIndicator'], button: ['Button', 'Button'], segmented: ['Picker, .segmented', 'SingleChoiceSegmentedButtonRow'],
  calendar: ['DatePicker, .graphical', 'DatePicker'], carousel: ['TabView, .page', 'HorizontalMultiBrowseCarousel'], switch: ['Toggle', 'Switch'], check: ['Toggle', 'Checkbox'], menu: ['Menu', 'DropdownMenu'], stepper: ['Stepper', 0],
  tabbar: ['TabView', 'NavigationBar'], toast: [0, 'Snackbar'], accordion: ['DisclosureGroup', 0], number: ['contentTransition(.numericText())', 'AnimatedContent'], expand: ['navigationTransition(.zoom)', 'SharedTransitionLayout'],
  like: [0, 'IconToggleButton'], field: ['TextField', 'OutlinedTextField'], tags: [0, 'InputChip'], dialog: ['alert()', 'AlertDialog'], sheet: ['sheet()', 'ModalBottomSheet'], swap: ['contentTransition(.symbolEffect(.replace))', 'Crossfade'],
  progress: ['ProgressView', 'LinearProgressIndicator'], steps: ['ProgressView', 'LinearProgressIndicator'], skeleton: ['redacted(reason: .placeholder)', 0], tabs: [0, 'PrimaryTabRow'], choice: ['Picker', 'RadioButton'], swipe: ['swipeActions()', 'SwipeToDismissBox'],
  search: ['searchable()', 'SearchBar'], reorder: ['onMove()', 0], chips: [0, 'FilterChip'], password: ['SecureField', 'SecureTextField'], popover: ['popover()', 0], dual: [0, 'RangeSlider'], grow: ['TextField, axis: .vertical', 'TextField'],
  countdown: ['Text(timerInterval:)', 0], hold: ['onLongPressGesture()', 'combinedClickable()'],
  theme: ['preferredColorScheme()', 'MaterialTheme'],
  empty: ['ContentUnavailableView', 0], swatches: ['ColorPicker', 0], select: ['Picker, .menu', 'ExposedDropdownMenuBox'],
};
export const nativeOf = id => NATIVE[id.slice(2)];
