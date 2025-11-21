import React, { useState } from 'react';
import { InputPanel } from './components/InputPanel';
import { ResultsPanel } from './components/ResultsPanel';
import { analyzeJobMatch } from './services/geminiService';
import { AppStatus, AnalysisResult, PLACEHOLDER_RESUME_EN, PLACEHOLDER_JOB_EN, PLACEHOLDER_RESUME_ZH, PLACEHOLDER_JOB_ZH, Language } from './types';

const translations = {
  en: {
    subtitle: "Resume & Job Match Optimizer",
    heroTitle: "Optimize your application in seconds.",
    heroDesc: "Paste your resume and the job description you are targeting. Our AI will analyze the match, identifying key gaps and rewriting your resume to highlight your most relevant skills.",
    analyzing: "Analyzing Match...",
    run: "Run Analysis",
    resultsHeader: "Analysis Results",
    errorMissing: "Please provide both a resume and a job description.",
    errorFailed: "Failed to analyze. Please check your API key and try again."
  },
  zh: {
    subtitle: "简历与职位匹配优化助手",
    heroTitle: "秒级优化您的求职申请",
    heroDesc: "粘贴您的简历和目标职位描述。AI将分析匹配度，识别关键差距，并重写您的简历以突显最相关的技能。",
    analyzing: "正在分析匹配度...",
    run: "开始分析",
    resultsHeader: "分析结果",
    errorMissing: "请提供简历和职位描述。",
    errorFailed: "分析失败。请检查您的API密钥并重试。"
  }
};

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  // Default to Chinese ('zh')
  const [language, setLanguage] = useState<Language>('zh');
  
  // Set initial state based on default language
  const [resumeText, setResumeText] = useState<string>(PLACEHOLDER_RESUME_ZH);
  const [jobDescription, setJobDescription] = useState<string>(PLACEHOLDER_JOB_ZH);
  
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const t = translations[language];

  const handleAnalyze = async () => {
    if (!resumeText.trim() || !jobDescription.trim()) {
      setErrorMsg(t.errorMissing);
      return;
    }

    setStatus(AppStatus.ANALYZING);
    setErrorMsg(null);

    try {
      const analysis = await analyzeJobMatch(resumeText, jobDescription, language);
      setResult(analysis);
      setStatus(AppStatus.COMPLETE);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(t.errorFailed);
      setStatus(AppStatus.ERROR);
    }
  };

  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'zh' : 'en';
    setLanguage(newLang);
    // Optional: Switch placeholders if the user hasn't modified them much (simple heuristic or just don't switch)
    // For now, we preserve the user's text when switching languages
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                <path fillRule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clipRule="evenodd" />
              </svg>
            </div>
            <h1 className="font-bold text-xl tracking-tight text-slate-900">Career<span className="text-brand-600">Sync</span> AI</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:block text-sm text-slate-500 font-medium">
               {t.subtitle}
            </div>
            <button 
              onClick={toggleLanguage}
              className="px-3 py-1 text-xs font-bold text-brand-600 border border-brand-200 bg-brand-50 rounded-md hover:bg-brand-100 transition-colors"
            >
              {language === 'en' ? '中文' : 'EN'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Introduction Text */}
        <div className="max-w-3xl mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">{t.heroTitle}</h2>
          <p className="text-slate-600">
            {t.heroDesc}
          </p>
        </div>

        {/* Input Section */}
        <InputPanel 
          resume={resumeText} 
          setResume={setResumeText} 
          jobDesc={jobDescription} 
          setJobDesc={setJobDescription} 
          language={language}
        />

        {/* Action Area */}
        <div className="flex flex-col items-center justify-center mb-12 sticky bottom-6 z-10 pointer-events-none">
           <div className="pointer-events-auto bg-white/80 backdrop-blur-md p-2 rounded-full shadow-lg border border-slate-200/60">
              <button
                onClick={handleAnalyze}
                disabled={status === AppStatus.ANALYZING}
                className={`
                  group relative inline-flex items-center justify-center px-8 py-3 text-base font-semibold text-white transition-all duration-200 ease-in-out rounded-full
                  ${status === AppStatus.ANALYZING ? 'bg-slate-400 cursor-not-allowed' : 'bg-slate-900 hover:bg-brand-600 shadow-lg hover:shadow-brand-500/30'}
                `}
              >
                {status === AppStatus.ANALYZING ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {t.analyzing}
                  </>
                ) : (
                  <>
                    {t.run}
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 ml-2 group-hover:translate-x-0.5 transition-transform">
                      <path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" />
                    </svg>
                  </>
                )}
              </button>
           </div>
           {errorMsg && (
              <div className="mt-4 p-3 bg-red-100 text-red-700 text-sm rounded-md pointer-events-auto">
                {errorMsg}
              </div>
            )}
        </div>

        {/* Results Section */}
        {status === AppStatus.COMPLETE && result && (
          <div id="results">
             <div className="flex items-center gap-4 mb-6">
                <div className="h-px bg-slate-200 flex-grow"></div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{t.resultsHeader}</span>
                <div className="h-px bg-slate-200 flex-grow"></div>
             </div>
            <ResultsPanel result={result} language={language} />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
