import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult, Language } from "../types";

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    matchScore: {
      type: Type.NUMBER,
      description: "A score from 0 to 100 indicating how well the candidate matches the job.",
    },
    summary: {
      type: Type.STRING,
      description: "A concise executive summary of the match.",
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of key strengths the candidate possesses relevant to this job.",
    },
    gaps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of missing skills or experience gaps tailored to the job description.",
    },
    tailoredResume: {
      type: Type.STRING,
      description: "A full markdown version of the resume, rewritten to highlight relevant experience and keywords for this specific job. Maintain truthfulness but optimize phrasing.",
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
      description: "List of 3-5 potential interview questions with tips and key answer points.",
    },
  },
  required: ["matchScore", "summary", "strengths", "gaps", "tailoredResume", "interviewPrep"],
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
      
      请完成以下任务，并严格**仅使用简体中文**输出所有结果（即使简历或职位是英文的，也请翻译并分析）：
      
      1. **差距分析**：深入分析候选人为何适合或不适合该职位，识别核心差距。
      2. **简历重写**：根据职位描述的关键词，重写简历（Markdown格式）。请优化措辞以突出相关经验。如果原简历是英文，**请翻译成中文**并优化。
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
        responseSchema: analysisSchema,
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

export const extractJobInfoFromHtml = async (htmlContent: string): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key is missing");
  const ai = new GoogleGenAI({ apiKey });
  
  // Truncate extremely large HTML to prevent payload issues (limit to ~300KB characters)
  const truncatedHtml = htmlContent.length > 300000 
    ? htmlContent.substring(0, 300000) 
    : htmlContent;
  
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: {
      parts: [
        { text: "You are a parser. Analyze the following HTML content from a job posting webpage. Extract only the Job Description, Responsibilities, and Requirements. Ignore navigation, footers, scripts, and sidebar ads. If the text is in Chinese, keep it in Chinese. Output clean plain text." },
        { text: truncatedHtml }
      ]
    }
  });
  
  return response.text || "";
};