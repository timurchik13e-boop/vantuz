const api = 'https://vantuz-access.vantuz-timur13e.workers.dev/'
const el = id => document.getElementById(id)
const dialog = el('modal'), fields = el('fields'), form = el('form')
let token = sessionStorage.getItem('vtz') || '', mode, user
const statusText = s => el('status').textContent = s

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
  sessionStorage.removeItem('vtz')
  user = null
  el('account').textContent = 'Личный кабинет ↗'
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

function show(m, pass) {
  mode = m
  statusText('')
  if (!dialog.open) dialog.showModal()
  const reg = m === 'register'
  if (m === 'cabinet') {
    el('account').textContent = 'Кабинет ↗'
    el('title').textContent = user.name
    const active = user.until * 1000 > Date.now()
    fields.innerHTML = pass
      ? '<p>Сохрани пароль для входа. Повторно он не показывается.</p><code id="pass"></code><button type="button" id="copyPass">Скопировать пароль</button><button type="button" id="saved">Я сохранил пароль</button>'
      : (active
          ? '<p>Доступ до ' + new Date(user.until * 1000).toLocaleString('ru-RU') + '</p><button id="download" type="button">Скачать Vantuz · Лоадер EXE</button><button type="button" id="device">Получить код запуска</button><div id="secret"></div>'
          : '<p>Введи ключ, чтобы открыть скачивание на 30 дней.</p>') +
        '<label>Ключ доступа<input name="key" placeholder="VTZ-…" required autocomplete="off"></label><button>' +
        (active ? 'Продлить на 30 дней' : 'Активировать') +
        '</button><button type="button" id="exit">Выйти</button>'
    if (pass) {
      el('pass').textContent = pass
      el('copyPass').onclick = run(async () => { await navigator.clipboard.writeText(pass); el('copyPass').textContent = 'Скопировано' })
      el('saved').onclick = () => show('cabinet')
      return
    }
    if (active) {
      el('download').onclick = run(async () => {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(await request('download'))
        a.download = 'Vantuz.exe'
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 60000)
      })
      el('device').onclick = run(async () => {
        const { code } = await request('device', {})
        el('secret').innerHTML = '<p>Вставь код в лаунчер. Не передавай его другим.</p><code id="code"></code><button type="button" id="copy">Скопировать</button>'
        el('code').textContent = code
        el('copy').onclick = run(async () => { await navigator.clipboard.writeText(code); el('copy').textContent = 'Скопировано' })
      })
    }
    el('exit').onclick = run(async () => { await request('logout', {}); clear(); show('login') })
  } else {
    el('title').textContent = reg ? 'Регистрация' : 'Вход'
    fields.innerHTML =
      '<label>Логин<input name="name" autocomplete="username" minlength="3" maxlength="24" placeholder="Латиница, цифры и _" required></label>' +
      (reg
        ? '<p>После регистрации ты получишь уникальный пароль. Сохрани его для следующих входов.</p>'
        : '<label>Пароль<input type="password" name="password" autocomplete="current-password" required></label>') +
      '<button>' + (reg ? 'Создать аккаунт' : 'Войти') + '</button><button id="switch" type="button">' +
      (reg ? 'Уже есть аккаунт' : 'Зарегистрироваться') + '</button>'
    el('switch').onclick = () => show(reg ? 'login' : 'register')
  }
}

form.onsubmit = run(async () => {
  if (el('pass')) return
  const data = Object.fromEntries(new FormData(form))
  const submit = fields.querySelector('button:not([type])')
  submit.disabled = true
  try {
    if (mode === 'cabinet') user = await request('activate', data)
    else {
      data.name = data.name.toLowerCase().trim()
      user = await request(mode, data)
      token = user.token
      sessionStorage.setItem('vtz', token)
    }
    show('cabinet', user.password)
    delete user.password
  } finally {
    submit.disabled = false
  }
})

for (const id of ['account', 'activate', 'signup']) {
  el(id).onclick = run(async () => {
    if (el('pass')) { dialog.showModal(); return }
    if (!token) return show(id === 'account' ? 'login' : 'register')
    show('login')
    fields.textContent = 'Загрузка…'
    try { user = await request('me'); show('cabinet') }
    catch (e) { show('login'); throw e }
  })
}

if (token) el('account').textContent = 'Кабинет ↗'
el('close').onclick = () => dialog.close()

// Showcase mode tabs
const labels = {
  'panel.png': 'ClickGUI · Колонки · Right Shift',
  'panel-studio.png': 'ClickGUI · Студия · Right Shift',
  'launcher.png': 'Vantuz Launcher · Windows x64'
}
for (const btn of document.querySelectorAll('.seg-tabs .seg')) {
  btn.onclick = () => {
    for (const b of document.querySelectorAll('.seg-tabs .seg')) b.classList.remove('active')
    btn.classList.add('active')
    const shot = btn.dataset.shot
    el('shotImg').src = shot
    el('shotLink').href = shot
    el('stageLabel').textContent = labels[shot] || ''
  }
}

// Ambient falling glowing emerald particles (mirrors in-game Sky Particles)
const canvas = el('fx')
if (canvas && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const ctx = canvas.getContext('2d')
  let w, h, drops = []
  const resize = () => {
    w = canvas.width = innerWidth
    h = canvas.height = innerHeight
    const count = Math.min(48, Math.floor(w / 28))
    while (drops.length < count) drops.push({
      x: Math.random() * w, y: Math.random() * h,
      r: 1.1 + Math.random() * 2.1, vy: 0.22 + Math.random() * 0.45,
      p: Math.random() * 6.28, a: 0.16 + Math.random() * 0.42
    })
  }
  resize()
  addEventListener('resize', resize)
  const loop = () => {
    ctx.clearRect(0, 0, w, h)
    for (const d of drops) {
      d.p += 0.015
      d.y += d.vy
      d.x += Math.sin(d.p) * 0.3
      if (d.y > h + 10) { d.y = -10; d.x = Math.random() * w }
      const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 4)
      g.addColorStop(0, `rgba(126,249,191,${d.a})`)
      g.addColorStop(0.4, `rgba(34,229,139,${d.a * 0.45})`)
      g.addColorStop(1, 'rgba(34,229,139,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(d.x, d.y, d.r * 4, 0, 6.28)
      ctx.fill()
    }
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
}
