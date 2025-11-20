import React, { useState, useRef } from 'react';
import { AnalysisResult, Language } from '../types';
import { SectionCard } from './ui/SectionCard';
import ReactMarkdown from 'react-markdown';

interface ResultsPanelProps {
  result: AnalysisResult;
  language: Language;
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({ result, language }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'resume' | 'interview'>('overview');
  const resumeRef = useRef<HTMLDivElement>(null);

  const t = {
    tabOverview: language === 'en' ? 'Analysis Overview' : '分析概览',
    tabResume: language === 'en' ? 'Tailored Resume' : '定制简历',
    tabInterview: language === 'en' ? 'Interview Prep' : '面试准备',
    matchScore: language === 'en' ? 'Match Score' : '匹配得分',
    keyStrengths: language === 'en' ? 'Key Strengths' : '核心优势',
    idGaps: language === 'en' ? 'Identified Gaps' : '识别差距',
    aiResumeTitle: language === 'en' ? 'AI Tailored Resume' : 'AI 定制简历',
    downloadPdf: language === 'en' ? 'Download PDF' : '下载 PDF',
    copyMarkdown: language === 'en' ? 'Copy Markdown' : '复制 Markdown',
    question: language === 'en' ? 'Question' : '问题',
    proTip: language === 'en' ? 'Pro Tip:' : '专家建议:',
    keyPoints: language === 'en' ? 'Key Talking Points' : '关键回答要点'
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 70) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  const handleDownloadPdf = () => {
    const element = resumeRef.current;
    if (!element) return;

    // @ts-ignore
    if (typeof window.html2pdf === 'undefined') {
      alert(language === 'en' ? "PDF generator is loading or failed to load. Please try again." : "PDF生成器正在加载或加载失败，请重试。");
      return;
    }

    const opt = {
      margin:       [0.5, 0.5],
      filename:     'tailored_resume.pdf',
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2 },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    // @ts-ignore
    window.html2pdf().set(opt).from(element).save();
  };

  return (
    <div className="animate-fade-in-up">
      {/* Tab Navigation */}
      <div className="flex items-center gap-2 mb-6 border-b border-slate-200 pb-1">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all ${
            activeTab === 'overview'
              ? 'text-brand-600 border-b-2 border-brand-600 bg-slate-50'
              : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
          }`}
        >
          {t.tabOverview}
        </button>
        <button
          onClick={() => setActiveTab('resume')}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all ${
            activeTab === 'resume'
              ? 'text-brand-600 border-b-2 border-brand-600 bg-slate-50'
              : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
          }`}
        >
          {t.tabResume}
        </button>
        <button
          onClick={() => setActiveTab('interview')}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all ${
            activeTab === 'interview'
              ? 'text-brand-600 border-b-2 border-brand-600 bg-slate-50'
              : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
          }`}
        >
          {t.tabInterview}
        </button>
      </div>

      {/* Content Area */}
      <div className="grid grid-cols-1 gap-6">
        
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Score & Summary */}
            <div className="lg:col-span-1 space-y-6">
              <SectionCard title={t.matchScore} className="h-auto">
                <div className="p-8 flex flex-col items-center justify-center text-center">
                  <div className={`w-24 h-24 rounded-full flex items-center justify-center border-4 text-3xl font-bold mb-4 ${getScoreColor(result.matchScore)}`}>
                    {result.matchScore}%
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {result.summary}
                  </p>
                </div>
              </SectionCard>
            </div>

            {/* Strengths & Gaps */}
            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
              <SectionCard title={t.keyStrengths} icon={<span className="text-emerald-500">●</span>} className="h-full">
                <div className="p-6">
                  <ul className="space-y-3">
                    {result.strengths.map((item, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-slate-700">
                        <div className="mt-1 w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                          <svg className="w-2.5 h-2.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                        </div>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </SectionCard>

              <SectionCard title={t.idGaps} icon={<span className="text-rose-500">●</span>} className="h-full">
                <div className="p-6">
                  <ul className="space-y-3">
                    {result.gaps.map((item, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-slate-700">
                         <div className="mt-1 w-4 h-4 rounded-full bg-rose-100 flex items-center justify-center flex-shrink-0">
                          <svg className="w-2.5 h-2.5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </div>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </SectionCard>
            </div>
          </div>
        )}

        {/* RESUME TAB */}
        {activeTab === 'resume' && (
          <SectionCard 
            title={t.aiResumeTitle} 
            actions={
              <div className="flex gap-2">
                <button 
                  onClick={handleDownloadPdf}
                  className="text-xs font-medium text-slate-600 hover:text-brand-600 flex items-center gap-1 transition-colors bg-white border border-slate-200 px-3 py-1.5 rounded-md shadow-sm hover:shadow"
                >
                   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                    <path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.235a.75.75 0 10-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.129V2.75z" />
                    <path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" />
                  </svg>
                  {t.downloadPdf}
                </button>
                <button 
                  onClick={() => navigator.clipboard.writeText(result.tailoredResume)}
                  className="text-xs font-medium text-slate-600 hover:text-brand-600 flex items-center gap-1 transition-colors bg-white border border-slate-200 px-3 py-1.5 rounded-md shadow-sm hover:shadow"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                    <path d="M7 3.5A1.5 1.5 0 018.5 2h3.879a1.5 1.5 0 011.06.44l3.122 3.12A1.5 1.5 0 0117 6.622V12.5a1.5 1.5 0 01-1.5 1.5h-1v-3.379a3 3 0 00-.879-2.121L10.5 5.379A3 3 0 008.379 4.5H7v-1z" />
                    <path d="M4.5 6A1.5 1.5 0 003 7.5v9A1.5 1.5 0 004.5 18h7a1.5 1.5 0 001.5-1.5v-5.879a1.5 1.5 0 00-.44-1.06L9.44 6.439A1.5 1.5 0 008.378 6H4.5z" />
                  </svg>
                  {t.copyMarkdown}
                </button>
              </div>
            }
            className="min-h-[600px]"
          >
            <div className="p-8 overflow-y-auto max-h-[800px]">
              <div ref={resumeRef} className="prose prose-slate prose-sm max-w-none">
                <ReactMarkdown>{result.tailoredResume}</ReactMarkdown>
              </div>
            </div>
          </SectionCard>
        )}

        {/* INTERVIEW TAB */}
        {activeTab === 'interview' && (
          <div className="grid grid-cols-1 gap-4">
            {result.interviewPrep.map((item, idx) => (
              <SectionCard key={idx} title={`${t.question} ${idx + 1}`} className="bg-slate-50/50 border-slate-200">
                <div className="p-6">
                  <h4 className="text-lg font-medium text-slate-900 mb-3">{item.question}</h4>
                  <div className="bg-blue-50 text-blue-800 px-4 py-3 rounded-lg text-sm mb-4 border border-blue-100">
                    <strong>{t.proTip}</strong> {item.tip}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t.keyPoints}</p>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                      {item.idealAnswerKeyPoints.map((point, k) => (
                        <li key={k}>{point}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </SectionCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};