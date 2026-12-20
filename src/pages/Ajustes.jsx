import { useState } from 'react'
import { Minus, Plus, AlertTriangle } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { beep } from '../utils/format'
import { initialState } from '../data/seed'
import PageHead from '../components/PageHead'
import Field from '../components/Field'

export default function Ajustes() {
  const { state, saveSettings, notify, resetDemo } = useStore()
  const [tab, setTab] = useState('avisos')
  const [s, setS] = useState(state.settings)
  const set = (k, v) => setS((p) => ({ ...p, [k]: v }))
  const setNeg = (k) => (e) => setS((p) => ({ ...p, negocio: { ...p.negocio, [k]: e.target.value } }))

  const guardar = () => {
    saveSettings({ ...s, negocio: { ...s.negocio, igv: Number(s.negocio.igv) || 18 } })
    notify({ titulo: 'Cambios guardados', texto: 'Tus ajustes ya están activos.' })
  }
  const vista = () => {
    if (s.visual) notify({ tipo: 'warn', titulo: 'Tienes una venta sin finalizar...', texto: 'Así se verá el aviso en pantalla.' })
    if (s.sonido) beep()
  }

  return (
    <>
      <PageHead eyebrow="ADMINISTRACIÓN" title="Ajustes" sub="Configura el funcionamiento general de la botica." />

      <div className="tabs">
        {[['avisos', 'Avisos'], ['usuarios', 'Usuarios y roles'], ['negocio', 'Negocio']].map(([k, l]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      <section className="card">
        {tab === 'avisos' && (
          <>
            <div className="row-between pad-b">
              <div>
                <strong className="lg-text">Aviso de venta pendiente</strong>
                <small className="muted">Muestra un recordatorio cuando una venta queda inactiva.</small>
              </div>
              <button className={`switch ${s.aviso ? 'on' : ''}`} onClick={() => set('aviso', !s.aviso)} role="switch" aria-checked={s.aviso}><i /></button>
            </div>

            <div className={`opts ${s.aviso ? '' : 'off'}`}>
              <span>Mostrar aviso después de</span>
              <div className="qty">
                <button onClick={() => set('minutos', Math.max(1, s.minutos - 1))}><Minus size={12} /></button>
                <span>{s.minutos}</span>
                <button onClick={() => set('minutos', s.minutos + 1)}><Plus size={12} /></button>
              </div>
              <span>minutos de inactividad</span>
              <label className="check"><input type="checkbox" checked={s.visual} onChange={(e) => set('visual', e.target.checked)} /> Aviso visual en pantalla</label>
              <label className="check"><input type="checkbox" checked={s.sonido} onChange={(e) => set('sonido', e.target.checked)} /> Sonido suave</label>
            </div>

            <div className="preview-bar">
              <AlertTriangle size={14} /> <strong>Tienes una venta sin finalizar...</strong>
              <button className="link small light" onClick={vista}>Vista previa</button>
            </div>
          </>
        )}

        {tab === 'usuarios' && (
          <div className="table-scroll">
            <table className="table spaced">
              <thead><tr><th>USUARIO</th><th>ROL</th><th>ESTADO</th></tr></thead>
              <tbody>
                {state.users.map((u) => (
                  <tr key={u.id}><td><strong>{u.nombre}</strong></td><td>{u.rol}</td><td><span className="badge normal"><i /> {u.estado}</span></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'negocio' && (
          <div className="form-grid">
            <Field label="Nombre comercial"><input className="input" value={s.negocio.nombre} onChange={setNeg('nombre')} /></Field>
            <Field label="RUC"><input className="input" value={s.negocio.ruc} onChange={setNeg('ruc')} /></Field>
            <div className="span2"><Field label="Dirección"><input className="input" value={s.negocio.direccion} onChange={setNeg('direccion')} /></Field></div>
            <Field label="IGV (%)"><input className="input" type="number" min="0" value={s.negocio.igv} onChange={setNeg('igv')} /></Field>
            <div className="reset">
              <button className="btn btn-ghost" onClick={() => { resetDemo(); setS(initialState.settings); notify({ titulo: 'Datos restablecidos', texto: 'Volviste a los datos de demostración.' }) }}>
                Restablecer datos de demostración
              </button>
            </div>
          </div>
        )}

        {tab !== 'usuarios' && (
          <div className="modal-actions top-gap">
            <button className="btn btn-primary" onClick={guardar}>Guardar cambios</button>
          </div>
        )}
      </section>
    </>
  )
}
