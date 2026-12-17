export type ArtName =
  | 'server' | 'schema' | 'dashboard' | 'auth' | 'api' | 'mfe' | 'chat' | 'ship'
  | 'neural' | 'rag' | 'drift' | 'shortener' | 'resume' | 'plants' | 'blog' | 'docs';

export interface Milestone {
  id: string;
  era: string;
  when: string;
  org: string;
  title: string;
  text: string;
  tags: string[];
  art: ArtName;
}

/** Eras are the tabs above the timeline. Every milestone belongs to one. */
export const eras = [
  { id: '2019', label: '2019', org: 'Tardigrade', color: 2 },
  { id: '2021', label: '2021', org: 'Applaunch', color: 3 },
  { id: '2022', label: '2022', org: 'Reliance Jio', color: 4 },
  { id: 'now', label: 'Now', org: 'Applied AI', color: 5 },
];

export const milestones: Milestone[] = [
  {
    id: 'tardigrade-web', era: '2019', when: 'Apr 2019 – Feb 2021', org: 'Tardigrade Technologies',
    title: 'Startup fullstack', text: 'First engineering role. Built fullstack web platforms in a fast-moving startup.',
    tags: ['Node.js', 'Express'], art: 'server',
  },
  {
    id: 'tardigrade-data', era: '2019', when: 'Apr 2019 – Feb 2021', org: 'Tardigrade Technologies',
    title: 'Schemas & integrations', text: 'Designed database schemas and wired third-party APIs into the product.',
    tags: ['Databases', 'APIs'], art: 'schema',
  },
  {
    id: 'applaunch-dash', era: '2021', when: 'Oct 2021 – Sep 2022', org: 'Applaunch.io',
    title: 'Leading dashboards', text: 'Led fullstack dashboard delivery, from React UI to Node and Express APIs.',
    tags: ['React', 'Project lead'], art: 'dashboard',
  },
  {
    id: 'applaunch-auth', era: '2021', when: 'Oct 2021 – Sep 2022', org: 'Applaunch.io',
    title: 'Auth for clients', text: 'Implemented JWT authentication and authorization for client systems.',
    tags: ['JWT', 'Security'], art: 'auth',
  },
  {
    id: 'applaunch-api', era: '2021', when: 'Oct 2021 – Sep 2022', org: 'Applaunch.io',
    title: 'Workflow APIs', text: 'Designed REST APIs for complex workflows and data processing.',
    tags: ['REST', 'Node.js'], art: 'api',
  },
  {
    id: 'jio-mfe', era: '2022', when: 'Sep 2022 – Present', org: 'Reliance Jio · SDE-2',
    title: 'Jio Assist', text: 'Production features on a Micro Frontend platform that 50,000+ support agents use daily.',
    tags: ['React', 'Micro Frontends'], art: 'mfe',
  },
  {
    id: 'jio-chat', era: '2022', when: 'Sep 2022 – Present', org: 'Reliance Jio · SDE-2',
    title: 'JioChat', text: 'Contributed to JioChat and worked with the team on real-time messaging architecture.',
    tags: ['Real-time', 'Messaging'], art: 'chat',
  },
  {
    id: 'jio-ship', era: '2022', when: 'Sep 2022 – Present', org: 'Reliance Jio · SDE-2',
    title: 'Shipping across teams', text: 'REST integrations, edge cases and performance work with backend, QA and product.',
    tags: ['TypeScript', 'Docker', 'AWS EC2'], art: 'ship',
  },
  {
    id: 'ai-iiitb', era: 'now', when: 'In progress', org: 'IIIT Bangalore',
    title: 'EPGP in AI & ML', text: 'Executive post-graduate programme, alongside the day job. Focus on Generative AI.',
    tags: ['Machine Learning', 'GenAI'], art: 'neural',
  },
  {
    id: 'ai-rag', era: 'now', when: 'Jul 2026', org: 'Personal project',
    title: 'Ask AI ships', text: 'A RAG service that answers questions about my work, built with FastAPI and Qdrant.',
    tags: ['RAG', 'FastAPI', 'Qdrant'], art: 'rag',
  },
  {
    id: 'ai-mlops', era: 'now', when: 'IIIT Bangalore coursework', org: 'MLOps',
    title: 'Predictive maintenance', text: 'Model selection, tuning, drift checks and explainability on machine-failure data.',
    tags: ['MLflow', 'SHAP'], art: 'drift',
  },
];
