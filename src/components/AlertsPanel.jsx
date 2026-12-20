import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Calendar, Package, ChevronRight, Check } from 'lucide-react'
import { useStore } from '../store/StoreContext'

const TIPOS = {
  critico: { label: 'STOCK CRÍTICO', color: 'red', Icon: AlertTriangle },
  vencimiento: { label: 'VENCIMIENTO', color: 'yellow', Icon: Calendar },
  bajo: { label: 'STOCK BAJO', color: 'blue', Icon: Package },
}

export default function AlertsPanel() {
  const { state, dismissAlert } = useStore()
  const nav = useNavigate()
  const alerts = state.alerts

  return (
    <aside className="card alerts">
      <div className="card-head">
        <div>
          <h3>Alertas</h3>
          <small className="muted">Requieren tu atención</small>
        </div>
        {alerts.length > 0 && <span className="count">{alerts.length}</span>}
      </div>

      {alerts.length === 0 && (
        <div className="empty"><Check size={18} /> Todo en orden por ahora.</div>
      )}

      {alerts.map((a) => {
        const { label, color, Icon } = TIPOS[a.tipo]
        return (
          <div className="alert-item" key={a.id}>
            <span className={`icon-box ${color}`}><Icon size={16} /></span>
            <div>
              <small className={`tipo ${color}`}>{label}</small>
              <strong>{a.producto}</strong>
              <small className="muted">{a.detalle}</small>
              <button className="link small" onClick={() => dismissAlert(a.id)}>Marcar como atendida</button>
            </div>
          </div>
        )
      })}

      <button className="btn btn-ghost full" onClick={() => nav('/inventario')}>
        Revisar inventario <ChevronRight size={14} />
      </button>
    </aside>
  )
}
