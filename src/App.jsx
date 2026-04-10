import { Routes, Route } from 'react-router-dom'
import Header from './components/Header.jsx'
import AnalyzerPage from './pages/AnalyzerPage.jsx'
import HistoryPage from './pages/HistoryPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import ResultPage from './pages/ResultPage.jsx'

export default function App() {
  return (
    <div className="min-h-screen bg-page-bg flex flex-col">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<AnalyzerPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/result" element={<ResultPage />} />
        </Routes>
      </main>
      <footer className="bg-navy text-slate-400 text-center text-xs py-4 mt-8">
        © 2024 TruthLens — AI-powered fake news detection. For educational purposes only.
      </footer>
    </div>
  )
}
