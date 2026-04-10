import { AlertTriangle, CheckCircle2 } from 'lucide-react'

const modelColors = {
  CNN: { bg: 'bg-cnn-teal', text: 'text-cnn-teal', lightBg: 'bg-cnn-teal/10' },
  RNN: { bg: 'bg-rnn-purple', text: 'text-rnn-purple', lightBg: 'bg-rnn-purple/10' },
  ANN: { bg: 'bg-ann-amber', text: 'text-ann-amber', lightBg: 'bg-ann-amber/10' },
}

export default function ExplainabilityCard({ reason, detail, model, type }) {
  const isFake = type === 'fake'
  const colors = modelColors[model] || modelColors.ANN

  return (
    <div className={`flex gap-4 p-4 rounded-xl border transition-all hover:shadow-sm ${
      isFake ? 'bg-fake-bg border-red-100' : 'bg-real-bg border-green-100'
    }`}>
      {/* Icon */}
      <div className="flex-shrink-0 mt-0.5">
        {isFake ? (
          <AlertTriangle className="w-5 h-5 text-fake-red" />
        ) : (
          <CheckCircle2 className="w-5 h-5 text-real-green" />
        )}
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <p className={`font-semibold text-sm ${isFake ? 'text-red-800' : 'text-green-800'}`}>
          {reason}
        </p>
        <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{detail}</p>
      </div>

      {/* Model badge */}
      <div className="flex-shrink-0">
        <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold text-white ${colors.bg}`}>
          {model}
        </span>
      </div>
    </div>
  )
}
