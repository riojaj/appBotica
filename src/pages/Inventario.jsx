import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Plus, Package, ChevronRight, ChevronDown, ClipboardList, X } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { CATEGORIAS } from '../data/seed'
import { fmtDate, money, stockLevel, download, toCSV } from '../utils/format'
import PageHead from '../components/PageHead'
import Modal from '../components/Modal'
import Field from '../components/Field'
import StatusBadge from '../components/StatusBadge'

const VACIO = { nombre: '', codigo: '', barras: '', categoria: '', fabricante: '', presentacion: '', lote: '', stock: '', precio: '', venc: '', min: '10' }
const inputCls = 'h-10 min-h-[44px] min-w-[44px] w-full rounded-lg border border-line bg-white px-4 text-[13px] transition placeholder:text-placeholder focus:border-primary md:min-h-0 md:min-w-0'
const btnPrimary = 'inline-flex h-10 min-h-[44px] min-w-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-transparent bg-primary px-4 text-xs font-bold text-white shadow-[0_6px_14px_rgba(37,99,255,0.28)] transition hover:bg-primary-dark active:translate-y-px disabled:opacity-50 md:min-h-0 md:min-w-0'
const btnGhost = 'inline-flex h-10 min-h-[44px] min-w-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-line bg-white px-4 text-xs font-bold text-ink transition hover:bg-[#f6f8fd] active:translate-y-px disabled:opacity-50 md:min-h-0 md:min-w-0'
const thCls = 'whitespace-nowrap bg-[#f7f9fc] px-4 py-2 text-left text-[9px] font-bold tracking-[0.08em] text-muted'
const tdCls = 'border-b border-line-soft px-4 py-4'
const formActionsCls = 'mt-4 flex flex-col gap-4 border-t border-line pt-4 sm:flex-row sm:justify-end md:col-span-2 md:mt-6 md:pt-6 [&>*]:w-full sm:[&>*]:w-auto'

