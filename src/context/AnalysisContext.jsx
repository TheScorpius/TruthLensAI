import { createContext, useContext, useState } from 'react';

const AnalysisContext = createContext(null);

export function AnalysisProvider({ children }) {
  const [imageMode, setImageMode] = useState('url'); // 'url' | 'upload'
  const [headline, setHeadline] = useState('');
  const [articleBody, setArticleBody] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [sourceType, setSourceType] = useState('Unknown');
  const [demoActive, setDemoActive] = useState(false);

  const [phase, setPhase] = useState('idle'); // 'idle' | 'loading' | 'result'
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState(null);

  const value = {
    imageMode, setImageMode,
    headline, setHeadline,
    articleBody, setArticleBody,
    imageUrl, setImageUrl,
    imageFile, setImageFile,
    sourceUrl, setSourceUrl,
    sourceType, setSourceType,
    demoActive, setDemoActive,
    phase, setPhase,
    loadingStep, setLoadingStep,
    result, setResult
  };

  return (
    <AnalysisContext.Provider value={value}>
      {children}
    </AnalysisContext.Provider>
  );
}

export function useAnalysis() {
  const context = useContext(AnalysisContext);
  if (!context) throw new Error('useAnalysis must be used within AnalysisProvider');
  return context;
}
