import { LEVELS, stockLevel } from '../utils/format'

export default function StatusBadge({ producto }) {
  const lvl = stockLevel(producto)
  return <span className={`badge ${lvl}`}><i /> {LEVELS[lvl]}</span>
}