function ProductoModal({ onClose }) {
  const { state, addProduct, notify } = useStore()
  const [f, setF] = useState(VACIO)
  const [err, setErr] = useState({})
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const guardar = (e) => {
    e.preventDefault()
    const er = {}
    if (!f.nombre.trim()) er.nombre = 'Ingresa el nombre.'
    if (!f.fabricante) er.fabricante = 'Selecciona un fabricante.'
    if (f.stock === '' || Number(f.stock) < 0) er.stock = 'Stock inválido.'
    if (!(Number(f.precio) > 0)) er.precio = 'Precio inválido.'
    setErr(er)
    if (Object.keys(er).length) return
    addProduct({
      nombre: f.nombre.trim(), codigo: f.codigo.trim() || 'S/C', barras: f.barras.trim() || '—',
      categoria: f.categoria || 'Otros', fabricante: f.fabricante, presentacion: f.presentacion.trim() || '—',
      lote: f.lote.trim() || '—', stock: Number(f.stock), lotes: 1, precio: Number(f.precio),
      venc: f.venc, min: Number(f.min) || 10,
    })
    notify({ titulo: 'Producto guardado', texto: `${f.nombre} se agregó al inventario.` })
    onClose()
  }

  return (
    <Modal title="Nuevo producto" subtitle="Completa los datos para registrar el producto." onClose={onClose} width={500}>
      <form onSubmit={guardar} className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
        <div className="md:col-span-2"><Field label="Nombre del producto" error={err.nombre}><input className={inputCls} placeholder="Ej. Paracetamol 500 mg" value={f.nombre} onChange={set('nombre')} /></Field></div>
        <Field label="Código DIGEMID"><input className={inputCls} placeholder="DIG-0000" value={f.codigo} onChange={set('codigo')} /></Field>
        <Field label="Código de barras"><input className={inputCls} placeholder="7750000000000" value={f.barras} onChange={set('barras')} /></Field>
        <Field label="Categoría">
          <select className={inputCls} value={f.categoria} onChange={set('categoria')}>
            <option value="">Seleccionar</option>
            {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Fabricante" error={err.fabricante}>
          <select className={inputCls} value={f.fabricante} onChange={set('fabricante')}>
            <option value="">Seleccionar</option>
            {state.manufacturers.map((m) => <option key={m.id}>{m.nombre}</option>)}
          </select>
        </Field>
        <Field label="Presentación"><input className={inputCls} placeholder="Caja x 100" value={f.presentacion} onChange={set('presentacion')} /></Field>
        <Field label="Lote"><input className={inputCls} placeholder="L-0000" value={f.lote} onChange={set('lote')} /></Field>
        <Field label="Stock inicial" error={err.stock}><input className={inputCls} type="number" min="0" placeholder="0" value={f.stock} onChange={set('stock')} /></Field>
        <Field label="Precio de venta" error={err.precio}><input className={inputCls} type="number" min="0" step="0.10" placeholder="S/ 0.00" value={f.precio} onChange={set('precio')} /></Field>
        <Field label="Fecha de vencimiento"><input className={inputCls} type="date" value={f.venc} onChange={set('venc')} /></Field>
        <Field label="Stock mínimo"><input className={inputCls} type="number" min="0" value={f.min} onChange={set('min')} /></Field>
        <div className={formActionsCls}>
          <button type="button" className={btnGhost} onClick={onClose}>Cancelar</button>
          <button className={btnPrimary}>Guardar</button>
        </div>
      </form>
    </Modal>
  )
}

function DetalleModal({ producto, onClose }) {
  const { restock, notify } = useStore()
  const [qty, setQty] = useState('')
  const reponer = (e) => {
    e.preventDefault()
    const n = parseInt(qty, 10)
    if (!(n > 0)) return notify({ tipo: 'warn', titulo: 'Cantidad inválida', texto: 'Ingresa un número mayor a 0.' })
    restock(producto.id, n)
    notify({ titulo: 'Stock actualizado', texto: `+${n} unidades de ${producto.nombre}.` })
    onClose()
  }
  const filas = [
    ['Código DIGEMID', producto.codigo], ['Código de barras', producto.barras], ['Categoría', producto.categoria],
    ['Fabricante', producto.fabricante], ['Presentación', producto.presentacion], ['Lote', producto.lote],
    ['Precio de venta', money(producto.precio)], ['Stock / mínimo', `${producto.stock} / ${producto.min} u.`],
    ['Vencimiento', fmtDate(producto.venc)],
  ]
  return (
    <Modal title={producto.nombre} subtitle="Detalle del producto" onClose={onClose}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6">
        {filas.map(([k, v]) => <div key={k}><span className="block text-[10px] text-muted">{k}</span><strong className="text-[13px]">{v}</strong></div>)}
      </div>
      <form onSubmit={reponer} className="mt-6 flex flex-col items-stretch gap-4 border-t border-line pt-6 sm:flex-row sm:items-end">
        <div className="flex-1"><Field label="Reponer stock (unidades)"><input className={inputCls} type="number" min="1" placeholder="Ej. 24" value={qty} onChange={(e) => setQty(e.target.value)} /></Field></div>
        <button className={btnPrimary}>Agregar</button>
      </form>
    </Modal>
  )
}

function ProveedorModal({ onClose }) {
  const { addProvider, notify } = useStore()
  const [f, setF] = useState({ nombre: '', ruc: '', contacto: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const guardar = (e) => {
    e.preventDefault()
    if (!f.nombre.trim()) return notify({ tipo: 'warn', titulo: 'Falta el nombre', texto: 'Ingresa el nombre del proveedor.' })
    addProvider({ nombre: f.nombre.trim(), ruc: f.ruc.trim() || '—', contacto: f.contacto.trim() || '—' })
    notify({ titulo: 'Proveedor agregado', texto: f.nombre })
    onClose()
  }
  return (
    <Modal title="Agregar proveedor" subtitle="Registra un nuevo proveedor de abastecimiento." onClose={onClose}>
      <form onSubmit={guardar} className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
        <div className="md:col-span-2"><Field label="Razón social"><input className={inputCls} value={f.nombre} onChange={set('nombre')} /></Field></div>
        <Field label="RUC"><input className={inputCls} maxLength={11} value={f.ruc} onChange={set('ruc')} /></Field>
        <Field label="Contacto"><input className={inputCls} value={f.contacto} onChange={set('contacto')} /></Field>
        <div className={formActionsCls}>
          <button type="button" className={btnGhost} onClick={onClose}>Cancelar</button>
          <button className={btnPrimary}>Guardar</button>
        </div>
      </form>
    </Modal>
  )
}

export default function Inventario() {
  const { state, sound } = useStore()
  const [params, setParams] = useSearchParams()
  const fab = params.get('fab')
  const [tab, setTab] = useState('productos')
  const [q, setQ] = useState('')
  const [estado, setEstado] = useState('todos')
  const [modal, setModal] = useState(null) // 'producto' | 'proveedor'
  const [detalle, setDetalle] = useState(null)

  const lista = useMemo(() => {
    const t = q.trim().toLowerCase()
    return state.products.filter((p) => {
      if (fab && p.fabricante !== fab) return false
      if (estado !== 'todos' && stockLevel(p) !== estado) return false
      return !t || [p.nombre, p.codigo, p.fabricante].some((x) => x.toLowerCase().includes(t))
    })
  }, [state.products, q, estado, fab])

  const exportar = () =>
    download('inventario.csv', toCSV([
      ['Producto', 'Presentación', 'Marca', 'Stock', 'Lotes', 'Vencimiento', 'Estado'],
      ...lista.map((p) => [p.nombre, p.presentacion, p.fabricante, p.stock, p.lotes, fmtDate(p.venc), stockLevel(p)]),
    ]), 'text/csv')

  const detalleActual = detalle && state.products.find((p) => p.id === detalle)

  return (
    <>
      <PageHead eyebrow="CATÁLOGO" title="Inventario" sub="Controla productos, lotes y niveles de stock.">
        <button className={btnPrimary} onClick={() => { setModal('producto'); sound('open') }}><Plus size={14} /> Nuevo producto</button>
      </PageHead>

      <div className="mb-6 flex w-full gap-2 overflow-x-auto rounded-xl border border-line bg-white p-2 sm:inline-flex sm:w-auto">
        <button className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-[11px] font-bold md:min-h-0 md:min-w-0 ${tab === 'productos' ? 'bg-sidebar text-white' : 'text-[#475569]'}`} onClick={() => setTab('productos')} aria-pressed={tab === 'productos'}>Productos <i className={`rounded-md px-2 not-italic text-[9px] ${tab === 'productos' ? 'bg-white/20' : 'bg-slate-500/20'}`}>{state.products.length}</i></button>
        <button className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-[11px] font-bold md:min-h-0 md:min-w-0 ${tab === 'proveedores' ? 'bg-sidebar text-white' : 'text-[#475569]'}`} onClick={() => setTab('proveedores')} aria-pressed={tab === 'proveedores'}>Proveedores <i className={`rounded-md px-2 not-italic text-[9px] ${tab === 'proveedores' ? 'bg-white/20' : 'bg-slate-500/20'}`}>{state.providers.length}</i></button>
      </div>

      {tab === 'productos' ? (
        <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center md:p-6">
            <div className="flex h-10 min-h-[44px] min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-white px-4 text-muted focus-within:border-primary md:min-h-0">
              <Search size={15} aria-hidden="true" /><input className="min-h-[44px] min-w-0 flex-1 border-0 bg-transparent text-[13px] placeholder:text-placeholder md:min-h-0" placeholder="Buscar producto…" aria-label="Buscar productos" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="relative w-full sm:w-auto">
              <select className="h-10 min-h-[44px] min-w-[44px] w-full appearance-none rounded-lg border border-line bg-white pr-8 pl-4 text-[13px] transition focus:border-primary sm:min-w-[130px] md:min-h-0" value={estado} onChange={(e) => setEstado(e.target.value)} aria-label="Filtrar por estado de stock">
                <option value="todos">Todos</option><option value="normal">Normal</option><option value="aviso">Aviso</option><option value="critico">Crítico</option>
              </select>
              <ChevronDown size={14} className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-muted" />
            </div>
            <button className={btnGhost} onClick={exportar}><ClipboardList size={14} aria-hidden="true" /> Exportar</button>
          </div>

          {fab && (
            <div className="mx-4 mb-4 inline-flex items-center gap-2 rounded-full bg-[#e8f0ff] px-4 py-2 text-[11px] text-primary-dark md:mx-6">
              Fabricante: <b>{fab}</b>
              <button className="grid min-h-[44px] min-w-[44px] place-items-center border-0 bg-transparent text-inherit md:min-h-0 md:min-w-0" onClick={() => setParams({})} aria-label={`Quitar filtro de fabricante ${fab}`}><X size={12} aria-hidden="true" /></button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs [&_tbody_tr:last-child_td]:border-b-0">
              <thead><tr><th className={thCls}>PRODUCTO</th><th className={thCls}>PRESENTACIÓN · MARCA</th><th className={thCls}>STOCK</th><th className={thCls}>LOTES</th><th className={thCls}>PRÓX. VENC.</th><th className={thCls}>ESTADO</th><th className={thCls} /></tr></thead>
              <tbody>
                {lista.map((p) => (
                  <tr key={p.id} className="cursor-pointer transition-colors hover:bg-[#f8faff]" onClick={() => setDetalle(p.id)} tabIndex={0} role="button" aria-label={`Ver detalle de ${p.nombre}`} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setDetalle(p.id) } }}>
                    <td className={tdCls}><div className="flex items-center gap-4"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#e8f0ff] text-primary"><Package size={13} /></span><strong>{p.nombre}</strong></div></td>
                    <td className={`${tdCls} text-muted`}>{p.presentacion} · {p.fabricante}</td>
                    <td className={tdCls}><strong>{p.stock}</strong> u.</td>
                    <td className={tdCls}>{p.lotes}</td>
                    <td className={`${tdCls} text-primary`}>{fmtDate(p.venc)}</td>
                    <td className={tdCls}><StatusBadge producto={p} /></td>
                    <td className={tdCls}><ChevronRight size={15} className="text-muted" /></td>
                  </tr>
                ))}
                {lista.length === 0 && <tr><td colSpan="7" className="p-8 text-center text-muted">No hay productos con ese filtro.</td></tr>}
              </tbody>
            </table>
          </div>
          <p className="border-t border-line-soft px-6 py-4 text-[11px] text-muted">Mostrando {lista.length} de {state.products.length} productos</p>
        </section>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          <div className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-start md:p-6">
            <div><h3 className="text-base font-semibold">Proveedores</h3><small className="text-muted">Directorio de abastecimiento</small></div>
            <button className={btnGhost} onClick={() => { setModal('proveedor'); sound('open') }}><Plus size={14} /> Agregar proveedor</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs [&_tbody_tr:last-child_td]:border-b-0">
              <thead><tr><th className={thCls}>PROVEEDOR</th><th className={thCls}>DOCUMENTO</th><th className={thCls}>CONTACTO</th><th className={thCls}>CATÁLOGO</th><th className={thCls}>ESTADO</th></tr></thead>
              <tbody>
                {state.providers.map((p) => (
                  <tr key={p.id}>
                    <td className={tdCls}><strong>{p.nombre}</strong></td><td className={tdCls}>RUC {p.ruc}</td><td className={`${tdCls} text-primary`}>{p.contacto}</td>
                    <td className={tdCls}>{p.catalogo} productos</td><td className={tdCls}><strong>{p.estado}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {modal === 'producto' && <ProductoModal onClose={() => setModal(null)} />}
      {modal === 'proveedor' && <ProveedorModal onClose={() => setModal(null)} />}
      {detalleActual && <DetalleModal producto={detalleActual} onClose={() => setDetalle(null)} />}
    </>
  )
}
