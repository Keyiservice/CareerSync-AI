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

export const PLACEHOLDER_RESUME_EN = `John Doe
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

export const PLACEHOLDER_JOB_EN = `Senior Frontend Engineer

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

export const PLACEHOLDER_RESUME_ZH = `张伟
高级软件工程师

个人总结：
拥有6年经验的全栈开发人员，擅长使用React、Node.js和AWS构建可扩展的Web应用程序。具有领导团队和指导初级开发人员的成熟经验。

工作经历：
高级开发工程师 @ 科技互联公司 (2020-至今)
- 主导将遗留单体应用迁移至微服务架构。
- 将网站性能提升了40%。

开发工程师 @ 创业孵化器 (2017-2020)
- 使用React和Firebase构建了初版MVP。
`;

export const PLACEHOLDER_JOB_ZH = `高级前端工程师

岗位职责：
- 使用React和TypeScript架构并构建复杂的用户界面。
- 与产品和设计团队紧密合作。
- 指导初级工程师。

任职要求：
- 5年以上React开发经验。
- 深入理解TypeScript。
- 有GraphQL经验者优先。
- 优秀的沟通能力。
`;
