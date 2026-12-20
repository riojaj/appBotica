import { useState } from 'react'
import { Minus, Plus, AlertTriangle } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { initialState } from '../data/seed'
import PageHead from '../components/PageHead'
import Field from '../components/Field'

const inputCls = 'h-10 min-h-[44px] min-w-[44px] w-full rounded-lg border border-line bg-white px-4 text-[13px] transition placeholder:text-placeholder focus:border-primary md:min-h-0 md:min-w-0'
const btnPrimary = 'inline-flex h-10 min-h-[44px] min-w-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-transparent bg-primary px-4 text-xs font-bold text-white shadow-[0_6px_14px_rgba(37,99,255,0.28)] transition hover:bg-primary-dark active:translate-y-px disabled:opacity-50 md:min-h-0 md:min-w-0'
const btnGhost = 'inline-flex h-10 min-h-[44px] min-w-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-line bg-white px-4 text-xs font-bold text-ink transition hover:bg-[#f6f8fd] active:translate-y-px disabled:opacity-50 md:min-h-0 md:min-w-0'

export default function Ajustes() {
  const { state, saveSettings, notify, resetDemo, sound } = useStore()
  const [tab, setTab] = useState('avisos')
  const [s, setS] = useState(state.settings)
  const set = (k, v) => setS((p) => ({ ...p, [k]: v }))
  const setNeg = (k) => (e) => setS((p) => ({ ...p, negocio: { ...p.negocio, [k]: e.target.value } }))

  const guardar = () => {
    saveSettings({ ...s, negocio: { ...s.negocio, igv: Number(s.negocio.igv) || 18 } })
    notify({ titulo: 'Cambios guardados', texto: 'Tus ajustes ya están activos.', silencio: !s.sonido })
  }
  const vista = () => {
    if (s.visual) notify({ tipo: 'warn', titulo: 'Tienes una venta sin finalizar...', texto: 'Así se verá el aviso en pantalla.', silencio: true })
    sound('warning', s.sonido)
  }

  return (
    <>
      <PageHead eyebrow="ADMINISTRACIÓN" title="Ajustes" sub="Configura el funcionamiento general de la botica." />

      <div className="mb-6 flex w-full gap-2 overflow-x-auto rounded-xl border border-line bg-white p-2 sm:inline-flex sm:w-auto">
        {[['avisos', 'Avisos'], ['usuarios', 'Usuarios y roles'], ['negocio', 'Negocio']].map(([k, l]) => (
          <button key={k} className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-[11px] font-bold md:min-h-0 md:min-w-0 ${tab === k ? 'bg-sidebar text-white' : 'text-[#475569]'}`} onClick={() => { setTab(k); sound('tap') }} aria-pressed={tab === k}>{l}</button>
        ))}
      </div>

      <section className="rounded-2xl border border-line bg-white p-4 shadow-card md:p-6">
        {tab === 'avisos' && (
          <>
            <div className="mb-4 flex flex-col gap-4 border-b border-line-soft pb-4 sm:flex-row sm:items-center sm:justify-between md:mb-6 md:pb-6">
              <div>
                <strong className="block text-[15px] font-semibold">Aviso de venta pendiente</strong>
                <small className="text-muted">Muestra un recordatorio cuando una venta queda inactiva.</small>
              </div>
              <button className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border-0 bg-transparent md:min-h-0 md:min-w-0" onClick={() => { set('aviso', !s.aviso); sound('tap') }} role="switch" aria-checked={s.aviso} aria-label="Aviso de venta pendiente">
                <span className={`relative block h-6 w-12 rounded-full transition-colors ${s.aviso ? 'bg-primary' : 'bg-slate-300'}`}><i aria-hidden="true" className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${s.aviso ? 'translate-x-6' : ''}`} /></span>
              </button>
            </div>

            <div className={`mb-4 flex flex-wrap items-center gap-4 text-[11px] font-semibold text-primary ${s.aviso ? '' : 'pointer-events-none opacity-45'}`}>
              <span>Mostrar aviso después de</span>
              <div className="inline-flex items-center overflow-hidden rounded-lg border border-line">
                <button className="grid h-8 w-8 min-h-[44px] min-w-[44px] place-items-center border-0 bg-[#f6f8fd] md:min-h-0 md:min-w-0" onClick={() => { set('minutos', Math.max(1, s.minutos - 1)); sound('tap') }} aria-label="Disminuir minutos de inactividad"><Minus size={12} aria-hidden="true" /></button>
                <span className="min-w-[34px] text-center text-xs font-bold">{s.minutos}</span>
                <button className="grid h-8 w-8 min-h-[44px] min-w-[44px] place-items-center border-0 bg-[#f6f8fd] md:min-h-0 md:min-w-0" onClick={() => { set('minutos', Math.max(1, s.minutos + 1)); sound('tap') }} aria-label="Aumentar minutos de inactividad"><Plus size={12} aria-hidden="true" /></button>
              </div>
              <span>minutos de inactividad</span>
              <label className="inline-flex min-h-[44px] items-center gap-2 text-xs font-semibold text-primary"><input className="h-4 w-4 accent-primary" type="checkbox" checked={s.visual} onChange={(e) => { set('visual', e.target.checked); sound('tap') }} /> Aviso visual en pantalla</label>
              <label className="inline-flex min-h-[44px] items-center gap-2 text-xs font-semibold text-primary"><input className="h-4 w-4 accent-primary" type="checkbox" checked={s.sonido} onChange={(e) => { set('sonido', e.target.checked); sound('tap', e.target.checked) }} /> Sonido suave</label>
            </div>

            <div className="flex flex-wrap items-center gap-4 rounded-lg bg-sidebar px-4 py-4 text-xs text-white">
              <AlertTriangle size={14} className="text-[#fbbf24]" aria-hidden="true" /> <strong>Tienes una venta sin finalizar...</strong>
              <button className="ml-auto min-h-[44px] min-w-[44px] text-[10px] font-bold text-[#8fb3ff] md:min-h-0 md:min-w-0" onClick={vista}>Vista previa</button>
            </div>
          </>
        )}

        {tab === 'usuarios' && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs [&_tbody_tr:last-child_td]:border-b-0">
              <thead><tr><th className="whitespace-nowrap bg-[#f7f9fc] px-4 py-2 text-left text-[9px] font-bold tracking-[0.08em] text-muted">USUARIO</th><th className="whitespace-nowrap bg-[#f7f9fc] px-4 py-2 text-left text-[9px] font-bold tracking-[0.08em] text-muted">ROL</th><th className="whitespace-nowrap bg-[#f7f9fc] px-4 py-2 text-left text-[9px] font-bold tracking-[0.08em] text-muted">ESTADO</th></tr></thead>
              <tbody>
                {state.users.map((u) => (
                  <tr key={u.id}><td className="border-b border-line-soft px-4 py-4"><strong>{u.nombre}</strong></td><td className="border-b border-line-soft px-4 py-4">{u.rol}</td><td className="border-b border-line-soft px-4 py-4"><span className="inline-flex h-6 w-fit items-center gap-2 rounded-full bg-[#e5f7ec] px-2 text-[10px] font-bold text-success"><i aria-hidden="true" className="h-2 w-2 rounded-full bg-current" /> {u.estado}</span></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'negocio' && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
            <Field label="Nombre comercial"><input className={inputCls} value={s.negocio.nombre} onChange={setNeg('nombre')} /></Field>
            <Field label="RUC"><input className={inputCls} value={s.negocio.ruc} onChange={setNeg('ruc')} /></Field>
            <div className="md:col-span-2"><Field label="Dirección"><input className={inputCls} value={s.negocio.direccion} onChange={setNeg('direccion')} /></Field></div>
            <Field label="IGV (%)"><input className={inputCls} type="number" min="0" value={s.negocio.igv} onChange={setNeg('igv')} /></Field>
            <div className="flex items-end">
              <button className={`${btnGhost} w-full md:w-auto`} onClick={() => { resetDemo(); setS(initialState.settings); notify({ titulo: 'Datos restablecidos', texto: 'Volviste a los datos de demostración.' }) }}>
                Restablecer datos de demostración
              </button>
            </div>
          </div>
        )}

        {tab !== 'usuarios' && (
          <div className="mt-6 flex justify-end gap-4 border-t border-line pt-6">
            <button className={btnPrimary} onClick={guardar}>Guardar cambios</button>
          </div>
        )}
      </section>
    </>
  )
}
