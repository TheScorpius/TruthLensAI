import { Eye, FileText, GitMerge, Check } from 'lucide-react';

const steps = [
  {
    label: 'Analyzing Image...',
    badge: 'CNN Model',
    status: 'Scanning image for visual anomalies and reuse patterns...',
    color: 'cnn-teal',
    Icon: Eye,
  },
  {
    label: 'Analyzing Text...',
    badge: 'RNN / LSTM Model',
    status: 'Reading article for misinformation language patterns...',
    color: 'rnn-purple',
    Icon: FileText,
  },
  {
    label: 'Running Fusion Model...',
    badge: 'ANN Fusion',
    status: 'Computing final verdict from all model signals...',
    color: 'ann-amber',
    Icon: GitMerge,
  },
];

const colorMap = {
  'cnn-teal': { ring: 'border-cnn-teal', text: 'text-cnn-teal', bg: 'bg-cnn-teal', bgLight: 'bg-cnn-teal/10' },
  'rnn-purple': { ring: 'border-rnn-purple', text: 'text-rnn-purple', bg: 'bg-rnn-purple', bgLight: 'bg-rnn-purple/10' },
  'ann-amber': { ring: 'border-ann-amber', text: 'text-ann-amber', bg: 'bg-ann-amber', bgLight: 'bg-ann-amber/10' },
};

export default function LoadingPipeline({ currentStep }) {
  const progress = currentStep >= 3 ? 100 : Math.round((currentStep / 3) * 100);

  return (
    <div className="animate-fade-in-up max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        <h2 className="text-xl font-bold text-navy text-center mb-2">Analyzing Content</h2>
        <p className="text-sm text-slate-500 text-center mb-8">Running through our 3-model deep learning pipeline</p>

        <div className="space-y-6 mb-8">
          {steps.map((step, i) => {
            const state = i < currentStep ? 'done' : i === currentStep ? 'active' : 'pending';
            const colors = colorMap[step.color];

            return (
              <div key={i} className={`loading-step ${state} flex items-start gap-4 p-4 rounded-xl transition-all duration-400 ${state === 'active' ? colors.bgLight : ''}`}>
                {/* Icon Circle */}
                <div className="flex-shrink-0 mt-0.5">
                  {state === 'done' ? (
                    <div className="w-10 h-10 rounded-full bg-real-green flex items-center justify-center">
                      <Check className="w-5 h-5 text-white" />
                    </div>
                  ) : state === 'active' ? (
                    <div className={`w-10 h-10 rounded-full border-3 ${colors.ring} border-t-transparent animate-spin-slow flex items-center justify-center`}>
                      <step.Icon className={`w-4 h-4 ${colors.text}`} />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                      <step.Icon className="w-4 h-4 text-slate-400" />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`font-semibold text-sm ${state === 'pending' ? 'text-slate-400' : 'text-slate-800'}`}>
                      {state === 'done' ? step.label.replace('...', ' ✓') : step.label}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      state === 'pending' ? 'bg-slate-100 text-slate-400' : `${colors.bg} text-white`
                    }`}>
                      {step.badge}
                    </span>
                  </div>
                  {state === 'active' && (
                    <p className={`text-xs ${colors.text} animate-pulse-glow`}>{step.status}</p>
                  )}
                  {state === 'done' && (
                    <p className="text-xs text-real-green">Complete</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Progress Bar */}
        <div className="relative">
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="progress-bar-fill h-full rounded-full bg-gradient-to-r from-cnn-teal via-rnn-purple to-ann-amber"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-[10px] text-slate-400">Processing</span>
            <span className="text-[10px] font-mono text-slate-500">{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
