import { useMemo, useState } from 'react'
import { Search, Plus, ClipboardList } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { money, download, toCSV } from '../utils/format'
import PageHead from '../components/PageHead'
import Modal from '../components/Modal'
import Field from '../components/Field'

const VACIO = { nombre: '', tipoDoc: 'DNI', doc: '', telefono: '', nacimiento: '', correo: '', direccion: '', obs: '' }

function ClienteModal({ onClose }) {
  const { addClient, notify } = useStore()
  const [f, setF] = useState(VACIO)
  const [err, setErr] = useState({})
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const guardar = (e) => {
    e.preventDefault()
    const er = {}
    if (!f.nombre.trim()) er.nombre = 'Ingresa el nombre.'
    if (f.tipoDoc === 'DNI' && !/^\d{8}$/.test(f.doc)) er.doc = 'El DNI tiene 8 dígitos.'
    if (f.tipoDoc === 'RUC' && !/^\d{11}$/.test(f.doc)) er.doc = 'El RUC tiene 11 dígitos.'
    if (f.tipoDoc !== 'DNI' && f.tipoDoc !== 'RUC' && !f.doc.trim()) er.doc = 'Ingresa el documento.'
    setErr(er)
    if (Object.keys(er).length) return
    addClient({ ...f, nombre: f.nombre.trim() })
    notify({ titulo: 'Cliente guardado', texto: f.nombre })
    onClose()
  }

  return (
    <Modal title="Nuevo cliente" subtitle="Completa los datos para registrar el cliente." onClose={onClose} width={500}>
      <form onSubmit={guardar} className="form-grid">
        <div className="span2"><Field label="Nombre completo" error={err.nombre}><input className="input" placeholder="Nombres y apellidos" value={f.nombre} onChange={set('nombre')} /></Field></div>
        <Field label="Tipo de documento">
          <select className="input" value={f.tipoDoc} onChange={set('tipoDoc')}>
            <option>DNI</option><option>RUC</option><option>CE</option><option>Pasaporte</option>
          </select>
        </Field>
        <Field label="N.º de documento" error={err.doc}><input className="input" placeholder="8 dígitos" value={f.doc} onChange={set('doc')} /></Field>
        <Field label="Teléfono"><input className="input" placeholder="999 999 999" value={f.telefono} onChange={set('telefono')} /></Field>
        <Field label="Fecha de nacimiento"><input className="input" type="date" value={f.nacimiento} onChange={set('nacimiento')} /></Field>
        <div className="span2"><Field label="Correo electrónico"><input className="input" type="email" placeholder="cliente@correo.com" value={f.correo} onChange={set('correo')} /></Field></div>
        <div className="span2"><Field label="Dirección"><input className="input" placeholder="Av., calle, distrito" value={f.direccion} onChange={set('direccion')} /></Field></div>
        <div className="span2"><Field label="Observaciones clínicas"><textarea className="input area" rows="3" placeholder="Alergias o información relevante (opcional)" value={f.obs} onChange={set('obs')} /></Field></div>
        <div className="modal-actions span2">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary">Guardar</button>
        </div>
      </form>
    </Modal>
  )
}

export default function Clientes() {
  const { state } = useStore()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)

  const lista = useMemo(() => {
    const t = q.trim().toLowerCase()
    return state.clients.filter((c) => !t || c.nombre.toLowerCase().includes(t) || c.doc.includes(t))
  }, [state.clients, q])

  const exportar = () =>
    download('clientes.csv', toCSV([
      ['Cliente', 'Documento', 'Teléfono', 'Compras', 'Total comprado'],
      ...lista.map((c) => [c.nombre, `${c.tipoDoc} ${c.doc}`, c.telefono, c.compras, c.total.toFixed(2)]),
    ]), 'text/csv')

  return (
    <>
      <PageHead eyebrow="DIRECTORIO" title="Clientes" sub="Consulta el historial y los datos de tus clientes.">
        <button className="btn btn-primary" onClick={() => setOpen(true)}><Plus size={14} /> Nuevo cliente</button>
      </PageHead>

      <section className="card flush">
        <div className="toolbar">
          <div className="search grow"><Search size={15} /><input placeholder="Buscar por nombre o documento…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <button className="btn btn-ghost" onClick={exportar}><ClipboardList size={14} /> Exportar</button>
        </div>
        <div className="table-scroll">
          <table className="table spaced">
            <thead><tr><th>CLIENTE</th><th>DOCUMENTO</th><th>TELÉFONO</th><th>HISTORIAL</th><th>TOTAL COMPRADO</th></tr></thead>
            <tbody>
              {lista.map((c) => (
                <tr key={c.id}>
                  <td className="blue-cell">{c.nombre}</td>
                  <td>{c.tipoDoc} {c.doc}</td>
                  <td>{c.telefono || '—'}</td>
                  <td>{c.compras} compras</td>
                  <td><strong>{money(c.total)}</strong></td>
                </tr>
              ))}
              {lista.length === 0 && <tr><td colSpan="5" className="empty-cell">No se encontraron clientes.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {open && <ClienteModal onClose={() => setOpen(false)} />}
    </>
  )
}
