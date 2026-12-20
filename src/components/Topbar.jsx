import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Bell, ChevronDown, LogOut } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { initials } from '../utils/format'

const TITLES = {
  '/': 'Inicio', '/nueva-venta': 'Nueva venta', '/inventario': 'Inventario', '/clientes': 'Clientes',
  '/fabricantes': 'Fabricantes', '/reportes': 'Reportes', '/caja': 'Caja', '/auditoria': 'Auditoría', '/ajustes': 'Ajustes',
}

export default function Topbar() {
  const { state, logout } = useStore()
  const { pathname } = useLocation()
  const nav = useNavigate()
  const [open, setOpen] = useState(false)
  const { user, caja, alerts } = state

  return (
    <header className="topbar">
      <div className="breadcrumb">
        Botica Salud <span>›</span> <strong>{TITLES[pathname] || ''}</strong>
      </div>

      <div className="topbar-right">
        <Link to="/caja" className={`badge-caja ${caja.abierta ? '' : 'closed'}`}>
          <i /> {caja.abierta ? 'CAJA ABIERTA' : 'CAJA CERRADA'}
        </Link>

        <button className="icon-btn" onClick={() => nav('/')} aria-label="Alertas">
          <Bell size={18} />
          {alerts.length > 0 && <i className="dot">{alerts.length}</i>}
        </button>

        <div className="user-wrap">
          <button className="user-mini" onClick={() => setOpen((o) => !o)}>
            <span className="avatar sm">{initials(user.nombre)}</span>
            <div>
              <strong>{user.nombre}</strong>
              <small>{user.rol}</small>
            </div>
            <ChevronDown size={14} />
          </button>
          {open && (
            <>
              <div className="backdrop" onClick={() => setOpen(false)} />
              <div className="dropdown">
                <button onClick={() => { setOpen(false); logout(); nav('/login') }}>
                  <LogOut size={14} /> Cerrar sesión
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
