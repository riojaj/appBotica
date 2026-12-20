import { Check } from 'lucide-react'

const STEPS = ['Productos', 'Cobro', 'Comprobante']

export default function Stepper({ current }) {
  return (
    <div className="steps">
      {STEPS.map((label, i) => (
        <div key={label} className={`step ${i === current ? 'active' : ''} ${i < current ? 'done' : ''}`}>
          <b>{i < current ? <Check size={12} /> : i + 1}</b>
          {label}
        </div>
      ))}
    </div>
  )
}
