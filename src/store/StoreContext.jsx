import { createContext, useContext, useEffect, useReducer, useState, useCallback } from 'react'
import { initialState } from '../data/seed'
import { stockLevel, nowHM, uid, dayIndex, money, moneyC, r2 } from '../utils/format'
import { playSound, unlockAudio } from '../utils/sound'

const KEY = 'botica_state_v1'
const Ctx = createContext(null)
const ALERT_TYPES = new Set(['critico', 'bajo', 'vencimiento'])

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)
const asObject = (value) => (isObject(value) ? value : {})
const asArray = (value, fallback) => (Array.isArray(value) ? value.filter(isObject) : fallback)
const asNumber = (value, fallback) => {
    const number = Number(value)
    return Number.isFinite(number) ? number : fallback
}
const asText = (value, fallback) => (typeof value === 'string' ? value : fallback)
const asBoolean = (value, fallback) => (typeof value === 'boolean' ? value : fallback)

function normalizeState(raw) {
    if (!isObject(raw)) return initialState

    const base = initialState
    const user = { ...base.user, ...asObject(raw.user) }
    const settings = asObject(raw.settings)
    const negocio = { ...base.settings.negocio, ...asObject(settings.negocio) }
    const caja = asObject(raw.caja)
    const porMetodo = asObject(caja.porMetodo)
    const alerts = Array.isArray(raw.alerts)
        ? raw.alerts.filter((alert) => (
            isObject(alert)
            && alert.id != null
            && ALERT_TYPES.has(alert.tipo)
            && typeof alert.producto === 'string'
        ))
        : base.alerts

    return {
        ...base,
        ...raw,
        auth: raw.auth === true,
        remember: asBoolean(raw.remember, base.remember),
        user: {
            ...user,
            nombre: asText(user.nombre, base.user.nombre),
            primero: asText(user.primero, base.user.primero),
            rol: asText(user.rol, base.user.rol),
        },
        users: asArray(raw.users, base.users),
        products: asArray(raw.products, base.products).filter((product) => product.id != null && typeof product.nombre === 'string'),
        providers: asArray(raw.providers, base.providers),
        manufacturers: asArray(raw.manufacturers, base.manufacturers),
        clients: asArray(raw.clients, base.clients),
        sales: asArray(raw.sales, base.sales),
        alerts,
        boleta: asNumber(raw.boleta, base.boleta),
        sessionSales: asNumber(raw.sessionSales, base.sessionSales),
        caja: {
            ...base.caja,
            ...caja,
            abierta: asBoolean(caja.abierta, base.caja.abierta),
            desde: asText(caja.desde, base.caja.desde),
            inicial: asNumber(caja.inicial, base.caja.inicial),
            ventas: asNumber(caja.ventas, base.caja.ventas),
            ventasTotal: asNumber(caja.ventasTotal, base.caja.ventasTotal),
            ganancia: asNumber(caja.ganancia, base.caja.ganancia),
            porMetodo: Object.fromEntries(
                Object.keys(base.caja.porMetodo).map((metodo) => [
                    metodo,
                    asNumber(porMetodo[metodo], base.caja.porMetodo[metodo]),
                ])
            ),
        },
        weekly: Array.isArray(raw.weekly)
            && raw.weekly.length === base.weekly.length
            && raw.weekly.every((value) => Number.isFinite(Number(value)))
            ? raw.weekly.map(Number)
            : base.weekly,
        audit: asArray(raw.audit, base.audit),
        settings: {
            ...base.settings,
            ...settings,
            aviso: asBoolean(settings.aviso, base.settings.aviso),
            minutos: Math.max(1, asNumber(settings.minutos, base.settings.minutos)),
            visual: asBoolean(settings.visual, base.settings.visual),
            sonido: asBoolean(settings.sonido, base.settings.sonido),
            negocio: {
                ...negocio,
                nombre: asText(negocio.nombre, base.settings.negocio.nombre),
                ruc: asText(negocio.ruc, base.settings.negocio.ruc),
                direccion: asText(negocio.direccion, base.settings.negocio.direccion),
                igv: Math.max(0, asNumber(negocio.igv, base.settings.negocio.igv)),
            },
        },
    }
}

