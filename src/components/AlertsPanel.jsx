import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Calendar, Package, ChevronRight, Check } from 'lucide-react'
import { useStore } from '../store/StoreContext'

const TIPOS = {
  critico: { label: 'STOCK CRÍTICO', box: 'bg-[#fde8e8] text-danger', text: 'text-red-700', Icon: AlertTriangle },
  vencimiento: { label: 'VENCIMIENTO', box: 'bg-[#fff4de] text-[#92400e]', text: 'text-[#92400e]', Icon: Calendar },
  bajo: { label: 'STOCK BAJO', box: 'bg-[#e8f0ff] text-primary', text: 'text-primary', Icon: Package },
}

export default function AlertsPanel() {
  const { state, dismissAlert } = useStore()
  const nav = useNavigate()
  const alerts = Array.isArray(state.alerts) ? state.alerts : []

  return (
    <aside className="rounded-2xl border border-line bg-white p-4 shadow-card md:p-6">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold">Alertas</h3>
          <small className="text-muted">Requieren tu atención</small>
        </div>
        {alerts.length > 0 && <span className="grid h-6 min-w-6 place-items-center rounded-md bg-danger px-2 text-[10px] font-bold text-white">{alerts.length}</span>}
      </div>

      {alerts.length === 0 && (
        <div className="flex items-center justify-center gap-2 p-4 text-xs text-muted"><Check size={18} /> Todo en orden por ahora.</div>
      )}

      {alerts.map((a) => {
        const { label, box, text, Icon } = TIPOS[a.tipo] || TIPOS.bajo
        return (
          <div className="flex gap-4 border-t border-line-soft py-4" key={a.id}>
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${box}`}><Icon size={16} aria-hidden="true" /></span>
            <div>
              <small className={`text-[8px] font-extrabold tracking-[0.08em] ${text}`}>{label}</small>
              <strong className="my-2 block text-xs">{a.producto}</strong>
              <small className="text-muted">{a.detalle}</small>
              <button className="mt-2 inline-flex min-h-[44px] min-w-[44px] items-center gap-2 text-[10px] font-bold text-primary md:min-h-0 md:min-w-0" onClick={() => dismissAlert(a.id)}>Marcar como atendida</button>
            </div>
          </div>
        )
      })}

      <button className="mt-4 flex h-10 min-h-[44px] min-w-[44px] w-full items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 text-xs font-bold text-ink hover:bg-[#f6f8fd] md:min-h-0 md:min-w-0" onClick={() => nav('/inventario')}>
        Revisar inventario <ChevronRight size={14} />
      </button>
    </aside>
  )
}
