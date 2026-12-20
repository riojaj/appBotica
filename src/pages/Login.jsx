import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, ShieldCheck, ChevronRight, Eye, EyeOff } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { DEMO } from '../data/seed'

export default function Login() {
  const { login, notify } = useStore()
  const nav = useNavigate()
  const [email, setEmail] = useState(DEMO.email)
  const [pass, setPass] = useState(DEMO.pass)
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    setTimeout(() => {
      if (email.trim().toLowerCase() === DEMO.email && pass === DEMO.pass) {
        login(remember)
        notify({ tipo: 'ok', titulo: '¡Qué gusto verte, Rildo!', texto: 'Tu panel de trabajo está listo.' })
        nav('/')
      } else {
        setError('Correo o contraseña incorrectos.')
        setLoading(false)
      }
    }, 450)
  }

  return (
    <div className="login">
      <section className="login-hero">
        <div className="brand">
          <span className="brand-logo"><Plus size={18} /></span>
          <strong>Botica Salud</strong>
        </div>
        <div>
          <small className="eyebrow light">GESTIÓN FARMACÉUTICA</small>
          <h1>Todo tu negocio,<br />en un solo lugar.</h1>
          <p>Administra ventas, inventario y reportes con una experiencia simple y segura.</p>
          <div className="hero-note">
            <span className="icon-box glass"><ShieldCheck size={18} /></span>
            <div>
              <strong>Información protegida</strong>
              <small>Acceso seguro para todo tu equipo</small>
            </div>
          </div>
        </div>
        <small className="copy">© {new Date().getFullYear()} Botica Salud</small>
      </section>

      <section className="login-form-wrap">
        <form className="login-form" onSubmit={submit}>
          <small className="eyebrow">BIENVENIDO DE NUEVO</small>
          <h2>Inicia sesión</h2>
          <p className="muted">Ingresa tus credenciales para continuar.</p>

          <label className="field">
            <span>Correo electrónico</span>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>

          <label className="field">
            <span>Contraseña</span>
            <div className="input-icon">
              <input className="input" type={show ? 'text' : 'password'} value={pass} onChange={(e) => setPass(e.target.value)} required />
              <button type="button" onClick={() => setShow((s) => !s)} aria-label="Mostrar contraseña">
                {show ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </label>

          <div className="row-between">
            <label className="check">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Recordarme
            </label>
            <button type="button" className="link small" onClick={() => notify({ tipo: 'warn', titulo: 'Recuperar contraseña', texto: 'Pide a tu administrador que restablezca tu acceso.' })}>
              ¿Olvidaste tu contraseña?
            </button>
          </div>

          {error && <p className="form-error">{error}</p>}

          <button className="btn btn-primary full lg" disabled={loading}>
            {loading ? 'Ingresando…' : <>Ingresar <ChevronRight size={15} /></>}
          </button>
          <p className="secure"><ShieldCheck size={12} /> Conexión segura y cifrada</p>
          <p className="demo-hint">Demo: {DEMO.email} / {DEMO.pass}</p>
        </form>
      </section>
    </div>
  )
}
