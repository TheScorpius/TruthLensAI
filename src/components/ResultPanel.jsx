import { useState } from 'react'
import { ShieldCheck, ShieldAlert, Save, Link2, RotateCcw, Check } from 'lucide-react'
import ScoreRing from './ScoreRing.jsx'
import ConfidenceBar from './ConfidenceBar.jsx'
import ExplainabilityCard from './ExplainabilityCard.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { saveAnalysis } from '../services/firestore.js'

const credBadge = {
  High:    'bg-real-green text-white',
  Medium:  'bg-ann-amber text-white',
  Low:     'bg-fake-red text-white',
  Unknown: 'bg-slate-400 text-white',
}

export default function ResultPanel({ result, inputData, onReset }) {
  const { user } = useAuth()
  const toast = useToast()
  const [savedDocId, setSavedDocId] = useState(result?.id || null)
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState(false)

  const isFake = result.verdict === 'FAKE'

  const handleSave = async () => {
    if (!user) {
      toast.warning('Please sign in to save results')
      return
    }
    if (savedDocId) {
      toast.info('Already saved!')
      return
    }
    setSaving(true)
    try {
      const docId = await saveAnalysis(user.uid, { ...inputData, ...result })
      setSavedDocId(docId)
      toast.success('Result saved successfully!')
    } catch (e) {
      toast.error(e.message || 'Failed to save result')
    } finally {
      setSaving(false)
    }
  }

  const handleCopyLink = async () => {
    if (!savedDocId) {
      toast.warning('Save the result first to generate a share link')
      return
    }
    const url = `${window.location.origin}/result?id=${savedDocId}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      toast.info('Link copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Failed to copy link')
    }
  }

  return (
    <div className="space-y-6 animate-fade-in-up">

      {/* ── A) VERDICT BANNER ── */}
      <div className={`rounded-2xl p-6 text-white shadow-xl flex items-center gap-5 animate-fade-in-scale ${
        isFake ? 'bg-gradient-to-r from-red-600 to-red-700' : 'bg-gradient-to-r from-green-600 to-green-700'
      }`}>
        <div className="p-3 bg-white/20 rounded-xl">
          {isFake
            ? <ShieldAlert className="w-9 h-9" />
            : <ShieldCheck className="w-9 h-9" />}
        </div>
        <div className="flex-1">
          <h2 className="text-2xl font-extrabold tracking-tight">
            {isFake ? '⚠ FAKE NEWS DETECTED' : '✓ LIKELY REAL NEWS'}
          </h2>
          <p className="text-white/80 text-sm mt-0.5">Final Confidence: {result.confidence}%</p>
        </div>
        <div className="hidden sm:block text-right">
          <span className="text-5xl font-mono font-black opacity-90">{result.confidence}%</span>
          <p className="text-white/70 text-xs">confidence</p>
        </div>
      </div>

      {/* ── B) CONFIDENCE BREAKDOWN ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <h3 className="text-base font-bold text-navy mb-5">Confidence Breakdown</h3>
        <div className="space-y-4">
          {/* CNN Row */}
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-cnn-teal shrink-0" />
            <span className="text-xs font-semibold text-slate-600 w-28 shrink-0">CNN — Image</span>
            <div className="flex-1">
              <ConfidenceBar value={result.cnnScore} color="bg-cnn-teal" showPct={false} />
            </div>
            <span className="font-mono text-sm font-bold text-cnn-teal w-10 text-right shrink-0">{result.cnnScore}%</span>
          </div>

          {/* RNN Row */}
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-rnn-purple shrink-0" />
            <span className="text-xs font-semibold text-slate-600 w-28 shrink-0">RNN — Text</span>
            <div className="flex-1">
              <ConfidenceBar value={result.rnnScore} color="bg-rnn-purple" showPct={false} />
            </div>
            <span className="font-mono text-sm font-bold text-rnn-purple w-10 text-right shrink-0">{result.rnnScore}%</span>
          </div>

          {/* Source Credibility Row */}
          <div className="flex items-center gap-3 border-t border-slate-100 pt-4">
            <div className="w-2 h-2 rounded-full bg-slate-300 shrink-0" />
            <span className="text-xs font-semibold text-slate-600 w-28 shrink-0">Source Cred.</span>
            <div className="flex-1">
              <span className={`text-xs px-3 py-1 rounded-full font-semibold ${credBadge[result.sourceCredibility] || credBadge.Unknown}`}>
                {result.sourceCredibility}
              </span>
            </div>
          </div>

          {/* Final Confidence Row */}
          <div className="flex items-center gap-3 border-t-2 border-slate-200 pt-4">
            <div className="w-2 h-2 rounded-full bg-ann-amber shrink-0" />
            <span className="text-sm font-bold text-slate-800 w-28 shrink-0">Final Confidence</span>
            <div className="flex-1">
              <ConfidenceBar
                value={result.confidence}
                color={isFake ? 'bg-fake-red' : 'bg-real-green'}
                showPct={false}
              />
            </div>
            <span className={`font-mono text-base font-black w-10 text-right shrink-0 ${isFake ? 'text-fake-red' : 'text-real-green'}`}>
              {result.confidence}%
            </span>
          </div>
        </div>
      </div>

      {/* ── C) MODEL SCORE CARDS ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* CNN Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 border-t-4 border-t-cnn-teal flex flex-col items-center gap-4">
          <div>
            <p className="font-bold text-sm text-cnn-teal text-center">CNN Model</p>
            <p className="text-xs text-slate-400 text-center">Image Analysis</p>
          </div>
          <ScoreRing score={result.cnnScore} color="#0F9B8E" size={110} />
          <p className="text-xs text-slate-600 text-center leading-relaxed">{result.cnnFinding}</p>
        </div>

        {/* RNN Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 border-t-4 border-t-rnn-purple flex flex-col items-center gap-4">
          <div>
            <p className="font-bold text-sm text-rnn-purple text-center">RNN Model</p>
            <p className="text-xs text-slate-400 text-center">Text Analysis</p>
          </div>
          <ScoreRing score={result.rnnScore} color="#7C3AED" size={110} />
          <p className="text-xs text-slate-600 text-center leading-relaxed">{result.rnnFinding}</p>
        </div>

        {/* ANN Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 border-t-4 border-t-ann-amber flex flex-col items-center gap-4">
          <div>
            <p className="font-bold text-sm text-ann-amber text-center">ANN Model</p>
            <p className="text-xs text-slate-400 text-center">Fusion Model</p>
          </div>
          <ScoreRing score={Math.round(result.annScore)} color="#D97706" size={110} />
          <p className="text-xs text-slate-600 text-center leading-relaxed">
            Fused score from CNN + RNN + source credibility signals.
          </p>
        </div>
      </div>

      {/* ── D) EXPLAINABILITY ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <h3 className="text-base font-bold text-navy mb-1">
          Why was this flagged as <span className={isFake ? 'text-fake-red' : 'text-real-green'}>{result.verdict}</span>?
        </h3>
        <p className="text-xs text-slate-400 mb-5">Signals detected across all three models</p>
        <div className="space-y-3">
          {result.explanations?.map((exp, i) => (
            <ExplainabilityCard key={i} {...exp} />
          ))}
        </div>
      </div>

      {/* ── E) ACTION BUTTONS ── */}
      <div className="flex flex-wrap gap-3">
        <button
          id="btn-save-result"
          onClick={handleSave}
          disabled={saving || !!savedDocId}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-sm hover:shadow-md ${
            savedDocId
              ? 'bg-real-green text-white cursor-default'
              : 'bg-navy text-white hover:bg-navy-light'
          }`}
        >
          {saving ? (
            <span className="animate-spin-slow inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
          ) : savedDocId ? (
            <Check className="w-4 h-4" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving ? 'Saving…' : savedDocId ? 'Saved!' : 'Save Result'}
        </button>

        <button
          id="btn-copy-share-link"
          onClick={handleCopyLink}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-sm hover:shadow-md"
        >
          {copied ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
          {copied ? 'Copied!' : 'Copy Share Link'}
        </button>

        <button
          id="btn-analyze-another"
          onClick={onReset}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all shadow-sm"
        >
          <RotateCcw className="w-4 h-4" />
          Analyze Another
        </button>
      </div>
    </div>
  )
}
