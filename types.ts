export interface InterviewItem {
  question: string;
  tip: string;
  idealAnswerKeyPoints: string[];
}

export interface AnalysisResult {
  matchScore: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  tailoredResume: string;
  interviewPrep: InterviewItem[];
}

export enum AppStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export type Language = 'en' | 'zh';

export const PLACEHOLDER_RESUME = `John Doe
Senior Software Engineer

Summary:
Experienced Full Stack Developer with 6 years of experience in building scalable web applications using React, Node.js, and AWS. Proven track record of leadership and mentoring junior developers.

Experience:
Senior Developer @ TechCorp (2020-Present)
- Led migration of legacy monolith to microservices.
- Improved site performance by 40%.

Developer @ StartUpInc (2017-2020)
- Built initial MVP using React and Firebase.
`;

export const PLACEHOLDER_JOB = `Senior Frontend Engineer

Responsibilities:
- Architect and build complex user interfaces using React and TypeScript.
- Collaborate with product and design teams.
- Mentor junior engineers.

Requirements:
- 5+ years experience with React.
- Deep understanding of TypeScript.
- Experience with GraphQL is a plus.
- Strong communication skills.
`;