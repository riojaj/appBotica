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
      <form onSubmit={guardar} className="form-grid">
        <div className="span2"><Field label="Nombre del producto" error={err.nombre}><input className="input" placeholder="Ej. Paracetamol 500 mg" value={f.nombre} onChange={set('nombre')} /></Field></div>
        <Field label="Código DIGEMID"><input className="input" placeholder="DIG-0000" value={f.codigo} onChange={set('codigo')} /></Field>
        <Field label="Código de barras"><input className="input" placeholder="7750000000000" value={f.barras} onChange={set('barras')} /></Field>
        <Field label="Categoría">
          <select className="input" value={f.categoria} onChange={set('categoria')}>
            <option value="">Seleccionar</option>
            {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Fabricante" error={err.fabricante}>
          <select className="input" value={f.fabricante} onChange={set('fabricante')}>
            <option value="">Seleccionar</option>
            {state.manufacturers.map((m) => <option key={m.id}>{m.nombre}</option>)}
          </select>
        </Field>
        <Field label="Presentación"><input className="input" placeholder="Caja x 100" value={f.presentacion} onChange={set('presentacion')} /></Field>
        <Field label="Lote"><input className="input" placeholder="L-0000" value={f.lote} onChange={set('lote')} /></Field>
        <Field label="Stock inicial" error={err.stock}><input className="input" type="number" min="0" placeholder="0" value={f.stock} onChange={set('stock')} /></Field>
        <Field label="Precio de venta" error={err.precio}><input className="input" type="number" min="0" step="0.10" placeholder="S/ 0.00" value={f.precio} onChange={set('precio')} /></Field>
        <Field label="Fecha de vencimiento"><input className="input" type="date" value={f.venc} onChange={set('venc')} /></Field>
        <Field label="Stock mínimo"><input className="input" type="number" min="0" value={f.min} onChange={set('min')} /></Field>
        <div className="modal-actions span2">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary">Guardar</button>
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
      <div className="detail">
        {filas.map(([k, v]) => <div key={k}><span>{k}</span><strong>{v}</strong></div>)}
      </div>
      <form onSubmit={reponer} className="restock">
        <Field label="Reponer stock (unidades)"><input className="input" type="number" min="1" placeholder="Ej. 24" value={qty} onChange={(e) => setQty(e.target.value)} /></Field>
        <button className="btn btn-primary">Agregar</button>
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
      <form onSubmit={guardar} className="form-grid">
        <div className="span2"><Field label="Razón social"><input className="input" value={f.nombre} onChange={set('nombre')} /></Field></div>
        <Field label="RUC"><input className="input" maxLength={11} value={f.ruc} onChange={set('ruc')} /></Field>
        <Field label="Contacto"><input className="input" value={f.contacto} onChange={set('contacto')} /></Field>
        <div className="modal-actions span2">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary">Guardar</button>
        </div>
      </form>
    </Modal>
  )
}

export default function Inventario() {
  const { state } = useStore()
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
        <button className="btn btn-primary" onClick={() => setModal('producto')}><Plus size={14} /> Nuevo producto</button>
      </PageHead>

      <div className="tabs">
        <button className={tab === 'productos' ? 'on' : ''} onClick={() => setTab('productos')}>Productos <i>{state.products.length}</i></button>
        <button className={tab === 'proveedores' ? 'on' : ''} onClick={() => setTab('proveedores')}>Proveedores <i>{state.providers.length}</i></button>
      </div>

      {tab === 'productos' ? (
        <section className="card flush">
          <div className="toolbar">
            <div className="search grow"><Search size={15} /><input placeholder="Buscar producto…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <div className="select-wrap">
              <select className="input" value={estado} onChange={(e) => setEstado(e.target.value)}>
                <option value="todos">Todos</option><option value="normal">Normal</option><option value="aviso">Aviso</option><option value="critico">Crítico</option>
              </select>
              <ChevronDown size={14} />
            </div>
            <button className="btn btn-ghost" onClick={exportar}><ClipboardList size={14} /> Exportar</button>
          </div>

          {fab && (
            <div className="filter-chip">Fabricante: <b>{fab}</b>
              <button onClick={() => setParams({})} aria-label="Quitar filtro"><X size={12} /></button>
            </div>
          )}

          <div className="table-scroll">
            <table className="table spaced">
              <thead><tr><th>PRODUCTO</th><th>PRESENTACIÓN · MARCA</th><th>STOCK</th><th>LOTES</th><th>PRÓX. VENC.</th><th>ESTADO</th><th /></tr></thead>
              <tbody>
                {lista.map((p) => (
                  <tr key={p.id} className="clickable" onClick={() => setDetalle(p.id)}>
                    <td><div className="cell-prod"><span className="icon-box blue sm"><Package size={13} /></span><strong>{p.nombre}</strong></div></td>
                    <td className="muted-cell">{p.presentacion} · {p.fabricante}</td>
                    <td><strong>{p.stock}</strong> u.</td>
                    <td>{p.lotes}</td>
                    <td className="blue-cell">{fmtDate(p.venc)}</td>
                    <td><StatusBadge producto={p} /></td>
                    <td><ChevronRight size={15} className="chev" /></td>
                  </tr>
                ))}
                {lista.length === 0 && <tr><td colSpan="7" className="empty-cell">No hay productos con ese filtro.</td></tr>}
              </tbody>
            </table>
          </div>
          <p className="foot-note">Mostrando {lista.length} de {state.products.length} productos</p>
        </section>
      ) : (
        <section className="card flush">
          <div className="card-head padded">
            <div><h3>Proveedores</h3><small className="muted">Directorio de abastecimiento</small></div>
            <button className="btn btn-ghost" onClick={() => setModal('proveedor')}><Plus size={14} /> Agregar proveedor</button>
          </div>
          <div className="table-scroll">
            <table className="table spaced">
              <thead><tr><th>PROVEEDOR</th><th>DOCUMENTO</th><th>CONTACTO</th><th>CATÁLOGO</th><th>ESTADO</th></tr></thead>
              <tbody>
                {state.providers.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.nombre}</strong></td><td>RUC {p.ruc}</td><td className="blue-cell">{p.contacto}</td>
                    <td>{p.catalogo} productos</td><td><strong>{p.estado}</strong></td>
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
