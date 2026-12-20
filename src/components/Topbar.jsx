import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Bell, ChevronDown, LogOut, Menu } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { initials } from '../utils/format'

const TITLES = {
  '/': 'Inicio', '/nueva-venta': 'Nueva venta', '/inventario': 'Inventario', '/clientes': 'Clientes',
  '/fabricantes': 'Fabricantes', '/reportes': 'Reportes', '/caja': 'Caja', '/auditoria': 'Auditoría', '/ajustes': 'Ajustes',
}

export default function Topbar({ menuOpen, onMenu }) {
  const { state, logout } = useStore()
  const { pathname } = useLocation()
  const nav = useNavigate()
  const [open, setOpen] = useState(false)
  const user = state.user || {}
  const caja = state.caja || {}
  const alerts = Array.isArray(state.alerts) ? state.alerts : []
  const userName = user.nombre || 'Usuario'
  const userRole = user.rol || ''

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-line bg-white px-4 sm:gap-4 md:px-6 lg:px-8 print:hidden">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
        <button type="button" className="grid min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-lg border border-line bg-white text-muted md:hidden" onClick={onMenu} aria-label="Abrir menú" aria-expanded={menuOpen} aria-controls="sidebar">
          <Menu size={20} aria-hidden="true" />
        </button>
        <div className="min-w-0 truncate text-xs text-muted">
          <span className="hidden sm:inline">Botica Salud <span className="mx-2">›</span> </span>
          <strong className="text-ink">{TITLES[pathname] || ''}</strong>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <Link to="/caja" aria-label={caja.abierta ? 'Caja abierta' : 'Caja cerrada'} className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border px-3 py-2 text-[10px] font-bold tracking-[0.04em] sm:px-4 ${caja.abierta ? 'border-[#c9ecd6] bg-[#e8f7ee] text-success' : 'border-[#f9cccc] bg-[#fdecec] text-red-700'}`}>
          <i aria-hidden="true" className="h-2 w-2 rounded-full bg-current" />
          <span className="sm:hidden">{caja.abierta ? 'Abierta' : 'Cerrada'}</span>
          <span className="hidden sm:inline">{caja.abierta ? 'CAJA ABIERTA' : 'CAJA CERRADA'}</span>
        </Link>

        <button className="relative grid h-10 w-10 min-h-[44px] min-w-[44px] place-items-center rounded-lg border border-line bg-white text-muted md:min-h-0 md:min-w-0" onClick={() => nav('/')} aria-label={alerts.length > 0 ? `Ver alertas, ${alerts.length} pendientes` : 'Ver alertas'}>
          <Bell size={18} aria-hidden="true" />
          {alerts.length > 0 && <i aria-hidden="true" className="absolute -top-2 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-danger px-2 text-[9px] font-bold not-italic text-white">{alerts.length}</i>}
        </button>

        <div className="relative">
          <button className="flex min-h-[44px] min-w-[44px] items-center gap-2 border-0 bg-transparent text-left text-xs md:min-h-0 md:min-w-0" onClick={() => setOpen((o) => !o)} aria-label={`Menú de ${userName}`} aria-expanded={open} aria-haspopup="menu">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e6eeff] text-[10px] font-bold text-primary-dark">{initials(userName)}</span>
            <div className="hidden sm:block">
              <strong>{userName}</strong>
              <small className="text-muted">{userRole}</small>
            </div>
            <ChevronDown size={14} aria-hidden="true" className="hidden sm:block" />
          </button>
          {open && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} aria-hidden="true" />
              <div className="absolute top-12 right-0 z-40 min-w-[170px] rounded-xl border border-line bg-white p-2 shadow-card" role="menu">
                <button className="flex min-h-[44px] min-w-[44px] w-full items-center gap-2 rounded-lg px-4 py-2 text-xs text-red-700 hover:bg-[#fdecec] md:min-h-0" onClick={() => { setOpen(false); logout(); nav('/login') }} role="menuitem">
                  <LogOut size={14} aria-hidden="true" /> Cerrar sesión
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
