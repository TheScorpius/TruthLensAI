import { useEffect, useRef } from 'react'

/**
 * Animated SVG circular progress ring.
 * Props: score (0-100), size, strokeWidth, color
 */
export default function ScoreRing({ score = 0, size = 120, strokeWidth = 10, color = '#0F9B8E', label = '' }) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const circleRef = useRef(null)

  useEffect(() => {
    if (!circleRef.current) return
    // Start at full offset (empty), animate to target
    const offset = circumference - (score / 100) * circumference
    circleRef.current.style.transition = 'none'
    circleRef.current.style.strokeDashoffset = circumference

    // Force reflow then animate
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        circleRef.current.style.transition = 'stroke-dashoffset 1.2s ease-out'
        circleRef.current.style.strokeDashoffset = offset
      })
    })
  }, [score, circumference])

  const getScoreColor = (s) => {
    if (s >= 70) return '#DC2626'
    if (s >= 45) return '#D97706'
    return '#16A34A'
  }

  const textColor = getScoreColor(score)

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
          />
          {/* Animated progress */}
          <circle
            ref={circleRef}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference}
          />
        </svg>
        {/* Score label in center */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono font-bold text-2xl" style={{ color: textColor }}>
            {score}
          </span>
          <span className="text-[9px] text-slate-400 uppercase tracking-wider">/ 100</span>
        </div>
      </div>
      {label && <p className="text-xs text-slate-500 text-center">{label}</p>}
    </div>
  )
}
