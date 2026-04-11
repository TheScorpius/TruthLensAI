import { Eye, FileText, GitMerge, ArrowRight, Shield, Zap, Database, Code2 } from 'lucide-react'
import { Link } from 'react-router-dom'

const models = [
  {
    name: 'CNN Model',
    short: 'Image Analysis',
    color: 'cnn-teal',
    border: 'border-t-cnn-teal',
    text: 'text-cnn-teal',
    bg: 'bg-cnn-teal/10',
    Icon: Eye,
    description: 'Analyzes the news image for visual manipulation, image reuse, out-of-context usage, and deepfake indicators. Returns a 0–100 fake-probability score.',
  },
  {
    name: 'RNN / LSTM Model',
    short: 'Text Analysis',
    color: 'rnn-purple',
    border: 'border-t-rnn-purple',
    text: 'text-rnn-purple',
    bg: 'bg-rnn-purple/10',
    Icon: FileText,
    description: 'Reads headline and article body for clickbait language, emotional manipulation, lack of sources, exaggerated claims, and misinformation patterns.',
  },
  {
    name: 'ANN Fusion Model',
    short: 'Cross-Modal Fusion',
    color: 'ann-amber',
    border: 'border-t-ann-amber',
    text: 'text-ann-amber',
    bg: 'bg-ann-amber/10',
    Icon: GitMerge,
    description: 'Fuses CNN + RNN scores with source credibility weight to compute a final annScore. Verdict: FAKE if annScore ≥ 55, REAL otherwise.',
  },
]

const stack = [
  { name: 'Gemini 2.0 Flash', icon: '🤖', desc: 'AI inference engine' },
  { name: 'Firebase Firestore', icon: '🔥', desc: 'Data persistence' },
  { name: 'Firebase Auth', icon: '🔐', desc: 'Google Sign-In' },
  { name: 'React + Vite', icon: '⚛️', desc: 'Frontend framework' },
  { name: 'Tailwind CSS', icon: '🎨', desc: 'Styling system' },
]

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-16">

      {/* ── HERO ── */}
      <div className="text-center">
        <h1 className="text-4xl font-extrabold text-navy mb-3">How TruthLens Works</h1>
        <p className="text-slate-500 max-w-xl mx-auto">
          A simulated multi-modal deep learning pipeline powered by Gemini AI that analyzes news from three distinct angles.
        </p>
      </div>

      {/* ── SECTION 1: Pipeline flow ── */}
      <div>
        <h2 className="text-xl font-bold text-navy mb-8 text-center">
          The 3-Model Pipeline
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-stretch items-stretch gap-4">
          {models.map((m, i) => (
            <div
              key={m.name}
              className="flex sm:flex-col items-stretch gap-4 sm:flex-1 w-full h-full"
            >
              {/* Card */}
              <div
                className={`flex-1 sm:w-full h-full min-h-[260px] bg-white rounded-2xl border border-slate-100 shadow-sm p-6 border-t-4 ${m.border} text-center flex flex-col items-center justify-between`}
              >
                {/* Top Content */}
                <div className="flex flex-col items-center">
                  <div className={`inline-flex p-3 rounded-xl ${m.bg} mb-3`}>
                    <m.Icon className={`w-6 h-6 ${m.text}`} />
                  </div>

                  <p className={`font-bold text-sm ${m.text}`}>{m.name}</p>
                  <p className="text-xs text-slate-400 mb-2">{m.short}</p>
                </div>

                {/* Bottom Content */}
                <p className="text-xs text-slate-600 leading-relaxed">
                  {m.description}
                </p>
              </div>

              {/* Mobile Arrow */}
              {i < models.length - 1 && (
                <div className="sm:hidden flex items-center justify-center">
                  <ArrowRight className="w-5 h-5 text-slate-300" />
                </div>
              )}

              {/* Desktop Arrow */}
              {i < models.length - 1 && (
                <ArrowRight className="hidden sm:block w-5 h-5 text-slate-300 shrink-0 -mx-2 mt-[-20px]" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── SECTION 2: ANN Formula ── */}
      <div className="bg-navy rounded-2xl p-8 text-white">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 bg-ann-amber/20 rounded-xl">
            <GitMerge className="w-5 h-5 text-ann-amber" />
          </div>
          <h2 className="text-lg font-bold">Fusion Formula</h2>
        </div>
        <div className="font-mono text-sm bg-white/10 rounded-xl p-5 space-y-2 leading-loose">
          <p><span className="text-cnn-teal">cnnWeight</span> = 0.30 &nbsp;// image signal</p>
          <p><span className="text-rnn-purple">rnnWeight</span> = 0.50 &nbsp;// text signal</p>
          <p><span className="text-ann-amber">srcWeight</span> = 0.20 &nbsp;// source credibility</p>
          <hr className="border-white/20 my-3" />
          <p className="text-yellow-300">annScore = (cnnScore × 0.3) + (rnnScore × 0.5) + ((1 − credWeight) × 100 × 0.2)</p>
          <p className="text-green-300">verdict   = annScore ≥ 55 ? "FAKE" : "REAL"</p>
          <p className="text-blue-300">confidence = FAKE → round(annScore) | REAL → round(100 − annScore)</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 text-xs">
          {[
            { src: 'Social Media', w: 0.30 },
            { src: 'Established News', w: 0.85 },
            { src: 'Independent Blog', w: 0.50 },
            { src: 'Unknown', w: 0.40 },
          ].map(({ src, w }) => (
            <div key={src} className="bg-white/10 rounded-xl p-3 text-center">
              <p className="text-white/70">{src}</p>
              <p className="font-mono font-bold text-ann-amber text-base mt-1">{w}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── SECTION 3: Tech Stack ── */}
      <div>
        <h2 className="text-xl font-bold text-navy mb-6 text-center">Tech Stack</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {stack.map(s => (
            <div key={s.name} className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5 text-center hover:shadow-md transition-shadow">
              <div className="text-3xl mb-2">{s.icon}</div>
              <p className="font-semibold text-xs text-navy">{s.name}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── SECTION 4: Disclaimer ── */}
      <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-6 flex gap-4">
        <Shield className="w-6 h-6 text-ann-amber shrink-0 mt-0.5" />
        <div>
          <h3 className="font-bold text-yellow-800 mb-1">Disclaimer</h3>
          <p className="text-sm text-yellow-700 leading-relaxed">
            TruthLens uses Gemini AI to simulate deep learning model behavior for fake news detection. It is a prototype for educational purposes and should not be used as the sole basis for determining the authenticity of news. Always verify information through multiple trusted sources.
          </p>
        </div>
      </div>

      {/* ── CTA ── */}
      <div className="text-center">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-navy to-slate-700 text-white rounded-xl font-bold text-base shadow-lg hover:shadow-xl hover:scale-105 transition-all"
        >
          <Zap className="w-5 h-5" /> Try TruthLens Now
        </Link>
      </div>
    </div>
  )
}
