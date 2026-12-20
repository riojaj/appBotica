export default function StatCard({ icon: Icon, tone, label, value, sub, subClass }) {
  return (
    <div className="card stat">
      <span className={`icon-box ${tone}`}><Icon size={18} /></span>
      <div>
        <p className="label">{label}</p>
        <strong className="stat-value">{value}</strong>
        <small className={subClass || 'muted'}>{sub}</small>
      </div>
    </div>
  )
}
