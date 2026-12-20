import { useEffect } from 'react'
import { Check, AlertTriangle, X } from 'lucide-react'
import { useStore } from '../store/StoreContext'

export default function Toast() {
  const { toast, closeToast } = useStore()

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(closeToast, 4500)
    return () => clearTimeout(t)
  }, [toast, closeToast])

  if (!toast) return null
  const Icon = toast.tipo === 'ok' ? Check : AlertTriangle
  return (
    <div className="fixed inset-x-4 bottom-24 z-[200] flex max-w-sm animate-pop items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-[0_12px_32px_rgba(15,23,42,0.18)] sm:inset-x-auto sm:right-6 md:right-6 md:bottom-6 print:hidden" role="status">
      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${toast.tipo === 'ok' ? 'bg-[#dff5e7] text-success' : 'bg-[#fff0cf] text-[#92400e]'}`}><Icon size={14} aria-hidden="true" /></span>
      <div className="min-w-0 flex-1">
        <strong className="block text-[13px]">{toast.titulo}</strong>
        {toast.texto && <p className="text-xs text-muted">{toast.texto}</p>}
      </div>
      <button className="grid h-8 w-8 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-lg border-0 bg-transparent text-[#475569] md:min-h-0 md:min-w-0" onClick={closeToast} aria-label="Cerrar notificación"><X size={14} aria-hidden="true" /></button>
    </div>
  )
}
