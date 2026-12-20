import { NavLink, useNavigate } from 'react-router-dom'
import { Plus, Home, ShoppingCart, Package, Users, Building2, FileText, Wallet, ShieldCheck, Settings, LogOut } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { initials } from '../utils/format'

const principal = [
  ['/', 'Inicio', Home],
  ['/nueva-venta', 'Nueva venta', ShoppingCart],
  ['/inventario', 'Inventario', Package],
  ['/clientes', 'Clientes', Users],
  ['/fabricantes', 'Fabricantes', Building2],
  ['/reportes', 'Reportes', FileText],
]
const admin = [
  ['/caja', 'Caja', Wallet],
  ['/auditoria', 'Auditoría', ShieldCheck],
  ['/ajustes', 'Ajustes', Settings],
]

function Group({ title, items }) {
  return (
    <>
      <p className="nav-title">{title}</p>
      {items.map(([to, label, Icon]) => (
        <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Icon size={16} />
          <span>{label}</span>
        </NavLink>
      ))}
    </>
  )
}

export default function Sidebar() {
  const { state, logout } = useStore()
  const nav = useNavigate()
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-logo"><Plus size={18} /></span>
        <strong>Botica Salud</strong>
      </div>

      <div className="user-card">
        <span className="avatar">{initials(state.user.nombre)}</span>
        <div>
          <strong>{state.user.nombre}</strong>
          <small>{state.user.rol}</small>
        </div>
      </div>

      <nav>
        <Group title="MENÚ PRINCIPAL" items={principal} />
        <Group title="ADMINISTRACIÓN" items={admin} />
      </nav>

      <button className="nav-item logout" onClick={() => { logout(); nav('/login') }}>
        <LogOut size={16} />
        <span>Cerrar sesión</span>
      </button>
    </aside>
  )
}
