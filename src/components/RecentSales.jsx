import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { money } from '../utils/format'

export default function RecentSales() {
  const { state } = useStore()
  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h3>Ventas recientes</h3>
          <small className="muted">Últimas operaciones registradas hoy</small>
        </div>
        <Link to="/reportes" className="link">Ver historial <ChevronRight size={14} /></Link>
      </div>
      <table className="table">
        <thead>
          <tr><th>HORA</th><th>BOLETA</th><th>PRODUCTOS</th><th>MÉTODO</th><th>TOTAL</th></tr>
        </thead>
        <tbody>
          {state.sales.slice(0, 4).map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.boleta}</td>
              <td>{s.unidades} producto{s.unidades !== 1 ? 's' : ''}</td>
              <td>{s.metodo}</td>
              <td><strong>{money(s.total)}</strong></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
