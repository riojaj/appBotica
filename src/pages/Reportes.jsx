import { useState } from 'react'
import { ClipboardList, DollarSign, ChevronRight, ChevronDown, FileText, Plus } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { METODOS } from '../data/seed'
import { fmtDate, moneyC } from '../utils/format'
import PageHead from '../components/PageHead'
import Modal from '../components/Modal'
import Field from '../components/Field'

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

function ProgramarModal({ onClose }) {
  const { log, notify } = useStore()
  const [f, setF] = useState({ reporte: 'Informe sanitario mensual', frecuencia: 'Mensual', correo: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const guardar = (e) => {
    e.preventDefault()
    log('Reporte programado', f.reporte, f.frecuencia)
    notify({ titulo: 'Reporte programado', texto: `${f.reporte} · ${f.frecuencia.toLowerCase()}` })
    onClose()
  }
  return (
    <Modal title="Programar reporte" subtitle="Elige qué reporte y con qué frecuencia generarlo." onClose={onClose} width={420}>
      <form onSubmit={guardar} className="stack">
        <Field label="Reporte">
          <select className="input" value={f.reporte} onChange={set('reporte')}>
            <option>Informe sanitario mensual</option><option>Cierre por método de pago</option>
          </select>
        </Field>
        <Field label="Frecuencia">
          <select className="input" value={f.frecuencia} onChange={set('frecuencia')}>
            <option>Diario</option><option>Semanal</option><option>Mensual</option>
          </select>
        </Field>
        <Field label="Enviar a (correo)"><input className="input" type="email" placeholder="correo@botica.pe" value={f.correo} onChange={set('correo')} /></Field>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary">Programar</button>
        </div>
      </form>
    </Modal>
  )
}

export default function Reportes() {
  const { state } = useStore()
  const [tipo, setTipo] = useState('sanitario')
  const [mes, setMes] = useState(`${MESES[new Date().getMonth()]} ${new Date().getFullYear()}`)
  const [open, setOpen] = useState(false)
  const { caja, products } = state
  const totalMetodos = Object.values(caja.porMetodo).reduce((a, b) => a + b, 0)

  const opciones = []
  for (let i = 0; i < 6; i++) {
    const d = new Date(new Date().getFullYear(), new Date().getMonth() - i, 1)
    opciones.push(`${MESES[d.getMonth()]} ${d.getFullYear()}`)
  }

  return (
    <>
      <PageHead eyebrow="ANÁLISIS" title="Reportes" sub="Consulta información clave para tomar mejores decisiones.">
        <button className="btn btn-primary" onClick={() => setOpen(true)}><Plus size={14} /> Programar reporte</button>
      </PageHead>

      <div className="report-cards">
        <button className={`card report ${tipo === 'sanitario' ? 'on' : ''}`} onClick={() => setTipo('sanitario')}>
          <span className="icon-box blue"><ClipboardList size={16} /></span>
          <div><strong>Informe sanitario mensual</strong><small className="muted">Productos, códigos, lotes y fechas.</small></div>
          <ChevronRight size={16} className="chev" />
        </button>
        <button className={`card report ${tipo === 'cierre' ? 'on' : ''}`} onClick={() => setTipo('cierre')}>
          <span className="icon-box green"><DollarSign size={16} /></span>
          <div><strong>Cierre por método de pago</strong><small className="muted">Efectivo, Yape, Plin y tarjeta.</small></div>
          <ChevronRight size={16} className="chev" />
        </button>
      </div>

      <section className="card flush print-area">
        <div className="card-head padded">
          <div>
            <h3>{tipo === 'sanitario' ? 'Informe sanitario' : 'Cierre por método de pago'}</h3>
            <small className="muted">Vista previa · {mes}</small>
          </div>
          <div className="head-actions no-print">
            <div className="select-wrap">
              <select className="input" value={mes} onChange={(e) => setMes(e.target.value)}>
                {opciones.map((o) => <option key={o}>{o}</option>)}
              </select>
              <ChevronDown size={14} />
            </div>
            <button className="btn btn-primary" onClick={() => window.print()}><FileText size={14} /> Generar PDF</button>
          </div>
        </div>

        <div className="table-scroll">
          {tipo === 'sanitario' ? (
            <table className="table spaced">
              <thead><tr><th>CÓDIGO</th><th>PRODUCTO</th><th>LOTE</th><th>VENCIMIENTO</th><th>CANTIDAD</th></tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}><td>{p.codigo}</td><td>{p.nombre}</td><td>{p.lote}</td><td>{fmtDate(p.venc)}</td><td><strong>{p.stock}</strong></td></tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="table spaced">
              <thead><tr><th>MÉTODO</th><th>MONTO</th><th>PARTICIPACIÓN</th></tr></thead>
              <tbody>
                {METODOS.map((m) => (
                  <tr key={m}>
                    <td>{m}</td>
                    <td><strong>{moneyC(caja.porMetodo[m])}</strong></td>
                    <td>{totalMetodos ? Math.round((caja.porMetodo[m] / totalMetodos) * 100) : 0}%</td>
                  </tr>
                ))}
                <tr><td><strong>Total</strong></td><td><strong>{moneyC(totalMetodos)}</strong></td><td>100%</td></tr>
              </tbody>
            </table>
          )}
        </div>
      </section>

      {open && <ProgramarModal onClose={() => setOpen(false)} />}
    </>
  )
}
