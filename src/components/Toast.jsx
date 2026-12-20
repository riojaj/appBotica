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
    <div className="toast" role="status">
      <span className={`toast-ico ${toast.tipo}`}><Icon size={14} /></span>
      <div>
        <strong>{toast.titulo}</strong>
        {toast.texto && <p>{toast.texto}</p>}
      </div>
      <button className="x-btn plain" onClick={closeToast} aria-label="Cerrar"><X size={14} /></button>
    </div>
  )
}