function load() {
    try {
        const raw = localStorage.getItem(KEY)
        return raw ? normalizeState(JSON.parse(raw)) : initialState
    } catch {
        return initialState
    }
}

const audit = (s, a, accion, detalle, valor = '—') => ({
    ...s,
    audit: [{ id: a.id, fecha: `Hoy, ${a.hora}`, usuario: s.user.nombre, accion, detalle, valor }, ...s.audit],
})

const saldo = (c) => c.inicial + Object.values(c.porMetodo).reduce((x, y) => x + y, 0)

function reducer(s, a) {
    switch (a.type) {
        case 'LOGIN':
            return { ...s, auth: true, remember: a.remember, sessionSales: 0 }
        case 'LOGOUT':
            return { ...s, auth: false }

        case 'ADD_PRODUCT': {
            const p = a.producto
            return audit(
                {
                    ...s,
                    products: [...s.products, p],
                    manufacturers: s.manufacturers.map((m) => (m.nombre === p.fabricante ? { ...m, productos: m.productos + 1 } : m)),
                },
                a, 'Producto creado', p.nombre, `${p.stock} u.`
            )
        }
        case 'RESTOCK': {
            const products = s.products.map((p) => (p.id === a.productId ? { ...p, stock: p.stock + a.qty } : p))
            const p = products.find((x) => x.id === a.productId)
            const ok = stockLevel(p) === 'normal'
            return audit(
                { ...s, products, alerts: ok ? s.alerts.filter((x) => !(x.productoId === p.id && x.tipo !== 'vencimiento')) : s.alerts },
                a, 'Stock actualizado', p.nombre, `+${a.qty} u.`
            )
        }
        case 'ADD_CLIENT':
            return audit({ ...s, clients: [...s.clients, a.cliente] }, a, 'Cliente creado', a.cliente.nombre)
        case 'ADD_PROVIDER':
            return audit({ ...s, providers: [...s.providers, a.proveedor] }, a, 'Proveedor creado', a.proveedor.nombre)
        case 'ADD_MANUFACTURER':
            return audit({ ...s, manufacturers: [...s.manufacturers, a.fabricante] }, a, 'Fabricante creado', a.fabricante.nombre)

        case 'SALE': {
            const v = a.venta
            const qty = Object.fromEntries(v.items.map((i) => [i.id, i.qty]))
            const products = s.products.map((p) => (qty[p.id] ? { ...p, stock: p.stock - qty[p.id] } : p))
            let alerts = [...s.alerts]
            products.filter((p) => qty[p.id]).forEach((p) => {
                const lvl = stockLevel(p)
                if (lvl === 'normal') return
                alerts = alerts.filter((x) => !(x.productoId === p.id && x.tipo !== 'vencimiento'))
                alerts.unshift({
                    id: `${a.id}-${p.id}`,
                    tipo: lvl === 'critico' ? 'critico' : 'bajo',
                    productoId: p.id,
                    producto: p.nombre,
                    detalle: `${p.stock} unidades disponibles`,
                })
            })
            const unidades = v.items.reduce((t, i) => t + i.qty, 0)
            const caja = {
                ...s.caja,
                ventas: s.caja.ventas + 1,
                ventasTotal: r2(s.caja.ventasTotal + v.total),
                ganancia: r2(s.caja.ganancia + v.total * 0.25),
                porMetodo: { ...s.caja.porMetodo, [v.metodo]: r2(s.caja.porMetodo[v.metodo] + v.total) },
            }
            return audit(
                {
                    ...s, products, alerts, caja,
                    weekly: s.weekly.map((x, i) => (i === a.dia ? r2(x + v.total) : x)),
                    sales: [{ id: v.id, hora: v.hora, boleta: v.boleta, unidades, metodo: v.metodo, total: v.total }, ...s.sales],
                    boleta: s.boleta + 1,
                    sessionSales: s.sessionSales + 1,
                },
                a, 'Venta registrada', v.boleta, money(v.total)
            )
        }
        case 'DISMISS_ALERT':
            return { ...s, alerts: s.alerts.filter((x) => x.id !== a.alertId) }

        case 'CAJA_CERRAR':
            return audit({ ...s, caja: { ...s.caja, abierta: false } }, a, 'Cierre de caja', 'Turno cerrado', moneyC(saldo(s.caja)))
        case 'CAJA_ABRIR':
            return audit(
                {
                    ...s,
                    caja: {
                        abierta: true, desde: a.hora, inicial: a.inicial, ventas: 0, ventasTotal: 0, ganancia: 0,
                        porMetodo: { Efectivo: 0, Yape: 0, Plin: 0, Tarjeta: 0 },
                    },
                },
                a, 'Apertura de caja', 'Nuevo turno', moneyC(a.inicial)
            )
        case 'CAJA_MOV': {
            const signo = a.tipo === 'Ingreso' ? 1 : -1
            return audit(
                { ...s, caja: { ...s.caja, porMetodo: { ...s.caja.porMetodo, [a.metodo]: r2(Math.max(0, s.caja.porMetodo[a.metodo] + signo * a.monto)) } } },
                a, `Movimiento de caja (${a.tipo.toLowerCase()})`, a.metodo, `${signo > 0 ? '+' : '-'}${money(a.monto)}`
            )
        }
        case 'SETTINGS':
            return audit({ ...s, settings: a.settings }, a, 'Ajustes guardados', 'Configuración')
        case 'LOG':
            return audit(s, a, a.accion, a.detalle, a.valor)
        case 'RESET':
            return { ...initialState, auth: true, remember: s.remember }
        default:
            return s
    }
}

