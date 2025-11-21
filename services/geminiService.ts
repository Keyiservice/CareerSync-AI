import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult, Language } from "../types";

const getAnalysisSchema = (language: Language): Schema => {
  const isZh = language === 'zh';
  return {
    type: Type.OBJECT,
    properties: {
      matchScore: {
        type: Type.NUMBER,
        description: isZh 
          ? "0到100的分数，表示候选人与职位的匹配程度。" 
          : "A score from 0 to 100 indicating how well the candidate matches the job.",
      },
      summary: {
        type: Type.STRING,
        description: isZh 
          ? "匹配情况的简要执行摘要（使用中文）。" 
          : "A concise executive summary of the match.",
      },
      strengths: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: isZh 
          ? "候选人针对该职位拥有的核心优势列表（使用中文）。" 
          : "List of key strengths the candidate possesses relevant to this job.",
      },
      gaps: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: isZh 
          ? "针对职位描述的技能缺失或经验差距列表（使用中文）。" 
          : "List of missing skills or experience gaps tailored to the job description.",
      },
      tailoredResume: {
        type: Type.STRING,
        description: isZh 
          ? "完整的简历重写版本（Markdown格式），突出该职位的相关经验。保持真实性但优化措辞。如果原内容是英文，请翻译成中文。" 
          : "A full markdown version of the resume, rewritten to highlight relevant experience and keywords for this specific job. Maintain truthfulness but optimize phrasing.",
      },
      interviewPrep: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            tip: { type: Type.STRING },
            idealAnswerKeyPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ["question", "tip", "idealAnswerKeyPoints"],
        },
        description: isZh 
          ? "3-5个潜在面试问题列表，包含提示和关键回答要点（使用中文）。" 
          : "List of 3-5 potential interview questions with tips and key answer points.",
      },
    },
    required: ["matchScore", "summary", "strengths", "gaps", "tailoredResume", "interviewPrep"],
  };
};

export const analyzeJobMatch = async (
  resumeText: string,
  jobDescription: string,
  language: Language = 'en'
): Promise<AnalysisResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey });

  let prompt = "";

  if (language === 'zh') {
    prompt = `
      你是一位专业的猎头顾问和职业发展教练。
      
      请针对提供的【目标职位描述】分析【候选人简历】。
      
      ---
      【候选人简历】:
      ${resumeText}
      
      【目标职位描述】:
      ${jobDescription}
      ---
      
      请完成以下任务，并严格**全称使用简体中文**输出所有结果：
      
      1. **差距分析**：深入分析候选人为何适合或不适合该职位，识别核心差距。
      2. **简历重写**：根据职位描述的关键词，重写简历（Markdown格式）。请优化措辞以突出相关经验。即使原简历或JD是英文，也必须**翻译成中文**并输出。
      3. **面试准备**：根据候选人的薄弱环节或职位的高要求，生成3-5个高难度面试问题，并提供回答技巧和关键点。
      
      输出必须符合 JSON Schema 格式。
    `;
  } else {
    prompt = `
      You are an expert Executive Career Coach and Recruiter.
      
      Please analyze the following Candidate Resume against the provided Job Description.
      
      CANDIDATE RESUME:
      ${resumeText}
      
      JOB DESCRIPTION:
      ${jobDescription}
      
      Perform a deep gap analysis. Identify why this candidate is a good fit or where they fall short.
      Then, rewrite the resume (in Markdown format) to specifically target this role, using keywords from the job description where honest and applicable.
      Finally, generate a list of difficult interview questions likely to be asked for this specific role based on the candidate's weak points or the job's high requirements.

      IMPORTANT: Provide the output in English.
    `;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: getAnalysisSchema(language),
        temperature: 0.4,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from AI");
    }

    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    throw error;
  }
};

export const extractTextFromPdf = async (base64Data: string): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key is missing");
  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: "application/pdf",
            data: base64Data
          }
        },
        { text: "Please extract the full text from this resume PDF. Output only the text content, preserving the structure as much as possible." }
      ]
    }
  });

  return response.text || "";
};

export const extractJobInfoFromHtml = async (htmlContent: string, language: Language = 'en'): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key is missing");
  const ai = new GoogleGenAI({ apiKey });
  
  // Truncate extremely large HTML to prevent payload issues (limit to ~300KB characters)
  const truncatedHtml = htmlContent.length > 300000 
    ? htmlContent.substring(0, 300000) 
    : htmlContent;
  
  const systemPrompt = language === 'zh' 
    ? "你是一个网页解析助手。请分析以下招聘网页的 HTML 内容。只提取【职位描述】、【岗位职责】和【任职要求】。忽略导航、页脚、脚本和侧边栏广告。输出干净的纯文本。如果原文包含英文，请将其翻译为简体中文，保留专业术语（如 React, Java 等）。"
    : "You are a parser. Analyze the following HTML content from a job posting webpage. Extract only the Job Description, Responsibilities, and Requirements. Ignore navigation, footers, scripts, and sidebar ads. Output clean plain text.";

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: {
      parts: [
        { text: systemPrompt },
        { text: truncatedHtml }
      ]
    }
  });
  
  return response.text || "";
};
