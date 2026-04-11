import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { listenUserAnalyses } from '../services/firestore.js'
import { ChevronDown, ChevronUp, Clock, ArrowRight, BarChart2 } from 'lucide-react'
import ExplainabilityCard from '../components/ExplainabilityCard.jsx'
import ConfidenceBar from '../components/ConfidenceBar.jsx'

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

export default function HistoryPage() {
  const { user, loading: authLoading, signInWithGoogle } = useAuth()
  const [analyses, setAnalyses] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    if (!user) return
    
    // Set loading only if we have no cached data yet
    if (analyses.length === 0) {
      setLoading(true)
    }

    const unsubscribe = listenUserAnalyses(user.uid, (data, err) => {
      if (err) {
        setError(err)
      } else {
        setAnalyses(data)
        setError(null)
      }
      setLoading(false)
    })

    // Clean up the listener when the user leaves the page or logs out
    return () => unsubscribe()
  }, [user])

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-navy/20 border-t-navy rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="text-6xl mb-4">🔒</div>
        <h2 className="text-2xl font-bold text-navy mb-2">Sign In Required</h2>
        <p className="text-slate-500 mb-6">Save and revisit your analyses by signing in with Google.</p>
        <button
          onClick={signInWithGoogle}
          className="px-6 py-3 bg-navy text-white rounded-xl font-semibold hover:bg-navy-light transition"
        >
          Sign in with Google
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-navy">Analysis History</h1>
          <p className="text-slate-500 text-sm mt-1">Your saved analyses, newest first</p>
        </div>
        <Link
          to="/"
          className="flex items-center gap-2 px-4 py-2 bg-navy text-white rounded-xl text-sm font-semibold hover:bg-navy-light transition"
        >
          New Analysis <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-navy/20 border-t-navy rounded-full animate-spin" />
        </div>
      )}

      {error && (
        <div className="bg-fake-bg border border-red-200 text-fake-red px-5 py-4 rounded-xl text-sm">
          {error}
        </div>
      )}

      {!loading && !error && analyses.length === 0 && (
        <div className="text-center py-20">
          <BarChart2 className="w-14 h-14 text-slate-200 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-600 mb-2">No analyses saved yet</h3>
          <p className="text-slate-400 text-sm mb-6">Start analyzing news and save results to see them here.</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-navy text-white rounded-xl font-semibold text-sm hover:bg-navy-light transition"
          >
            Analyze your first article <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {!loading && analyses.length > 0 && (
        <div className="space-y-3">
          {analyses.map((a) => {
            const isOpen = expanded === a.id
            const isFake = a.verdict === 'FAKE'

            return (
              <div key={a.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                {/* Row */}
                <button
                  className="w-full flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition text-left"
                  onClick={() => setExpanded(isOpen ? null : a.id)}
                >
                  {/* Verdict badge */}
                  <span className={`shrink-0 text-[11px] px-3 py-1 rounded-full font-bold ${
                    isFake ? 'bg-fake-bg text-fake-red border border-red-200' : 'bg-real-bg text-real-green border border-green-200'
                  }`}>
                    {a.verdict}
                  </span>

                  {/* Headline */}
                  <span className="flex-1 text-sm font-medium text-slate-800 truncate">
                    {a.headline?.length > 80 ? a.headline.slice(0, 80) + '…' : a.headline}
                  </span>

                  {/* Confidence */}
                  <span className={`shrink-0 font-mono text-sm font-bold ${isFake ? 'text-fake-red' : 'text-real-green'}`}>
                    {a.confidence}%
                  </span>

                  {/* Time ago */}
                  <span className="shrink-0 flex items-center gap-1 text-xs text-slate-400">
                    <Clock className="w-3 h-3" /> {timeAgo(a.createdAt)}
                  </span>

                  {/* Expand icon */}
                  {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                </button>

                {/* Accordion expanded content */}
                {isOpen && (
                  <div className="px-6 pb-6 border-t border-slate-100 pt-5 space-y-5 animate-fade-in-up">
                    {/* Confidence bars */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Confidence Breakdown</h4>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 w-20 shrink-0">CNN Score</span>
                        <ConfidenceBar value={a.cnnScore} color="bg-cnn-teal" />
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 w-20 shrink-0">RNN Score</span>
                        <ConfidenceBar value={a.rnnScore} color="bg-rnn-purple" />
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 w-20 shrink-0">Final</span>
                        <ConfidenceBar value={a.confidence} color={isFake ? 'bg-fake-red' : 'bg-real-green'} />
                      </div>
                    </div>

                    {/* Explanations */}
                    {a.explanations?.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Why</h4>
                        {a.explanations.map((exp, i) => (
                          <ExplainabilityCard key={i} {...exp} />
                        ))}
                      </div>
                    )}

                    {/* Share link */}
                    <div>
                      <Link
                        to={`/result?id=${a.id}`}
                        className="text-xs text-blue-600 font-medium hover:underline"
                      >
                        View shareable result →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