export function StoreProvider({ children }) {
    const [state, dispatch] = useReducer(reducer, undefined, load)
    const [toast, setToast] = useState(null)

    useEffect(() => {
        try {
            localStorage.setItem(KEY, JSON.stringify(state.remember ? state : { ...state, auth: false }))
        } catch { /* almacenamiento lleno o bloqueado */ }
    }, [state])

    useEffect(() => {
        if (state.settings?.sonido === false) return
        const unlock = () => unlockAudio()
        window.addEventListener('pointerdown', unlock, { once: true, passive: true })
        window.addEventListener('keydown', unlock, { once: true })
        return () => {
            window.removeEventListener('pointerdown', unlock)
            window.removeEventListener('keydown', unlock)
        }
    }, [state.settings?.sonido])

    const sound = useCallback((type = 'tap', enabled = state.settings?.sonido !== false) => {
        if (enabled) playSound(type)
    }, [state.settings?.sonido])

    const notify = useCallback((t) => {
        const { silencio = false, ...rest } = t || {}
        const next = { id: uid(), tipo: 'ok', ...rest }
        setToast(next)
        if (silencio || state.settings?.sonido === false) return
        if (next.tipo === 'warn') playSound('warning')
        else if (next.tipo === 'error') playSound('error')
        else playSound('success')
    }, [state.settings?.sonido])
    const closeToast = useCallback(() => setToast(null), [])
    const act = (type, payload = {}) => dispatch({ type, id: uid(), hora: nowHM(), ...payload })

    const api = {
        state, toast, notify, closeToast, sound,
        login: (remember) => act('LOGIN', { remember }),
        logout: () => { act('LOGOUT'); sound('close') },
        addProduct: (producto) => act('ADD_PRODUCT', { producto: { ...producto, id: uid() } }),
        restock: (productId, qty) => act('RESTOCK', { productId, qty }),
        addClient: (cliente) => act('ADD_CLIENT', { cliente: { ...cliente, id: uid(), compras: 0, total: 0 } }),
        addProvider: (proveedor) => act('ADD_PROVIDER', { proveedor: { ...proveedor, id: uid(), catalogo: 0, estado: 'Activo' } }),
        addManufacturer: (fabricante) => act('ADD_MANUFACTURER', { fabricante: { ...fabricante, id: uid(), productos: 0 } }),
        completeSale: (venta) => { act('SALE', { venta, dia: dayIndex() }); sound('sale') },
        dismissAlert: (alertId) => { act('DISMISS_ALERT', { alertId }); sound('tap') },
        cerrarCaja: () => act('CAJA_CERRAR'),
        abrirCaja: (inicial) => act('CAJA_ABRIR', { inicial }),
        movimiento: (tipo, metodo, monto) => act('CAJA_MOV', { tipo, metodo, monto }),
        saveSettings: (settings) => act('SETTINGS', { settings }),
        log: (accion, detalle, valor) => act('LOG', { accion, detalle, valor }),
        resetDemo: () => act('RESET'),
    }
    return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)
export { saldo }
