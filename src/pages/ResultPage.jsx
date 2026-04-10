import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { getAnalysisById } from '../services/firestore.js'
import { Shield, ArrowLeft, Zap, AlertTriangle } from 'lucide-react'
import ResultPanel from '../components/ResultPanel.jsx'

export default function ResultPage() {
  const [searchParams] = useSearchParams()
  const docId = searchParams.get('id')

  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!docId) {
      setError('Result ID is missing from the URL.')
      setLoading(false)
      return
    }

    setLoading(true)
    getAnalysisById(docId)
      .then(data => {
        if (!data) {
          setError('Result not found or has been deleted.')
        } else {
          setResult(data)
        }
      })
      .catch(err => {
        setError(err.message || 'Failed to load the analysis.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [docId])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-4">
        <div className="w-12 h-12 border-4 border-navy/10 border-t-navy rounded-full animate-spin" />
        <p className="text-slate-500 font-medium animate-pulse">Fetching analysis result...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="bg-red-50 border-2 border-red-100 rounded-3xl p-10 flex flex-col items-center">
          <AlertTriangle className="w-16 h-16 text-fake-red mb-6" />
          <h2 className="text-2xl font-bold text-navy mb-3">Wait a moment</h2>
          <p className="text-slate-500 mb-8 leading-relaxed">{error}</p>
          <Link
            to="/"
            className="flex items-center gap-2 px-6 py-3 bg-navy text-white rounded-xl font-bold hover:bg-navy-light transition shadow-lg hover:shadow-xl"
          >
            <ArrowLeft className="w-4 h-4" /> Go to Analyzer
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* ── PUBLIC BANNER ── */}
      <div className="bg-navy border-b border-white/10 py-3 shadow-md sticky top-16 z-30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-cnn-teal" />
            <p className="text-white text-xs sm:text-sm font-medium">
              Public Analysis Result <span className="text-slate-500 hidden sm:inline">| TruthLens Detection</span>
            </p>
          </div>
          <Link
            to="/"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-cnn-teal text-white rounded-lg text-xs font-bold hover:bg-teal-600 transition animate-pulse-glow"
          >
            <Zap className="w-3.5 h-3.5 fill-white" /> Try it yourself
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 mt-10">
        {/* Results Metadata Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-extrabold text-navy leading-tight mb-2">
              {result.headline}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1">
                Source: <span className="text-slate-600 font-semibold">{result.sourceType}</span>
              </span>
              <span className="w-1 h-1 rounded-full bg-slate-300" />
              <span>Analyzed on {new Date(result.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* The Result Panel */}
        <ResultPanel
          result={result}
          inputData={{ ...result }} // Result already contains the input fields for share view
          onReset={() => window.location.href = '/'} // Reset links back to home
        />

        {/* Public Sharing Note */}
        <div className="mt-12 p-6 bg-white rounded-2xl border border-slate-200 shadow-sm text-center">
          <h4 className="text-sm font-bold text-navy mb-2">How was this calculated?</h4>
          <p className="text-xs text-slate-500 max-w-lg mx-auto leading-relaxed mb-4">
            TruthLens uses a multi-modal deep learning pipeline (CNN, RNN, and ANN) to analyze visual anomalies,
            linguistic patterns, and source credibility. This result is fixed and represents the analysis
            at the time of creation.
          </p>
          <Link to="/about" className="text-xs text-cnn-teal font-bold hover:underline">
            Learn more about our technology →
          </Link>
        </div>
      </div>
    </div>
  )
}
