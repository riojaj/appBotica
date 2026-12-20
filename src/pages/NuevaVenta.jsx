import { useEffect, useMemo, useState } from 'react'
import { Search, Package, Plus, Minus, Trash2, ShoppingCart, ChevronRight, ShieldCheck, Banknote, Smartphone, CreditCard, Check, Download, FileText, Sparkles } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { METODOS } from '../data/seed'
import { money, nowHM, r2, download, beep } from '../utils/format'
import PageHead from '../components/PageHead'
import Modal from '../components/Modal'
import Stepper from '../components/Stepper'
import StatusBadge from '../components/StatusBadge'

const ICONOS = { Efectivo: Banknote, Yape: Smartphone, Plin: Smartphone, Tarjeta: CreditCard }

export default function NuevaVenta() {
  const { state, notify, completeSale } = useStore()
  const { products, caja, boleta, settings } = state

  const [q, setQ] = useState('')
  const [soloDisp, setSoloDisp] = useState(true)
  const [codigoOpen, setCodigoOpen] = useState(false)
  const [codigo, setCodigo] = useState('')
  const [cart, setCart] = useState([]) // [{ id, qty }]
  const [paso, setPaso] = useState(0) // 0 productos · 1 cobro · 2 comprobante
  const [metodo, setMetodo] = useState('Efectivo')
  const [recibido, setRecibido] = useState('')
  const [errorCobro, setErrorCobro] = useState('')
  const [recibo, setRecibo] = useState(null)

  const numeroBoleta = `B001-${String(boleta).padStart(6, '0')}`

  const lines = cart
    .map((c) => ({ ...products.find((p) => p.id === c.id), qty: c.qty }))
    .filter((l) => l.id)
  const total = r2(lines.reduce((t, l) => t + l.precio * l.qty, 0))
  const unidades = lines.reduce((t, l) => t + l.qty, 0)
  const base = r2(total / (1 + settings.negocio.igv / 100))
  const igv = r2(total - base)

  const lista = useMemo(() => {
    const t = q.trim().toLowerCase()
    return products.filter((p) => {
      if (soloDisp && p.stock <= 0) return false
      if (!t) return true
      return [p.nombre, p.fabricante, p.codigo, p.barras].some((x) => x.toLowerCase().includes(t))
    })
  }, [products, q, soloDisp])

  // Aviso de venta pendiente (configurable en Ajustes)
  useEffect(() => {
    if (!settings.aviso || cart.length === 0 || paso === 2) return
    const t = setTimeout(() => {
      if (settings.visual) notify({ tipo: 'warn', titulo: 'Tienes una venta sin finalizar...', texto: 'Hay productos en el carrito esperando el cobro.' })
      if (settings.sonido) beep()
    }, settings.minutos * 60000)
    return () => clearTimeout(t)
  }, [cart, paso, settings, notify])

  const enCarrito = (id) => cart.find((c) => c.id === id)?.qty || 0

  const agregar = (p) => {
    if (enCarrito(p.id) >= p.stock) return notify({ tipo: 'warn', titulo: 'Stock insuficiente', texto: `Solo hay ${p.stock} unidades de ${p.nombre}.` })
    setCart((c) => (c.some((x) => x.id === p.id) ? c.map((x) => (x.id === p.id ? { ...x, qty: x.qty + 1 } : x)) : [...c, { id: p.id, qty: 1 }]))
  }
  const cambiar = (p, delta) => {
    const n = enCarrito(p.id) + delta
    if (n > p.stock) return notify({ tipo: 'warn', titulo: 'Stock insuficiente', texto: `Solo hay ${p.stock} unidades.` })
    if (n < 1) return quitar(p.id)
    setCart((c) => c.map((x) => (x.id === p.id ? { ...x, qty: n } : x)))
  }
  const quitar = (id) => setCart((c) => c.filter((x) => x.id !== id))

  const porCodigo = (e) => {
    e.preventDefault()
    const t = codigo.trim().toLowerCase()
    const p = products.find((x) => x.codigo.toLowerCase() === t || x.barras === t)
    if (!p) return notify({ tipo: 'warn', titulo: 'Código no encontrado', texto: 'Revisa el código DIGEMID o de barras.' })
    agregar(p)
    setCodigo('')
  }

  const cobrar = () => {
    if (!caja.abierta) return notify({ tipo: 'warn', titulo: 'La caja está cerrada', texto: 'Abre la caja desde el módulo Caja para vender.' })
    if (!lines.length) return
    setErrorCobro('')
    setRecibido('')
    setMetodo('Efectivo')
    setPaso(1)
  }

  const confirmar = () => {
    let rec = total
    if (metodo === 'Efectivo') {
      rec = parseFloat(recibido)
      if (Number.isNaN(rec) || rec < total) return setErrorCobro(`El monto recibido debe ser al menos ${money(total)}.`)
    }
    const venta = {
      id: Date.now(), boleta: numeroBoleta, hora: nowHM(), metodo, total, recibido: rec, vuelto: r2(rec - total),
      items: lines.map((l) => ({ id: l.id, nombre: l.nombre, fabricante: l.fabricante, precio: l.precio, qty: l.qty })),
    }
    completeSale(venta)
    setRecibo(venta)
    setPaso(2)
  }

  const nueva = () => {
    setCart([]); setRecibo(null); setRecibido(''); setErrorCobro(''); setPaso(0)
  }

  const bajarBoleta = () => {
    const l = recibo
    const txt = [
      `${settings.negocio.nombre} · RUC ${settings.negocio.ruc}`,
      settings.negocio.direccion,
      '--------------------------------',
      `BOLETA ${l.boleta}   ${l.hora}`,
      ...l.items.map((i) => `${i.qty} x ${i.nombre}  ${money(i.precio * i.qty)}`),
      '--------------------------------',
      `TOTAL: ${money(l.total)}`,
      `Pago: ${l.metodo}`,
      l.metodo === 'Efectivo' ? `Recibido: ${money(l.recibido)}  Vuelto: ${money(l.vuelto)}` : '',
      '',
      'Comprobante de demostración · Sin validez fiscal',
    ].join('\n')
    download(`boleta-${l.boleta}.txt`, txt)
  }

  return (
    <>
      <PageHead eyebrow="VENTAS" title="Nueva venta" sub="Agrega los productos, confirma el cobro y descarga la boleta.">
        <div className="boleta-box"><small>Boleta</small><strong>{numeroBoleta}</strong></div>
      </PageHead>

      <div className="card steps-card"><Stepper current={paso} /></div>

      {!caja.abierta && (
        <div className="banner warn">La caja está cerrada. Abre la caja en el módulo Caja para registrar ventas.</div>
      )}

      <div className="sale-grid">
        <div>
          <div className="search-row">
            <div className="search">
              <Search size={15} />
              <input placeholder="Busca por nombre, marca o código…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <button className="btn btn-ghost" onClick={() => setCodigoOpen((o) => !o)}><Package size={14} /> Ingresar código</button>
          </div>

          {codigoOpen && (
            <form className="code-row" onSubmit={porCodigo}>
              <input className="input" autoFocus placeholder="Código DIGEMID o de barras (Enter para agregar)" value={codigo} onChange={(e) => setCodigo(e.target.value)} />
              <button className="btn btn-primary">Agregar</button>
            </form>
          )}

          <div className="list-head">
            <div>
              <strong>Productos frecuentes</strong>
              <small className="muted">{lista.length} productos encontrados</small>
            </div>
            <button className="link small" onClick={() => setSoloDisp((s) => !s)}>{soloDisp ? 'Solo disponibles' : 'Mostrar todos'}</button>
          </div>

          <div className="prod-list">
            {lista.map((p) => (
              <div className="card prod" key={p.id}>
                <span className="icon-box blue lg"><Package size={18} /></span>
                <div className="prod-info">
                  <strong>{p.nombre}</strong>
                  <small className="muted">{p.presentacion} · {p.fabricante}</small>
                  <StatusBadge producto={p} />
                  <small>Stock: <b>{p.stock} u.</b></small>
                </div>
                <div className="prod-buy">
                  <strong>{money(p.precio)}</strong>
                  <button className="btn btn-ghost sm" disabled={p.stock <= enCarrito(p.id)} onClick={() => agregar(p)}>
                    <Plus size={13} /> Agregar
                  </button>
                </div>
              </div>
            ))}
            {lista.length === 0 && <div className="card empty">No se encontraron productos.</div>}
          </div>
        </div>

        <aside className="card cart">
          <div className="cart-head">
            <ShoppingCart size={16} />
            <div>
              <strong>Venta en curso</strong>
              <small className="muted">{unidades} unidad{unidades !== 1 ? 'es' : ''}</small>
            </div>
            {lines.length > 0 && <button className="link danger" onClick={() => setCart([])}>Vaciar</button>}
          </div>

          {lines.length === 0 && <div className="empty">Agrega productos para iniciar la venta.</div>}

          {lines.map((l) => (
            <div className="cart-item" key={l.id}>
              <div className="row-between">
                <div>
                  <strong>{l.nombre}</strong>
                  <small className="muted">{l.fabricante} · {money(l.precio)} c/u</small>
                </div>
                <button className="icon-plain" onClick={() => quitar(l.id)} aria-label="Quitar"><Trash2 size={14} /></button>
              </div>
              <div className="row-between">
                <div className="qty">
                  <button onClick={() => cambiar(l, -1)}><Minus size={12} /></button>
                  <span>{l.qty}</span>
                  <button onClick={() => cambiar(l, 1)}><Plus size={12} /></button>
                </div>
                <strong>{money(l.precio * l.qty)}</strong>
              </div>
            </div>
          ))}

          <div className="totals">
            <div><span>Subtotal</span><span>{money(base)}</span></div>
            <div><span>IGV incluido</span><span>{money(igv)}</span></div>
            <div className="grand"><span>Total</span><span>{money(total)}</span></div>
          </div>
          <button className="btn btn-primary full lg" disabled={!lines.length} onClick={cobrar}>
            Cobrar {money(total)} <ChevronRight size={14} />
          </button>
          <p className="secure"><ShieldCheck size={12} /> Cobro de demostración y boleta descargable</p>
        </aside>
      </div>

      {paso === 1 && (
        <Modal title="Confirmar el cobro" subtitle={`Boleta ${numeroBoleta} · Cobro de demostración`} onClose={() => setPaso(0)} width={460}>
          <Stepper current={1} />
          <div className="pay-total"><span>Total a cobrar</span><strong>{money(total)}</strong></div>

          <p className="mini-title">Método de pago</p>
          <div className="pay-grid">
            {METODOS.map((m) => {
              const Icon = ICONOS[m]
              return (
                <button key={m} className={`pay ${metodo === m ? 'on' : ''}`} onClick={() => { setMetodo(m); setErrorCobro('') }}>
                  <Icon size={14} /> <span>{m}</span> {metodo === m && <Check size={14} className="tick" />}
                </button>
              )
            })}
          </div>

          {metodo === 'Efectivo' ? (
            <>
              <label className="field">
                <span>Monto recibido</span>
                <input className="input" type="number" min="0" step="0.10" placeholder="0.00" value={recibido} autoFocus onChange={(e) => { setRecibido(e.target.value); setErrorCobro('') }} />
              </label>
              <p className="pay-msg">
                {recibido && parseFloat(recibido) >= total
                  ? <>Vuelto: <b>{money(parseFloat(recibido) - total)}</b></>
                  : 'Ingresa el efectivo recibido para calcular el vuelto.'}
              </p>
            </>
          ) : (
            <p className="pay-msg">Confirma cuando el cliente haya completado el pago con {metodo}.</p>
          )}
          {errorCobro && <p className="form-error">{errorCobro}</p>}

          <div className="modal-actions split">
            <button className="btn btn-ghost" onClick={() => setPaso(0)}>Volver al carrito</button>
            <button className="btn btn-primary" onClick={confirmar}>Confirmar cobro <ChevronRight size={14} /></button>
          </div>
        </Modal>
      )}

      {paso === 2 && recibo && (
        <Modal title="Comprobante listo" subtitle="Venta de demostración · Sin validez fiscal" onClose={nueva} width={440}>
          <Stepper current={2} />
          <div className="success">
            <span className="success-ico"><Check size={22} /><Sparkles size={12} className="spark" /></span>
            <strong>¡Buen trabajo, {state.user.primero}!</strong>
            <p>La venta quedó registrada y el inventario se actualizó.</p>
          </div>

          <div className="receipt">
            <div className="row-between head">
              <span><FileText size={13} /> {recibo.boleta}</span>
              <strong>{recibo.metodo}</strong>
            </div>
            {recibo.items.map((i) => (
              <div className="row-between" key={i.id}>
                <span>{i.qty} × {i.nombre}</span>
                <span>{money(i.precio * i.qty)}</span>
              </div>
            ))}
            <div className="row-between total">
              <strong>Total pagado</strong>
              <div className="right">
                <strong>{money(recibo.total)}</strong>
                <small>Vuelto: {money(recibo.vuelto)}</small>
              </div>
            </div>
          </div>

          <div className="modal-actions split">
            <button className="btn btn-ghost" onClick={bajarBoleta}><Download size={14} /> Descargar boleta</button>
            <button className="btn btn-primary" onClick={nueva}>Nueva venta <ChevronRight size={14} /></button>
          </div>
        </Modal>
      )}
    </>
  )
}
