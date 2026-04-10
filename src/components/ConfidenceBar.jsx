import { useEffect, useRef } from 'react'

/**
 * Animated horizontal confidence bar.
 * Props: value (0–100), color (tailwind bg class), label, showPct
 */
export default function ConfidenceBar({ value = 0, color = 'bg-cnn-teal', label = '', showPct = true }) {
  const barRef = useRef(null)

  useEffect(() => {
    if (!barRef.current) return
    barRef.current.style.width = '0%'
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        barRef.current.style.transition = 'width 0.85s ease-out'
        barRef.current.style.width = `${Math.min(100, Math.max(0, value))}%`
      })
    })
  }, [value])

  return (
    <div className="flex items-center gap-3 w-full">
      {label && <span className="text-xs text-slate-500 w-24 shrink-0">{label}</span>}
      <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          ref={barRef}
          className={`h-full rounded-full ${color}`}
          style={{ width: '0%' }}
        />
      </div>
      {showPct && (
        <span className="font-mono text-xs font-semibold text-slate-700 w-8 text-right shrink-0">
          {value}%
        </span>
      )}
    </div>
  )
}
