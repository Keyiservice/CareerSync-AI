import React, { useState, useRef } from 'react';
import { SectionCard } from './ui/SectionCard';
import { Language } from '../types';
import { extractTextFromPdf, extractJobInfoFromHtml } from '../services/geminiService';

interface InputPanelProps {
  resume: string;
  setResume: (val: string) => void;
  jobDesc: string;
  setJobDesc: (val: string) => void;
  language: Language;
}

export const InputPanel: React.FC<InputPanelProps> = ({ resume, setResume, jobDesc, setJobDesc, language }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = {
    resumeTitle: language === 'en' ? "Your Profile / Resume" : "您的个人简历",
    resumePlaceholder: language === 'en' ? "Paste your full resume here..." : "在此粘贴您的完整简历...",
    jobTitle: language === 'en' ? "Target Job Description" : "目标职位描述",
    jobPlaceholder: language === 'en' ? "Paste the job description, requirements, and responsibilities here..." : "在此粘贴职位描述、要求和职责...",
    uploadBtn: language === 'en' ? "Upload PDF/Word" : "上传 PDF/Word",
    fetchBtn: language === 'en' ? "Fetch URL" : "从网址获取",
    enterUrl: language === 'en' ? "Enter Job URL..." : "输入职位详情页链接...",
    fetching: language === 'en' ? "Fetching..." : "获取中...",
    uploading: language === 'en' ? "Processing..." : "处理中...",
    errorFetch: language === 'en' ? "Failed to fetch. Site might block access." : "获取失败。该网站可能阻止了访问，或内容无法解析。",
    tryManual: language === 'en' ? "Try pasting the text manually." : "请尝试手动粘贴文本。",
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      if (file.type === 'application/pdf') {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
          const base64Data = (reader.result as string).split(',')[1];
          try {
            const text = await extractTextFromPdf(base64Data);
            setResume(text);
          } catch (err) {
            alert(language === 'zh' ? "AI解析PDF失败。" : "Failed to parse PDF via AI.");
            console.error(err);
          } finally {
            setIsUploading(false);
          }
        };
      } else if (
        file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
        file.name.endsWith('.docx')
      ) {
        const reader = new FileReader();
        reader.onload = async (e) => {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          // @ts-ignore
          if (typeof window.mammoth !== 'undefined') {
            // @ts-ignore
            window.mammoth.extractRawText({ arrayBuffer: arrayBuffer })
              .then((result: any) => {
                setResume(result.value);
                setIsUploading(false);
              })
              .catch((err: any) => {
                console.error(err);
                alert(language === 'zh' ? "Word文档解析失败。" : "Failed to parse Word document.");
                setIsUploading(false);
              });
          } else {
             alert(language === 'zh' ? "文档解析器尚未加载完成，请稍候。" : "Document parser not loaded yet. Please wait a moment.");
             setIsUploading(false);
          }
        };
        reader.readAsArrayBuffer(file);
      } else if (file.type === 'text/plain') {
        const text = await file.text();
        setResume(text);
        setIsUploading(false);
      } else {
        alert(language === 'zh' ? "不支持的文件格式。请使用 PDF, DOCX 或 TXT。" : "Unsupported file format. Please use PDF, DOCX, or TXT.");
        setIsUploading(false);
      }
    } catch (error) {
      console.error(error);
      setIsUploading(false);
    }
  };

  const handleUrlFetch = async () => {
    let url = urlInput.trim();
    if (!url) return;
    
    // Normalize URL to ensure it has a protocol
    if (!/^https?:\/\//i.test(url)) {
      url = 'https://' + url;
    }

    setIsFetching(true);
    
    try {
      // Use corsproxy.io for better reliability with redirects and headers
      const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
      
      const response = await fetch(proxyUrl);
      if (!response.ok) throw new Error(`Proxy response status: ${response.status}`);
      
      // Get buffer first to handle encoding
      const buffer = await response.arrayBuffer();
      
      // Default to UTF-8
      let decoder = new TextDecoder('utf-8');
      let htmlText = decoder.decode(buffer);

      // Heuristic: check for common GBK/GB2312 meta tags usually found in older Chinese sites (51job, zhaopin, etc.)
      // If found, re-decode using gbk
      if (htmlText.match(/<meta[^>]*charset=["']?(gbk|gb2312)["']?/i)) {
        try {
          decoder = new TextDecoder('gbk');
          htmlText = decoder.decode(buffer);
        } catch (e) {
          console.warn("GBK decoding not supported by browser, falling back to UTF-8", e);
        }
      }

      if (!htmlText || htmlText.length < 50) throw new Error('Content too short or empty');
      
      const extractedText = await extractJobInfoFromHtml(htmlText, language);
      setJobDesc(extractedText);
      setShowUrlInput(false);
      setUrlInput('');
    } catch (error) {
      console.error("URL Fetch Error:", error);
      alert(`${t.errorFetch}\n${t.tryManual}`);
    } finally {
      setIsFetching(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Resume Section */}
      <SectionCard 
        title={t.resumeTitle} 
        className="h-[500px]"
        icon={
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
          </svg>
        }
        actions={
          <>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".pdf,.docx,.txt" 
              onChange={handleFileUpload} 
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="text-xs flex items-center gap-1 font-medium text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 px-2.5 py-1.5 rounded-md transition-colors"
            >
              {isUploading ? (
                <svg className="animate-spin h-3 w-3 text-brand-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                  <path fillRule="evenodd" d="M4.5 2A1.5 1.5 0 003 3.5v13A1.5 1.5 0 004.5 18h11a1.5 1.5 0 001.5-1.5V7.621a1.5 1.5 0 00-.44-1.06l-4.12-4.122A1.5 1.5 0 0011.378 2H4.5zm4.75 6.75V4.5a.75.75 0 011.5 0v4.25h4.25a.75.75 0 010 1.5h-4.25v4.25a.75.75 0 01-1.5 0v-4.25H5a.75.75 0 010-1.5h4.25z" clipRule="evenodd" />
                </svg>
              )}
              {isUploading ? t.uploading : t.uploadBtn}
            </button>
          </>
        }
      >
        <textarea
          className="w-full h-full p-6 resize-none focus:outline-none focus:bg-slate-50 transition-colors text-sm leading-relaxed text-slate-700 font-mono"
          placeholder={t.resumePlaceholder}
          value={resume}
          onChange={(e) => setResume(e.target.value)}
        />
      </SectionCard>

      {/* Job Description Section */}
      <SectionCard 
        title={t.jobTitle} 
        className="h-[500px]"
        icon={
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.632-1.22a2.754 2.754 0 01-.673-.38m0 0A2.18 2.18 0 014.75 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0" />
          </svg>
        }
        actions={
          <button 
            onClick={() => setShowUrlInput(!showUrlInput)}
            className="text-xs flex items-center gap-1 font-medium text-slate-600 hover:text-brand-600 bg-white hover:bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-md transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
              <path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" />
            </svg>
            {t.fetchBtn}
          </button>
        }
      >
        {showUrlInput && (
          <div className="p-3 bg-slate-50 border-b border-slate-100 flex gap-2">
            <input 
              type="text" 
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder={t.enterUrl}
              className="flex-1 text-sm border border-slate-300 rounded px-2 py-1 focus:outline-none focus:border-brand-500"
              onKeyDown={(e) => e.key === 'Enter' && handleUrlFetch()}
            />
            <button 
              onClick={handleUrlFetch}
              disabled={isFetching}
              className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-medium px-3 py-1 rounded transition-colors disabled:opacity-50"
            >
              {isFetching ? t.fetching : 'Go'}
            </button>
          </div>
        )}
        <textarea
          className="w-full h-full p-6 resize-none focus:outline-none focus:bg-slate-50 transition-colors text-sm leading-relaxed text-slate-700 font-mono"
          placeholder={t.jobPlaceholder}
          value={jobDesc}
          onChange={(e) => setJobDesc(e.target.value)}
        />
      </SectionCard>
    </div>
  );
};
