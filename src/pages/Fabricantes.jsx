import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, ChevronRight } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import PageHead from '../components/PageHead'
import Modal from '../components/Modal'
import Field from '../components/Field'

const TONOS = [
  'bg-[#e8f0ff] text-primary',
  'bg-[#e5f7ec] text-success',
  'bg-[#fff4de] text-[#b45309]',
  'bg-[#f1e8ff] text-[#6d28d9]',
]
const inputCls = 'h-10 min-h-[44px] min-w-[44px] w-full rounded-lg border border-line bg-white px-4 text-[13px] transition placeholder:text-placeholder focus:border-primary md:min-h-0 md:min-w-0'
const btnPrimary = 'inline-flex h-10 min-h-[44px] min-w-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-transparent bg-primary px-4 text-xs font-bold text-white shadow-[0_6px_14px_rgba(37,99,255,0.28)] transition hover:bg-primary-dark active:translate-y-px disabled:opacity-50 md:min-h-0 md:min-w-0'
const btnGhost = 'inline-flex h-10 min-h-[44px] min-w-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-line bg-white px-4 text-xs font-bold text-ink transition hover:bg-[#f6f8fd] active:translate-y-px disabled:opacity-50 md:min-h-0 md:min-w-0'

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
      <form onSubmit={guardar} className="flex flex-col gap-4">
        <Field label="Nombre"><input className={inputCls} autoFocus value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} /></Field>
        <Field label="País"><input className={inputCls} value={f.pais} onChange={(e) => setF({ ...f, pais: e.target.value })} /></Field>
        <div className="mt-4 flex flex-col gap-4 border-t border-line pt-4 sm:flex-row sm:justify-end [&>*]:w-full sm:[&>*]:w-auto">
          <button type="button" className={btnGhost} onClick={onClose}>Cancelar</button>
          <button className={btnPrimary}>Guardar</button>
        </div>
      </form>
    </Modal>
  )
}

export default function Fabricantes() {
  const { state, sound } = useStore()
  const nav = useNavigate()
  const [open, setOpen] = useState(false)

  return (
    <>
      <PageHead eyebrow="CATÁLOGO" title="Fabricantes" sub="Gestiona los laboratorios asociados a tus productos.">
        <button className={btnPrimary} onClick={() => { setOpen(true); sound('open') }}><Plus size={14} /> Nuevo fabricante</button>
      </PageHead>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {state.manufacturers.map((m, i) => (
          <div className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-4 shadow-card md:p-6" key={m.id}>
            <span className={`grid h-12 w-12 place-items-center rounded-xl text-sm font-bold ${TONOS[i % TONOS.length]}`}>{m.nombre.slice(0, 2)}</span>
            <strong className="mt-2 text-[15px]">{m.nombre}</strong>
            <small className="text-muted">{m.pais}</small>
            <div className="my-4 border-y border-line-soft py-2 text-[11px] text-muted">{m.productos} productos</div>
            <button className="flex min-h-[44px] w-full min-w-[44px] items-center justify-between gap-2 py-2 text-[11px] font-bold text-primary md:min-h-0 md:min-w-0" onClick={() => nav(`/inventario?fab=${encodeURIComponent(m.nombre)}`)}>
              Ver catálogo <ChevronRight size={13} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      {open && <FabricanteModal onClose={() => setOpen(false)} />}
    </>
  )
}
