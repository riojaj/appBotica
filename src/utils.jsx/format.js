export const r2 = (n) => Math.round(n * 100) / 100
export const money = (n) => 'S/ ' + Number(n).toFixed(2)
export const moneyC = (n) =>
  'S/ ' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const pad = (n) => String(n).padStart(2, '0')
export const nowHM = () => {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}
export const fmtDate = (iso) => (iso ? iso.split('-').reverse().join('/') : '—')
export const uid = () => Date.now() + Math.random()
export const dayIndex = () => (new Date().getDay() + 6) % 7 // Lun = 0

export const LEVELS = { normal: 'Normal', aviso: 'Aviso', critico: 'Crítico' }
export function stockLevel(p) {
  if (p.stock <= p.min / 2) return 'critico'
  if (p.stock <= p.min) return 'aviso'
  return 'normal'
}

export const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'
}

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')

export function download(filename, text, type = 'text/plain') {
  const blob = new Blob(['\ufeff' + text], { type: `${type};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export const toCSV = (rows) =>
  rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')

export function beep() {
  try {
    const C = window.AudioContext || window.webkitAudioContext
    const ctx = new C()
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.connect(g)
    g.connect(ctx.destination)
    o.frequency.value = 660
    g.gain.setValueAtTime(0.0001, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4)
    o.start()
    o.stop(ctx.currentTime + 0.4)
  } catch { /* sin audio */ }
}
