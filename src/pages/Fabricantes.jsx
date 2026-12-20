import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, ChevronRight } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import PageHead from '../components/PageHead'
import Modal from '../components/Modal'
import Field from '../components/Field'

const TONOS = ['blue', 'green', 'yellow', 'purple']

function FabricanteModal({ onClose }) {
  const { addManufacturer, notify } = useStore()
  const [f, setF] = useState({ nombre: '', pais: '' })
  const guardar = (e) => {
    e.preventDefault()
    if (!f.nombre.trim()) return notify({ tipo: 'warn', titulo: 'Falta el nombre', texto: 'Ingresa el nombre del fabricante.' })
    addManufacturer({ nombre: f.nombre.trim(), pais: f.pais.trim() || '—' })
    notify({ titulo: 'Fabricante agregado', texto: f.nombre })
    onClose()
  }
  return (
    <Modal title="Nuevo fabricante" subtitle="Registra un laboratorio asociado a tus productos." onClose={onClose} width={400}>
      <form onSubmit={guardar} className="stack">
        <Field label="Nombre"><input className="input" autoFocus value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} /></Field>
        <Field label="País"><input className="input" value={f.pais} onChange={(e) => setF({ ...f, pais: e.target.value })} /></Field>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary">Guardar</button>
        </div>
      </form>
    </Modal>
  )
}

export default function Fabricantes() {
  const { state } = useStore()
  const nav = useNavigate()
  const [open, setOpen] = useState(false)

  return (
    <>
      <PageHead eyebrow="CATÁLOGO" title="Fabricantes" sub="Gestiona los laboratorios asociados a tus productos.">
        <button className="btn btn-primary" onClick={() => setOpen(true)}><Plus size={14} /> Nuevo fabricante</button>
      </PageHead>

      <div className="fab-grid">
        {state.manufacturers.map((m, i) => (
          <div className="card fab" key={m.id}>
            <span className={`fab-ico icon-box ${TONOS[i % TONOS.length]}`}>{m.nombre.slice(0, 2)}</span>
            <strong>{m.nombre}</strong>
            <small className="muted">{m.pais}</small>
            <div className="fab-count">{m.productos} productos</div>
            <button className="link small" onClick={() => nav(`/inventario?fab=${encodeURIComponent(m.nombre)}`)}>
              Ver catálogo <ChevronRight size={13} />
            </button>
          </div>
        ))}
      </div>

      {open && <FabricanteModal onClose={() => setOpen(false)} />}
    </>
  )
}
