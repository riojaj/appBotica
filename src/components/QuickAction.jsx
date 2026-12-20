import { ChevronRight } from 'lucide-react'

export default function QuickAction({ icon: Icon, title, sub, onClick }) {
  return (
    <button className="card quick" onClick={onClick}>
      <span className="icon-box blue"><Icon size={16} /></span>
      <div>
        <strong>{title}</strong>
        <small className="muted">{sub}</small>
      </div>
      <ChevronRight size={16} className="chev" />
    </button>
  )
}
