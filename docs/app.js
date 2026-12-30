const api = 'https://vantuz-access.vantuz-timur13e.workers.dev/'
const el = id => document.getElementById(id)

/* Безопасный доступ к storage (не падает на file:// и в строгих браузерах) */
const memStore = Object.create(null)
function storeGet(k) {
  try { return localStorage.getItem(k) } catch {}
  try { return sessionStorage.getItem(k) } catch {}
  return k in memStore ? memStore[k] : null
}
function storeSet(k, v) {
  memStore[k] = String(v)
  try { localStorage.setItem(k, String(v)) } catch {}
}
function storeDel(k) {
  delete memStore[k]
  try { localStorage.removeItem(k) } catch {}
  try { sessionStorage.removeItem(k) } catch {}
}

/* ── 7 тем клиента Vantuz 5.3 ─────────────────────────────────────────── */
const THEMES = [
  { id: 'sunset',   name: 'Закат',  dot: '#ffbd89', sky: 'sunset' },
  { id: 'jade',     name: 'Нефрит', dot: '#5be3a4', sky: 'sunset' },
  { id: 'matcha',   name: 'Матча',  dot: '#3f7a4e', sky: 'day'    },
  { id: 'sakura',   name: 'Сакура', dot: '#f2a7c3', sky: 'sunset' },
  { id: 'ice',      name: 'Лёд',    dot: '#9ad8f5', sky: 'day'    },
  { id: 'amber',    name: 'Янтарь', dot: '#f0b45b', sky: 'sunset' },
  { id: 'graphite', name: 'Графит', dot: '#ededed', sky: 'night'  }
]

let currentTheme = storeGet('vtz_theme') || 'sunset'
if (!THEMES.some(t => t.id === currentTheme)) currentTheme = 'sunset'

function applyTheme(id, notify = false) {
  const t = THEMES.find(x => x.id === id) || THEMES[0]
  currentTheme = t.id
  document.documentElement.dataset.theme = t.id
  document.documentElement.dataset.sky = t.sky
  storeSet('vtz_theme', t.id)
  el('themeDot').style.background = t.dot
  el('themeName').textContent = t.name
  for (const b of document.querySelectorAll('.theme-opt')) b.classList.toggle('active', b.dataset.theme === t.id)
  for (const d of document.querySelectorAll('.gui-dot')) d.classList.toggle('active', d.dataset.theme === t.id)
  if (notify) toast('Тема · ' + t.name)
}

/* ── Уведомления (HUD-стиль, 2 с) ─────────────────────────────────────── */
function toast(text) {
  const stack = el('toastStack')
  const node = document.createElement('div')
  node.className = 'toast'
  node.textContent = text
  stack.appendChild(node)
  setTimeout(() => {
    node.style.opacity = '0'
    node.style.transition = 'opacity 180ms ease'
    setTimeout(() => node.remove(), 200)
  }, 2000)
}

