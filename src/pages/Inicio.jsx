import { useNavigate } from 'react-router-dom'
import { DollarSign, FileText, AlertTriangle, BarChart3, ShoppingCart, Package, Plus } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { money, stockLevel, greeting } from '../utils/format'
import PageHead from '../components/PageHead'
import StatCard from '../components/StatCard'
import QuickAction from '../components/QuickAction'
import RecentSales from '../components/RecentSales'
import AlertsPanel from '../components/AlertsPanel'
import WeeklyChart from '../components/WeeklyChart'

export default function Inicio() {
  const { state } = useStore()
  const nav = useNavigate()
  const { caja, products, sessionSales, user } = state

  const criticos = products.filter((p) => stockLevel(p) === 'critico').length
  const ticket = caja.ventas ? caja.ventasTotal / caja.ventas : 0
  const margen = caja.ventasTotal ? Math.round((caja.ganancia / caja.ventasTotal) * 100) : 0
  const fecha = new Date().toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()

  return (
    <>
      <PageHead eyebrow={fecha} title={`${greeting()}, ${user.primero}`} sub="Aquí tienes el resumen de tu botica hoy.">
        <button className="btn btn-primary" onClick={() => nav('/nueva-venta')}><Plus size={14} /> Nueva venta</button>
      </PageHead>

      <div className="dashboard">
        <div className="col-main">
          <div className="stats">
            <StatCard icon={DollarSign} tone="green" label="VENTAS DEL DÍA" value={money(caja.ventasTotal)} sub={`${sessionSales} nuevas en esta sesión`} />
            <StatCard icon={FileText} tone="blue" label="N° DE VENTAS" value={caja.ventas} sub={`Ticket prom. ${money(ticket)}`} />
            <StatCard icon={AlertTriangle} tone="yellow" label="STOCK CRÍTICO" value={criticos} sub="Productos con stock crítico" />
            <StatCard icon={BarChart3} tone="purple" label="GANANCIA DEL DÍA" value={money(caja.ganancia)} sub={`Margen ${margen}%`} subClass="green-text" />
          </div>

          <div className="quick-row">
            <QuickAction icon={ShoppingCart} title="Nueva venta" sub="Registra una venta" onClick={() => nav('/nueva-venta')} />
            <QuickAction icon={Package} title="Ver inventario" sub="Consulta el stock" onClick={() => nav('/inventario')} />
            <QuickAction icon={FileText} title="Generar reporte" sub="Revisa tus resultados" onClick={() => nav('/reportes')} />
          </div>

          <RecentSales />
          <WeeklyChart />
        </div>
        <AlertsPanel />
      </div>
    </>
  )
}
