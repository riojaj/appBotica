import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useStore, saldo } from '../store/StoreContext'
import { METODOS } from '../data/seed'
import { moneyC } from '../utils/format'
import PageHead from '../components/PageHead'
import Modal from '../components/Modal'
import Field from '../components/Field'

function MovimientoModal({ onClose }) {
  const { movimiento, notify } = useStore()
  const [f, setF] = useState({ tipo: 'Ingreso', metodo: 'Efectivo', monto: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const guardar = (e) => {
    e.preventDefault()
    const m = parseFloat(f.monto)
    if (!(m > 0)) return notify({ tipo: 'warn', titulo: 'Monto inválido', texto: 'Ingresa un monto mayor a 0.' })
    movimiento(f.tipo, f.metodo, m)
    notify({ titulo: 'Movimiento registrado', texto: `${f.tipo} de ${moneyC(m)} en ${f.metodo}.` })
    onClose()
  }
  return (
    <Modal title="Nuevo movimiento" subtitle="Registra un ingreso o egreso manual de caja." onClose={onClose} width={400}>
      <form onSubmit={guardar} className="stack">
        <Field label="Tipo"><select className="input" value={f.tipo} onChange={set('tipo')}><option>Ingreso</option><option>Egreso</option></select></Field>
        <Field label="Método"><select className="input" value={f.metodo} onChange={set('metodo')}>{METODOS.map((m) => <option key={m}>{m}</option>)}</select></Field>
        <Field label="Monto"><input className="input" type="number" min="0" step="0.10" placeholder="S/ 0.00" autoFocus value={f.monto} onChange={set('monto')} /></Field>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary">Guardar</button>
        </div>
      </form>
    </Modal>
  )
}

export default function Caja() {
  const { state, cerrarCaja, abrirCaja, notify } = useStore()
  const { caja, user } = state
  const [modal, setModal] = useState(null) // 'mov' | 'cerrar'
  const [inicial, setInicial] = useState('100')

  const ingresos = Object.values(caja.porMetodo).reduce((a, b) => a + b, 0)
  const mayor = Math.max(...Object.values(caja.porMetodo), 1)

  const abrir = (e) => {
    e.preventDefault()
    const n = parseFloat(inicial)
    if (Number.isNaN(n) || n < 0) return notify({ tipo: 'warn', titulo: 'Monto inicial inválido' })
    abrirCaja(n)
    notify({ titulo: 'Caja abierta', texto: 'Ya puedes registrar ventas.' })
  }

  return (
    <>
      <PageHead eyebrow="OPERACIONES" title="Caja" sub="Administra la apertura, movimientos y cierre del día.">
        <span className={`badge-caja ${caja.abierta ? '' : 'closed'}`}><i /> {caja.abierta ? `CAJA ABIERTA DESDE ${caja.desde}` : 'CAJA CERRADA'}</span>
      </PageHead>

      <div className="caja-grid">
        <section className="card">
          <small className="eyebrow">RESUMEN DE TURNO</small>
          {caja.abierta ? (
            <>
              <h3 className="big">Caja en operación</h3>
              <small className="muted">Turno mañana · Responsable: <span className="blue-cell">{user.nombre}</span></small>
              <div className="saldo">
                <small>SALDO ESPERADO</small>
                <strong>{moneyC(saldo(caja))}</strong>
              </div>
              <div className="mini-stats">
                <div><small>Ventas</small><strong>{caja.ventas}</strong></div>
                <div><small>Ingresos</small><strong>{moneyC(ingresos)}</strong></div>
                <div><small>Inicial</small><strong>{moneyC(caja.inicial)}</strong></div>
              </div>
              <button className="btn btn-danger-soft full" onClick={() => setModal('cerrar')}>Cerrar caja</button>
            </>
          ) : (
            <form onSubmit={abrir} className="stack">
              <h3 className="big">Caja cerrada</h3>
              <small className="muted">Ingresa el monto inicial para abrir un nuevo turno.</small>
              <Field label="Monto inicial"><input className="input" type="number" min="0" step="0.10" value={inicial} onChange={(e) => setInicial(e.target.value)} /></Field>
              <button className="btn btn-primary full lg">Abrir caja</button>
            </form>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <div><h3 className="big">Movimientos del día</h3><small className="muted">Resumen por método de pago</small></div>
            <button className="btn btn-ghost" disabled={!caja.abierta} onClick={() => setModal('mov')}><Plus size={14} /> Movimiento</button>
          </div>
          {METODOS.map((m) => (
            <div className="bar-row" key={m}>
              <div className="row-between"><strong>{m}</strong><strong>{moneyC(caja.porMetodo[m])}</strong></div>
              <div className="bar"><i style={{ width: `${(caja.porMetodo[m] / mayor) * 100}%` }} /></div>
            </div>
          ))}
        </section>
      </div>

      {modal === 'mov' && <MovimientoModal onClose={() => setModal(null)} />}
      {modal === 'cerrar' && (
        <Modal title="¿Cerrar la caja?" subtitle="No podrás registrar ventas hasta abrir un nuevo turno." onClose={() => setModal(null)} width={400}>
          <div className="saldo"><small>SALDO ESPERADO</small><strong>{moneyC(saldo(caja))}</strong></div>
          <div className="modal-actions">
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancelar</button>
            <button className="btn btn-danger" onClick={() => { cerrarCaja(); setModal(null); notify({ titulo: 'Caja cerrada', texto: 'El turno se registró en la auditoría.' }) }}>Cerrar caja</button>
          </div>
        </Modal>
      )}
    </>
  )
}
