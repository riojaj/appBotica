import { useMemo, useState } from 'react'
import { Search, ChevronDown } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import PageHead from '../components/PageHead'

export default function Auditoria() {
  const { state } = useStore()
  const [q, setQ] = useState('')
  const [user, setUser] = useState('todos')

  const usuarios = [...new Set(state.audit.map((a) => a.usuario))]
  const lista = useMemo(() => {
    const t = q.trim().toLowerCase()
    return state.audit.filter((a) => (user === 'todos' || a.usuario === user) && (!t || [a.accion, a.detalle, a.usuario].some((x) => x.toLowerCase().includes(t))))
  }, [state.audit, q, user])

  return (
    <>
      <PageHead eyebrow="SEGURIDAD" title="Auditoría" sub="Trazabilidad de acciones realizadas en el sistema." />
      <section className="card flush">
        <div className="toolbar">
          <div className="search grow"><Search size={15} /><input placeholder="Buscar actividad…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <div className="select-wrap">
            <select className="input" value={user} onChange={(e) => setUser(e.target.value)}>
              <option value="todos">Todos los usuarios</option>
              {usuarios.map((u) => <option key={u}>{u}</option>)}
            </select>
            <ChevronDown size={14} />
          </div>
        </div>
        <div className="table-scroll">
          <table className="table spaced">
            <thead><tr><th>FECHA Y HORA</th><th>USUARIO</th><th>ACCIÓN</th><th>DETALLE</th><th>VALOR</th></tr></thead>
            <tbody>
              {lista.map((a) => (
                <tr key={a.id}>
                  <td>{a.fecha}</td><td>{a.usuario}</td><td>{a.accion}</td>
                  <td className="blue-cell">{a.detalle}</td><td><strong>{a.valor}</strong></td>
                </tr>
              ))}
              {lista.length === 0 && <tr><td colSpan="5" className="empty-cell">Sin actividad para mostrar.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
