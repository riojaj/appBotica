export default function PageHead({ eyebrow, title, sub, children }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-start print:hidden">
      <div>
        {eyebrow && <small className="text-[10px] font-bold tracking-[0.08em] text-primary">{eyebrow}</small>}
        <h1 className="my-2 text-[28px] font-semibold tracking-[-0.02em]">{title}</h1>
        {sub && <p className="text-[13px] text-muted">{sub}</p>}
      </div>
      {children}
    </div>
  )
}