/* ── Lucide-иконки (единый набор, stroke-width 1.7) ───────────────────── */
const ICONS = {
  swords: '<polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/>',
  footprints: '<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/>',
  eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  blocks: '<rect width="7" height="7" x="14" y="3" rx="1"/><path d="M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3"/>',
  sunset: '<path d="M12 10V2"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m16 6-4 4-4-4"/><path d="M16 18a4 4 0 0 0-8 0"/>',
  expand: '<path d="m15 15 6 6"/><path d="m15 9 6-6"/><path d="M21 16v5h-5"/><path d="M21 8V3h-5"/><path d="M3 16v5h5"/><path d="m3 21 6-6"/><path d="M3 8V3h5"/><path d="M9 9 3 3"/>',
  swap: '<path d="m18 8 4 4-4 4"/><path d="M2 12h20"/><path d="m6 8-4 4 4 4"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  crosshair: '<circle cx="12" cy="12" r="10"/><line x1="22" x2="18" y1="12" y2="12"/><line x1="6" x2="2" y1="12" y2="12"/><line x1="12" x2="12" y1="6" y2="2"/><line x1="12" x2="12" y1="22" y2="18"/>',
  sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
  circle: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="1"/>',
  wand: '<path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72"/><path d="m14 7 3 3"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  mouse: '<path d="m4 4 7.07 17 2.51-7.39L21 11.07z"/>'
}
const svgIco = name => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.blocks}</svg>`

/* ── Интерактивная модель ClickGUI (все 33 модуля Vantuz 5.3) ─────────── */
const CATS = [
  { id: 'combat',   name: 'Combat',   ico: 'swords'     },
  { id: 'movement', name: 'Movement', ico: 'footprints' },
  { id: 'visuals',  name: 'Visuals',  ico: 'eye'        },
  { id: 'player',   name: 'Player',   ico: 'user'       },
  { id: 'misc',     name: 'Misc',     ico: 'blocks'     }
]

const MODULES = [
  // Combat (6)
  { id: 'aura', cat: 'combat', name: 'Attack Aura', sum: 'Выбор цели', ico: 'swords', on: false, bind: 'R',
    help: 'Удар по цели с ванильным таймингом, умными критами и шагом мыши.',
    opts: [
      { type: 'select', label: 'Режим', val: 'Legit', choices: ['HVH', 'ФТ', 'Legit', 'FOV'] },
      { type: 'range', label: 'Дальность', val: 3.0, min: 1.0, max: 3.0, step: 0.1, unit: ' м' },
      { type: 'range', label: 'Скорость Yaw', val: 290, min: 15, max: 720, step: 5, unit: '°/с' },
      { type: 'toggle', label: 'Умные криты', val: true },
      { type: 'toggle', label: 'Только криты', val: false }
    ] },
  { id: 'totem', cat: 'combat', name: 'Auto Totem', sum: 'Тотем во второй руке', ico: 'shield', on: false, bind: '',
    help: 'Меняет предмет во второй руке на тотем при низком здоровье.',
    opts: [{ type: 'range', label: 'Здоровье ≤', val: 20, min: 1, max: 40, step: 1, unit: ' HP' }] },
  { id: 'trigger', cat: 'combat', name: 'Trigger Bot', sum: 'Цель в прицеле', ico: 'crosshair', on: false, bind: '',
    help: 'Автоудар по цели в прицеле с умными критами как игрок.',
    opts: [
      { type: 'toggle', label: 'Умные криты', val: true },
      { type: 'toggle', label: 'Только криты', val: false },
      { type: 'toggle', label: 'Включая мобов', val: false }
    ] },
  { id: 'wtap', cat: 'combat', name: 'WTap', sum: 'Пауза после удара', ico: 'swords', on: false, bind: '',
    help: 'Естественно отпускает W после удара для стабильного сброса спринта.',
    opts: [
      { type: 'range', label: 'Дистанция', val: 3.5, min: 1.0, max: 5.0, step: 0.1, unit: ' м' },
      { type: 'range', label: 'Отпустить W', val: 2, min: 1, max: 6, step: 1, unit: ' т' }
    ] },
  { id: 'jumpreset', cat: 'combat', name: 'Jump Reset', sum: 'Прыжок при ударе', ico: 'zap', on: true, bind: '',
    help: 'Автопрыжок при получении урона для снижения откидывания.',
    opts: [{ type: 'range', label: 'Шанс', val: 95, min: 10, max: 100, step: 5, unit: '%' }] },
  { id: 'autoswap', cat: 'combat', name: 'Auto Swap', sum: 'Быстрая смена вещей', ico: 'swap', on: true, bind: 'V',
    help: 'Легитно меняет два выбранных предмета местами по нажатию бинда (быстро через инвентарь).',
    opts: [
      { type: 'select', label: 'Режим', val: 'Вторая рука', choices: ['Вторая рука', 'Между собой'] },
      { type: 'select', label: 'Предмет 1', val: 'Тотем', choices: ['Тотем', 'Щит', 'Зол. яблоко', 'Кристалл', 'Жемчуг', 'Меч', 'Свой'] },
      { type: 'select', label: 'Предмет 2', val: 'Щит', choices: ['Тотем', 'Щит', 'Зол. яблоко', 'Кристалл', 'Жемчуг', 'Меч', 'Свой'] },
      { type: 'range', label: 'Задержка', val: 1, min: 0, max: 3, step: 1, unit: ' т' }
    ] },

  // Movement (4)
  { id: 'sprint', cat: 'movement', name: 'Auto Sprint', sum: 'Бег вперёд', ico: 'footprints', on: true, bind: '',
    help: 'Удерживает бег при движении вперёд, не мешая умным критам в прыжке.', opts: [] },
  { id: 'flight', cat: 'movement', name: 'Flight', sum: 'Полёт', ico: 'plane', on: false, bind: '',
    help: 'Полёт с выбором режима: Обычный, Леня вонтам, Рывок и Фантайм.',
    opts: [
      { type: 'select', label: 'Режим', val: 'Леня вонтам', choices: ['Обычный', 'Леня вонтам', 'Рывок', 'Фантайм'] },
      { type: 'range', label: 'Скорость', val: 0.5, min: 0.05, max: 3.0, step: 0.05, unit: ' б/т' }
    ] },
  { id: 'free', cat: 'movement', name: 'Free Camera', sum: 'Свободный обзор', ico: 'camera', on: false, bind: '',
    help: 'Свободный полёт камеры без перемещения персонажа.',
    opts: [{ type: 'range', label: 'Скорость', val: 0.6, min: 0.05, max: 3.0, step: 0.05, unit: ' б/т' }] },
  { id: 'speed', cat: 'movement', name: 'Speed', sum: 'Скорость движения', ico: 'zap', on: false, bind: '',
    help: 'Ускорение на земле с режимами Обычный, Леня вонтам, Рывок и Фантайм.',
    opts: [
      { type: 'select', label: 'Режим', val: 'Леня вонтам', choices: ['Обычный', 'Леня вонтам', 'Рывок', 'Фантайм'] },
      { type: 'range', label: 'Скорость', val: 100, min: 5, max: 1000, step: 5, unit: '%' }
    ] },

  // Visuals (17)
  { id: 'shaders', cat: 'visuals', name: 'Shaders', sum: 'Шейдеры, небо и обзор', ico: 'sunset', on: true, bind: '',
    help: 'Лёгкие атмосферные шейдеры, 3D-свечение солнца, цвет неба, FOV и ностальгия.',
    opts: [
      { type: 'select', label: 'Шейдер', val: 'Закат', choices: ['Выкл', 'Закат', 'Кино', 'Мечта', 'Кибер', 'Ретро'] },
      { type: 'range', label: 'Яркость', val: 62, min: 10, max: 100, step: 2, unit: '%' },
      { type: 'toggle', label: 'Свечение солнца', val: true },
      { type: 'toggle', label: 'Виньетка', val: true },
      { type: 'select', label: 'Цвет неба', val: 'Закат', choices: ['Обычное', 'Изумруд', 'Закат', 'Неон', 'Ночь', 'Кровь'] }
    ] },
  { id: 'aspect', cat: 'visuals', name: 'AspectRatio', sum: 'Растяг экрана по X', ico: 'expand', on: true, bind: '',
    help: 'Визуальный растяг экрана по оси X: пресеты 4:3, 5:4, 16:10 и свой масштаб.',
    opts: [
      { type: 'select', label: 'Пресет', val: 'Свой', choices: ['Свой', '4:3 (133%)', '5:4 (142%)', '16:10 (111%)', 'Ультра (165%)'] },
      { type: 'range', label: 'Растяг по X', val: 118, min: 60, max: 200, step: 1, unit: '%' }
    ] },
  { id: 'killefx', cat: 'visuals', name: 'Kill Effect', sum: 'Эффект победы', ico: 'wand', on: true, bind: '',
    help: '3D-эффект на месте убийства: фото Леня, молния или взрыв.',
    opts: [
      { type: 'select', label: 'Эффект', val: 'Леня', choices: ['Леня', 'Молния', 'Взрыв'] },
      { type: 'range', label: 'Длительность', val: 5, min: 2, max: 10, step: 1, unit: ' с' }
    ] },
  { id: 'sky', cat: 'visuals', name: 'Sky Particles', sum: 'Частицы в воздухе', ico: 'sparkles', on: true, bind: '',
    help: 'Светящиеся частицы с неба и искры при ударе.',
    opts: [
      { type: 'select', label: 'Стиль', val: 'Светлячки', choices: ['Снег', 'Звёзды', 'Светлячки', 'Искры'] },
      { type: 'range', label: 'Количество', val: 48, min: 20, max: 180, step: 4, unit: '' }
    ] },
  { id: 'jumps', cat: 'visuals', name: 'Jump Circles', sum: 'Кольца при прыжке', ico: 'circle', on: true, bind: '',
    help: 'Светящиеся 3D-кольца под ногами при прыжке.',
    opts: [{ type: 'range', label: 'Радиус', val: 1.1, min: 0.6, max: 2.6, step: 0.1, unit: ' м' }] },
  { id: 'sword', cat: 'visuals', name: 'Sword Animations', sum: 'Стиль взмаха', ico: 'swords', on: true, bind: '',
    help: '6 стилей PvP-анимаций взмаха меча.',
    opts: [
      { type: 'select', label: 'Стиль', val: 'Плавная', choices: ['Классик', 'Блокхит', 'Спин', 'Плавная', 'Удар', 'Волна'] },
      { type: 'range', label: 'Сила взмаха', val: 28, min: 5, max: 100, step: 1, unit: '°' }
    ] },
  { id: 'esp', cat: 'visuals', name: 'ESP', sum: 'Контуры игроков', ico: 'eye', on: true, bind: '', help: 'Рамки игроков за блоками.', opts: [] },
  { id: 'arrows', cat: 'visuals', name: 'Arrows', sum: 'Направление к игрокам', ico: 'crosshair', on: true, bind: '', help: 'Стрелки вокруг прицела к ближайшим игрокам.', opts: [] },
  { id: 'tags', cat: 'visuals', name: 'Tags', sum: 'Имена и здоровье', ico: 'eye', on: true, bind: '', help: 'Имена, здоровье и расстояние над игроками.', opts: [] },
  { id: 'tracers', cat: 'visuals', name: 'Tracers', sum: 'Линии до игроков', ico: 'eye', on: false, bind: '', help: 'Линии от центра экрана к игрокам.', opts: [] },
  { id: 'trails', cat: 'visuals', name: 'Trails', sum: 'След за игроком', ico: 'sparkles', on: false, bind: '', help: 'Плавный след движения игроков.', opts: [] },
  { id: 'pearl', cat: 'visuals', name: 'Pearl Prediction', sum: 'Траектория жемчуга', ico: 'circle', on: true, bind: '', help: 'Показывает точку приземления жемчуга в руке и в полёте.', opts: [] },
  { id: 'removals', cat: 'visuals', name: 'Removals', sum: 'Скрытие эффектов', ico: 'eye', on: true, bind: '', help: 'Убирает огонь, воду и мешающие оверлеи.', opts: [] },
  { id: 'invis', cat: 'visuals', name: 'See Invisibles', sum: 'Скрытые игроки', ico: 'eye', on: true, bind: '', help: 'Показывает невидимых игроков.', opts: [] },
  { id: 'shulker', cat: 'visuals', name: 'Shulker Preview', sum: 'Содержимое шалкера', ico: 'blocks', on: true, bind: '', help: 'Показывает содержимое шалкера при наведении в инвентаре.', opts: [] },
  { id: 'third', cat: 'visuals', name: 'Third Person', sum: 'Положение камеры', ico: 'camera', on: false, bind: '', help: 'Настройка дистанции камеры и свободный обзор по Alt.', opts: [] },
  { id: 'viewmodel', cat: 'visuals', name: 'View Model', sum: 'Положение рук', ico: 'blocks', on: true, bind: '', help: 'Положение рук и предметов от первого лица.', opts: [] },

  // Player (3)
  { id: 'god', cat: 'player', name: 'God', sum: 'Локальная защита', ico: 'heart', on: false, bind: '', help: 'Одиночный мир: защита от атак и ходьба по воде.', opts: [] },
  { id: 'eat', cat: 'player', name: 'Auto Eat', sum: 'Еда с панели', ico: 'heart', on: false, bind: '', help: 'Ест обычную еду с хотбара при падении сытости.', opts: [] },
  { id: 'chest', cat: 'player', name: 'Chest Stealer', sum: 'Предметы из сундука', ico: 'blocks', on: false, bind: '', help: 'Переносит вещи из открытого сундука с заданной паузой.', opts: [] },

  // Misc (3)
  { id: 'clickpearl', cat: 'misc', name: 'Click Pearl', sum: 'Бросок жемчуга', ico: 'mouse', on: true, bind: 'M5',
    help: 'Кидает жемчуг по бинду или СКМ из второй руки, хотбара или инвентаря.',
    opts: [{ type: 'range', label: 'Пауза', val: 2, min: 1, max: 8, step: 1, unit: ' т' }] },
  { id: 'hitdist', cat: 'misc', name: 'Hit Distance', sum: 'Дистанция удара', ico: 'crosshair', on: false, bind: '', help: 'Показывает дистанцию последней атаки.', opts: [] },
  { id: 'wear', cat: 'misc', name: 'Durability', sum: 'Износ предметов', ico: 'shield', on: false, bind: '', help: 'Предупреждает о низкой прочности брони и инструментов.', opts: [] }
]

let activeCat = 'visuals'
let selectedId = 'shaders'
let query = ''
let columnsMode = false
let listeningBindId = null

function activeCount() { return MODULES.filter(m => m.on).length }

function renderCats() {
  const wrap = el('guiCats')
  const pill = el('guiCatPill')
  wrap.querySelectorAll('.gui-cat').forEach(n => n.remove())
  CATS.forEach((c, idx) => {
    const cnt = MODULES.filter(m => m.cat === c.id).length
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'gui-cat' + (!query && activeCat === c.id ? ' active' : '')
    btn.innerHTML = `${svgIco(c.ico)}<span>${c.name}</span><span class="cnt">${cnt}</span>`
    btn.onclick = () => {
      activeCat = c.id
      query = ''
      el('guiSearch').value = ''
      const first = MODULES.find(m => m.cat === c.id)
      if (first) selectedId = first.id
      renderGui()
    }
    wrap.appendChild(btn)
    if (!query && activeCat === c.id) {
      pill.style.opacity = '1'
      pill.style.transform = `translateY(${idx * 42}px)`
    }
  })
  if (query) pill.style.opacity = '0'
}

function pulseSwitch(sw, on) {
  if (!sw) return
  sw.classList.toggle('on', on)
  sw.classList.remove('pop')
  void sw.offsetWidth
  sw.classList.add('pop')
}

function toggleModuleInPlace(m) {
  m.on = !m.on
  toast(m.name + (m.on ? ' включён' : ' выключен'))
  el('guiCount').textContent = `Включено ${activeCount()} из ${MODULES.length}`
  const card = el('guiGrid').querySelector(`.mod-card[data-mod="${m.id}"]`)
  if (card) {
    card.classList.toggle('on', m.on)
    pulseSwitch(card.querySelector('.sw'), m.on)
  }
  if (selectedId === m.id) {
    pulseSwitch(el('propMainSw'), m.on)
  }
}

function closeAllDropdowns(except = null) {
  for (const dd of document.querySelectorAll('.v-dd.open')) {
    if (dd !== except) {
      dd.classList.remove('open')
      dd.querySelector('.v-dd-btn')?.setAttribute('aria-expanded', 'false')
    }
  }
}

function renderGrid() {
  const grid = el('guiGrid')
  const q = query.trim().toLowerCase()
  const list = q
    ? MODULES.filter(m => (m.name + ' ' + m.sum + ' ' + m.help).toLowerCase().includes(q))
    : MODULES.filter(m => m.cat === activeCat)

  el('guiCatTitle').textContent = q ? 'Поиск' : CATS.find(c => c.id === activeCat).name
  el('guiCount').textContent = `Включено ${activeCount()} из ${MODULES.length}`

  if (!list.length) {
    grid.innerHTML = '<div class="gui-empty"><span>Модулей не найдено</span><button class="btn btn-glass btn-sm" id="clearSearch" type="button">Сбросить поиск</button></div>'
    el('clearSearch').onclick = () => { query = ''; el('guiSearch').value = ''; renderGui() }
    return
  }

  grid.innerHTML = ''
  for (const m of list) {
    const card = document.createElement('div')
    card.className = 'mod-card' + (m.id === selectedId ? ' selected' : '') + (m.on ? ' on' : '')
    card.dataset.mod = m.id
    card.tabIndex = 0
    const bindLabel = listeningBindId === m.id ? '…' : (m.bind || '—')
    card.innerHTML = `
      <div class="mod-top">
        <span class="mod-title">${m.name}</span>
        <button class="sw ${m.on ? 'on' : ''}" type="button" aria-label="Переключить ${m.name}"></button>
      </div>
      <div class="mod-desc">${m.sum}</div>
      <div class="mod-bot">
        <span class="mod-ico">${svgIco(m.ico)}</span>
        <button class="bind-btn ${listeningBindId === m.id ? 'listening' : ''}" type="button" title="Назначить клавишу">${bindLabel}</button>
      </div>`
    card.onclick = e => {
      if (e.target.closest('.sw')) {
        toggleModuleInPlace(m)
        return
      }
      if (e.target.closest('.bind-btn')) {
        listeningBindId = listeningBindId === m.id ? null : m.id
        if (listeningBindId) toast('Нажми клавишу (Esc — отмена, Delete — сброс)')
        renderGui()
        return
      }
      if (selectedId !== m.id) {
        selectedId = m.id
        for (const c of grid.querySelectorAll('.mod-card')) c.classList.toggle('selected', c.dataset.mod === m.id)
        renderProps()
      }
    }
    grid.appendChild(card)
  }
}

function renderProps() {
  const pane = el('guiProps')
  const m = MODULES.find(x => x.id === selectedId) || MODULES[0]
  const bindTxt = listeningBindId === m.id ? 'Нажми клавишу…' : (m.bind || '—')

  pane.innerHTML = `
    <div class="prop-head">
      <h3>${m.name}</h3>
      <p>${m.help}</p>
    </div>
    <div class="prop-row">
      <span>Включено</span>
      <button class="sw ${m.on ? 'on' : ''}" id="propMainSw" type="button" aria-label="Включено"></button>
    </div>
    <div class="prop-row">
      <span>Клавиша</span>
      <button class="bind-btn ${listeningBindId === m.id ? 'listening' : ''}" id="propBind" type="button">${bindTxt}</button>
    </div>`

  el('propMainSw').onclick = () => toggleModuleInPlace(m)
  el('propBind').onclick = () => {
    listeningBindId = listeningBindId === m.id ? null : m.id
    if (listeningBindId) toast('Нажми клавишу (Esc — отмена, Delete — сброс)')
    renderGui()
  }

  for (const opt of m.opts) {
    if (opt.type === 'toggle') {
      const row = document.createElement('div')
      row.className = 'prop-row'
      row.innerHTML = `<span>${opt.label}</span><button class="sw ${opt.val ? 'on' : ''}" type="button"></button>`
      const sw = row.querySelector('.sw')
      sw.onclick = () => {
        opt.val = !opt.val
        pulseSwitch(sw, opt.val)
      }
      pane.appendChild(row)
    } else if (opt.type === 'select') {
      const blk = document.createElement('div')
      blk.className = 'prop-block'
      const dd = document.createElement('div')
      dd.className = 'v-dd'
      dd.innerHTML = `
        <button class="v-dd-btn" type="button" aria-haspopup="listbox" aria-expanded="false">
          <span class="v-dd-val">${opt.val}</span>
          <svg class="v-dd-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
        </button>
        <div class="v-dd-list" role="listbox"></div>`
      const btn = dd.querySelector('.v-dd-btn')
      const valNode = dd.querySelector('.v-dd-val')
      const listNode = dd.querySelector('.v-dd-list')
      const buildOpts = () => {
        listNode.innerHTML = ''
        for (const c of opt.choices) {
          const item = document.createElement('button')
          item.type = 'button'
          item.className = 'v-dd-opt' + (c === opt.val ? ' selected' : '')
          item.innerHTML = `<span>${c}</span>` + (c === opt.val ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' : '')
          item.onclick = e => {
            e.stopPropagation()
            opt.val = c
            valNode.textContent = c
            buildOpts()
            closeAllDropdowns()
            if (m.id === 'aspect' && opt.label === 'Пресет') {
              const map = { '4:3 (133%)': 133, '5:4 (142%)': 142, '16:10 (111%)': 111, 'Ультра (165%)': 165 }
              if (map[opt.val]) { m.opts[1].val = map[opt.val]; renderProps() }
            }
          }
          listNode.appendChild(item)
        }
      }
      buildOpts()
      btn.onclick = e => {
        e.stopPropagation()
        const willOpen = !dd.classList.contains('open')
        closeAllDropdowns(dd)
        if (willOpen) {
          const rect = btn.getBoundingClientRect()
          const paneRect = pane.getBoundingClientRect()
          const spaceBelow = Math.min(window.innerHeight, paneRect.bottom) - rect.bottom
          dd.classList.toggle('open-up', spaceBelow < 185 && rect.top - paneRect.top > 180)
          dd.classList.add('open')
          btn.setAttribute('aria-expanded', 'true')
        } else {
          dd.classList.remove('open')
          btn.setAttribute('aria-expanded', 'false')
        }
      }
      const lbl = document.createElement('span')
      lbl.textContent = opt.label
      blk.appendChild(lbl)
      blk.appendChild(dd)
      pane.appendChild(blk)
    } else if (opt.type === 'range') {
      const blk = document.createElement('div')
      blk.className = 'prop-block'
      const pct = ((opt.val - opt.min) / (opt.max - opt.min)) * 100
      const fmt = v => (opt.step < 1 ? Number(v).toFixed(opt.step === 0.05 ? 2 : 1) : v) + opt.unit
      blk.innerHTML = `
        <div class="prop-slider-head"><span>${opt.label}</span><span class="prop-val">${fmt(opt.val)}</span></div>
        <input class="v-range" type="range" min="${opt.min}" max="${opt.max}" step="${opt.step}" value="${opt.val}" style="--pct:${pct}%">`
      const range = blk.querySelector('input')
      const valSpan = blk.querySelector('.prop-val')
      const update = v => {
        opt.val = Math.min(opt.max, Math.max(opt.min, Number(v)))
        range.value = opt.val
        range.style.setProperty('--pct', ((opt.val - opt.min) / (opt.max - opt.min)) * 100 + '%')
        valSpan.textContent = fmt(opt.val)
      }
      range.oninput = e => update(e.target.value)
      range.addEventListener('wheel', e => {
        e.preventDefault()
        update(opt.val + (e.deltaY < 0 ? opt.step : -opt.step))
      }, { passive: false })
      pane.appendChild(blk)
    }
  }
}

function renderGui() {
  el('clickgui').classList.toggle('mode-columns', columnsMode)
  el('guiLayoutLabel').textContent = columnsMode ? 'Вид: Колонки' : 'Вид: Студия'
  renderCats()
  renderGrid()
  renderProps()
}

/* ── Инициализация тем, поиска, горячих клавиш и параллакса ───────────── */
const themeMenu = el('themeMenu')
const guiDots = el('guiThemeDots')
for (const t of THEMES) {
  const opt = document.createElement('button')
  opt.type = 'button'
  opt.className = 'theme-opt'
  opt.dataset.theme = t.id
  opt.innerHTML = `<i style="background:${t.dot}"></i><span>${t.name}</span>`
  opt.onclick = () => { applyTheme(t.id, true); themeMenu.hidden = true; el('themeToggle').setAttribute('aria-expanded', 'false') }
  themeMenu.appendChild(opt)

  const dot = document.createElement('button')
  dot.type = 'button'
  dot.className = 'gui-dot'
  dot.dataset.theme = t.id
  dot.title = t.name
  dot.innerHTML = `<span style="background:${t.dot}"></span>`
  dot.onclick = () => applyTheme(t.id, true)
  guiDots.appendChild(dot)
}

el('themeToggle').onclick = e => {
  e.stopPropagation()
  const open = themeMenu.hidden
  themeMenu.hidden = !open
  el('themeToggle').setAttribute('aria-expanded', String(open))
}
document.addEventListener('click', e => {
  if (!themeMenu.hidden && !e.target.closest('#themePicker')) {
    themeMenu.hidden = true
    el('themeToggle').setAttribute('aria-expanded', 'false')
  }
  if (!e.target.closest('.v-dd')) closeAllDropdowns()
})

el('guiLayoutBtn').onclick = () => { columnsMode = !columnsMode; renderGui() }
el('guiSearch').oninput = e => { query = e.target.value; renderGui() }

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !listeningBindId) closeAllDropdowns()
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
    e.preventDefault()
    el('guiSearch').focus()
    return
  }
  if (!listeningBindId) return
  e.preventDefault()
  const m = MODULES.find(x => x.id === listeningBindId)
  if (e.key === 'Escape') {
    listeningBindId = null
  } else if (e.key === 'Delete' || e.key === 'Backspace') {
    if (m) { m.bind = ''; toast(m.name + ' · бинд снят') }
    listeningBindId = null
  } else if (e.key.length === 1 || e.key.startsWith('F')) {
    if (m) { m.bind = e.key.toUpperCase(); toast(m.name + ' · ' + m.bind) }
    listeningBindId = null
  }
  renderGui()
})

// Скриншоты
for (const btn of document.querySelectorAll('#shotTabs .seg-btn')) {
  btn.onclick = () => {
    for (const b of document.querySelectorAll('#shotTabs .seg-btn')) b.classList.remove('active')
    btn.classList.add('active')
    el('shotImg').src = btn.dataset.shot
    el('shotLink').href = btn.dataset.shot
    el('shotTitle').textContent = btn.dataset.title
  }
}

// Настройка «Меньше анимаций» + мягкий параллакс <= 8px
const motionBox = el('reduceMotion')
const savedMotion = storeGet('vtz_reduce_motion')
const preferReduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches
motionBox.checked = savedMotion === null ? preferReduced : savedMotion === '1'
const syncMotion = () => {
  document.body.classList.toggle('reduce-motion', motionBox.checked)
  storeSet('vtz_reduce_motion', motionBox.checked ? '1' : '0')
  if (motionBox.checked) {
    el('backdropImg').style.setProperty('--px', '0px')
    el('backdropImg').style.setProperty('--py', '0px')
  }
}
motionBox.onchange = syncMotion
syncMotion()

window.addEventListener('pointermove', e => {
  if (motionBox.checked) return
  const x = ((e.clientX / innerWidth) - 0.5) * -14
  const y = ((e.clientY / innerHeight) - 0.5) * -14
  el('backdropImg').style.setProperty('--px', Math.max(-8, Math.min(8, x)).toFixed(1) + 'px')
  el('backdropImg').style.setProperty('--py', Math.max(-8, Math.min(8, y)).toFixed(1) + 'px')
}, { passive: true })

applyTheme(currentTheme, false)
renderGui()

try {
  if (typeof window.initVantuzLogo3D === 'function') {
    window.initVantuzLogo3D(
      el('logo3d'),
      el('logo3dReset'),
      () => currentTheme,
      () => motionBox.checked
    )
  }
} catch (err) { console.error('Logo3D init failed:', err) }

/* ── Личный кабинет и Cloudflare API (100% сохранена совместимость) ───── */
const dialog = el('modal'), fields = el('fields'), form = el('form')
let token = storeGet('vtz') || '', mode, user
if (token) storeSet('vtz', token)
const statusText = s => { el('status').textContent = s }

async function request(path, data) {
  const r = await fetch(api + path, {
    method: data ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (r.status === 401) { clear(); show('login') }
  if (!r.ok) {
    let msg = 'Ошибка сервера (' + r.status + ')'
    try { msg = (await r.json()).error || msg } catch {}
    throw Error(msg)
  }
  return path.endsWith('.exe') || path === 'download' ? r.blob() : r.json()
}

function clear() {
  token = ''
  storeDel('vtz')
  user = null
  el('account').textContent = 'Войти'
}

function run(fn) {
  return async e => {
    e?.preventDefault()
    statusText('')
    try { await fn() }
    catch (err) {
      statusText(err.message === 'Failed to fetch' ? 'Сервер недоступен. Попробуй ещё раз.' : err.message)
    }
  }
}

function show(m) {
  mode = m
  statusText('')
  if (!dialog.open) dialog.showModal()
  const reg = m === 'register'
  if (m === 'cabinet') {
    el('account').textContent = user.name
    el('title').textContent = user.name
    const active = user.until * 1000 > Date.now()
    fields.innerHTML =
      (active
        ? '<p>Подписка активна до <strong>' + new Date(user.until * 1000).toLocaleString('ru-RU') + '</strong></p>' +
          '<button id="download" type="button">Скачать LenyaLauncher.exe</button>' +
          '<button type="button" id="device">Получить код запуска (резерв)</button>' +
          '<div id="secret"></div>'
        : '<p>Введи ключ, чтобы открыть скачивание на 30 дней.</p>') +
      '<label>Ключ доступа<input name="key" placeholder="VTZ-…" required autocomplete="off"></label>' +
      '<button>' + (active ? 'Продлить на 30 дней' : 'Активировать') + '</button>' +
      '<button type="button" id="exit">Выйти</button>'
    if (active) {
      el('download').onclick = run(async () => {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(await request('download'))
        a.download = 'LenyaLauncher.exe'
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 60000)
      })
      el('device').onclick = run(async () => {
        const { code } = await request('device', {})
        el('secret').innerHTML = '<p>Обычно вход в лоадере идёт по логину и паролю с привязкой ПК (HWID). Код нужен только как запасной способ.</p><code id="code"></code><button type="button" id="copy">Скопировать</button>'
        el('code').textContent = code
        el('copy').onclick = run(async () => { await navigator.clipboard.writeText(code); el('copy').textContent = 'Скопировано' })
      })
    }
    el('exit').onclick = run(async () => { await request('logout', {}); clear(); show('login') })
  } else {
    el('title').textContent = reg ? 'Регистрация' : 'Вход'
    fields.innerHTML =
      '<label>Логин<input name="name" autocomplete="username" minlength="3" maxlength="24" placeholder="Латиница, цифры и _" required></label>' +
      '<label>Пароль<input type="password" name="password" autocomplete="' + (reg ? 'new-password' : 'current-password') + '" minlength="6" maxlength="64" placeholder="' + (reg ? 'Придумай пароль (от 6 символов)' : 'Твой пароль') + '" required></label>' +
      (reg ? '<label>Повтори пароль<input type="password" name="password2" autocomplete="new-password" minlength="6" maxlength="64" placeholder="Ещё раз пароль" required></label>' : '') +
      '<button>' + (reg ? 'Создать аккаунт' : 'Войти') + '</button>' +
      '<button id="switch" type="button">' + (reg ? 'Уже есть аккаунт' : 'Зарегистрироваться') + '</button>'
    el('switch').onclick = () => show(reg ? 'login' : 'register')
  }
}

form.onsubmit = run(async () => {
  const data = Object.fromEntries(new FormData(form))
  if (mode === 'register' && data.password !== data.password2) {
    statusText('Пароли не совпадают.')
    return
  }
  const submit = fields.querySelector('button:not([type])')
  submit.disabled = true
  try {
    if (mode === 'cabinet') {
      user = await request('activate', data)
    } else {
      data.name = data.name.toLowerCase().trim()
      delete data.password2
      user = await request(mode, data)
      token = user.token
      storeSet('vtz', token)
    }
    show('cabinet')
  } finally {
    submit.disabled = false
  }
})

for (const [id, defaultMode] of [['account', 'login'], ['loginCta', 'login'], ['downloadCta', 'login'], ['activate', 'register'], ['signup', 'register']]) {
  const btn = el(id)
  if (!btn) continue
  btn.onclick = run(async () => {
    if (!token) return show(defaultMode)
    show('login')
    fields.textContent = 'Загрузка…'
    try { user = await request('me'); show('cabinet') }
    catch (e) { show('login'); throw e }
  })
}

if (token) el('account').textContent = 'Кабинет'
el('close').onclick = () => dialog.close()
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close() })
