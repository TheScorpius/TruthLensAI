import { useState, useRef, useEffect } from 'react'
import { Upload, Link as LinkIcon, ChevronDown, Zap, ArrowRight, Image as ImageIcon } from 'lucide-react'
import { analyzeNews } from '../services/gemini.js'
import LoadingPipeline from '../components/LoadingPipeline.jsx'
import ResultPanel from '../components/ResultPanel.jsx'
import { useToast } from '../context/ToastContext.jsx'

const DEMO = {
  headline: "Celebrity endorses miracle cure that doctors don't want you to know",
  articleBody: "A famous celebrity has revealed a shocking home remedy that pharmaceutical companies have been hiding for decades. Thousands report being cured overnight with no side effects. Doctors are outraged. Share before this gets deleted!",
  imageUrl: 'https://picsum.photos/seed/fakenews/400/250',
  sourceUrl: 'http://totallyrealnews247.blogspot.com',
  sourceType: 'Social Media',
}

const SOURCE_TYPES = ['Social Media', 'Established News Site', 'Independent Blog', 'Unknown']

export default function AnalyzerPage() {
  const toast = useToast()
  const topRef = useRef(null)
  const resultsRef = useRef(null)

  const [imageMode, setImageMode] = useState('url')   // 'url' | 'upload'
  const [headline, setHeadline] = useState('')
  const [articleBody, setArticleBody] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [sourceUrl, setSourceUrl] = useState('')
  const [sourceType, setSourceType] = useState('Unknown')
  const [demoActive, setDemoActive] = useState(false)

  const [phase, setPhase] = useState('idle')    // 'idle' | 'loading' | 'result'
  const [loadingStep, setLoadingStep] = useState(0)
  const [result, setResult] = useState(null)

  const canAnalyze = headline.trim().length > 0 && phase === 'idle'

  const loadDemo = () => {
    setHeadline(DEMO.headline)
    setArticleBody(DEMO.articleBody)
    setImageUrl(DEMO.imageUrl)
    setSourceUrl(DEMO.sourceUrl)
    setSourceType(DEMO.sourceType)
    setImageMode('url')
    setDemoActive(true)
  }

  const reset = () => {
    setHeadline('')
    setArticleBody('')
    setImageUrl('')
    setImageFile(null)
    setSourceUrl('')
    setSourceType('Unknown')
    setDemoActive(false)
    setPhase('idle')
    setLoadingStep(0)
    setResult(null)
    setTimeout(() => topRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
  }

  const runAnalysis = async () => {
    if (!canAnalyze) return
    setPhase('loading')
    setLoadingStep(0)

    // Fire Gemini call immediately (parallel with UI steps)
    const geminiPromise = analyzeNews({
      headline,
      articleBody,
      imageUrl: imageMode === 'url' ? imageUrl : '',
      sourceType,
    })

    // Sequential UI step timings
    const stepTimer1 = setTimeout(() => setLoadingStep(1), 2500)
    const stepTimer2 = setTimeout(() => setLoadingStep(2), 5000)

    try {
      const data = await geminiPromise
      // Wait at least until step 2 is shown before revealing result
      const elapsed = Date.now()
      const minDelay = 5500
      const remaining = minDelay - (Date.now() - elapsed)
      await new Promise(r => setTimeout(r, Math.max(0, remaining)))
      setLoadingStep(3)
      await new Promise(r => setTimeout(r, 600))  // brief pause at 100%
      setResult(data)
      setPhase('result')
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    } catch (err) {
      toast.error(err.message || 'Analysis failed — please try again')
      setPhase('idle')
      setLoadingStep(0)
    } finally {
      clearTimeout(stepTimer1)
      clearTimeout(stepTimer2)
    }
  }

  // Scroll to results when they arrive
  useEffect(() => {
    if (phase === 'result' && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [phase])

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10" ref={topRef}>

      {/* ── HERO ── */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-cnn-teal/10 text-cnn-teal px-4 py-1.5 rounded-full text-xs font-semibold mb-4 border border-cnn-teal/20">
          <span className="w-1.5 h-1.5 rounded-full bg-cnn-teal animate-pulse" />
          Powered by Gemini 2.5 Flash
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-navy leading-tight mb-3">
          Detect Fake News<br />
          <span className="bg-gradient-to-r from-cnn-teal via-rnn-purple to-ann-amber bg-clip-text text-transparent">
            with Deep Learning
          </span>
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto text-base">
          TruthLens runs your content through a CNN → RNN → ANN pipeline to detect misinformation with explainable AI.
        </p>
      </div>

      {phase === 'loading' && (
        <LoadingPipeline currentStep={loadingStep} />
      )}

      {phase === 'result' && result && (
        <div ref={resultsRef}>
          <ResultPanel
            result={result}
            inputData={{ headline, articleBody, imageUrl, sourceUrl, sourceType }}
            onReset={reset}
          />
        </div>
      )}

      {phase === 'idle' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Form Header */}
          <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-navy">News Analyzer</h2>
              {demoActive && (
                <span className="text-[11px] px-3 py-1 rounded-full font-bold bg-demo-bg text-demo-text border border-yellow-200">
                  Demo Mode Active
                </span>
              )}
            </div>
            <button
              id="btn-try-demo"
              onClick={loadDemo}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-yellow-50 border-2 border-yellow-300 text-yellow-800 font-semibold text-sm hover:bg-yellow-100 transition-all hover:scale-105"
            >
              <Zap className="w-4 h-4" />
              Try Demo
            </button>
          </div>

          <div className="p-6 space-y-6">

            {/* ── A) IMAGE INPUT ── */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                News Image <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <div className="flex rounded-xl overflow-hidden border border-slate-200 mb-3">
                <button
                  onClick={() => setImageMode('url')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium transition-colors ${imageMode === 'url' ? 'bg-navy text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                >
                  <LinkIcon className="w-3.5 h-3.5" /> Paste URL
                </button>
                <button
                  onClick={() => setImageMode('upload')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium transition-colors ${imageMode === 'upload' ? 'bg-navy text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                >
                  <Upload className="w-3.5 h-3.5" /> Upload Image
                </button>
              </div>

              {imageMode === 'url' ? (
                <input
                  id="input-image-url"
                  type="url"
                  value={imageUrl}
                  onChange={e => setImageUrl(e.target.value)}
                  placeholder="https://example.com/news-image.jpg"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-cnn-teal/30 focus:border-cnn-teal outline-none transition"
                />
              ) : (
                <label className="flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-cnn-teal hover:bg-cnn-teal/5 transition-all">
                  <ImageIcon className="w-8 h-8 text-slate-300" />
                  <span className="text-sm text-slate-400">
                    {imageFile ? imageFile.name : 'Click to upload image'}
                  </span>
                  <input
                    id="input-image-file"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={e => setImageFile(e.target.files[0])}
                  />
                </label>
              )}
            </div>

            {/* ── B) TEXT INPUT ── */}
            <div>
              <label htmlFor="input-headline" className="block text-sm font-semibold text-slate-700 mb-1.5">
                News Headline <span className="text-fake-red">*</span>
              </label>
              <input
                id="input-headline"
                type="text"
                value={headline}
                onChange={e => setHeadline(e.target.value)}
                placeholder="Enter the news headline…"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-rnn-purple/30 focus:border-rnn-purple outline-none transition mb-4"
              />

              <label htmlFor="input-body" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Article Body <span className="text-slate-400 font-normal">(optional but recommended)</span>
              </label>
              <textarea
                id="input-body"
                rows={5}
                value={articleBody}
                onChange={e => setArticleBody(e.target.value)}
                placeholder="Paste the article text here…"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-rnn-purple/30 focus:border-rnn-purple outline-none transition resize-none leading-relaxed"
              />
            </div>

            {/* ── C) METADATA ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="input-source-url" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Source URL <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <input
                  id="input-source-url"
                  type="url"
                  value={sourceUrl}
                  onChange={e => setSourceUrl(e.target.value)}
                  placeholder="https://example.com/article"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-ann-amber/30 focus:border-ann-amber outline-none transition"
                />
              </div>

              <div>
                <label htmlFor="select-source-type" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Source Type
                </label>
                <div className="relative">
                  <select
                    id="select-source-type"
                    value={sourceType}
                    onChange={e => setSourceType(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-ann-amber/30 focus:border-ann-amber outline-none transition appearance-none bg-white pr-10"
                  >
                    {SOURCE_TYPES.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* ── ANALYZE BUTTON ── */}
            <div className="pt-2">
              <button
                id="btn-analyze"
                onClick={runAnalysis}
                disabled={!canAnalyze}
                className={`w-full flex items-center justify-center gap-3 py-3.5 rounded-xl font-bold text-base transition-all duration-200 ${canAnalyze
                    ? 'bg-gradient-to-r from-navy to-slate-700 text-white shadow-lg hover:shadow-xl hover:scale-[1.01] cursor-pointer'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
              >
                Analyze Now <ArrowRight className="w-5 h-5" />
              </button>
              <p className="text-center text-xs text-slate-400 mt-2">
                Analysis takes ~10 seconds — powered by Gemini 2.5 Flash
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
