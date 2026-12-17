export const site = {
  name: 'Supratim Hazarika',
  firstName: 'Supratim',
  lastName: 'Hazarika',
  initials: 'SH',
  headline: 'Frontend Engineer · Applied AI Engineer',
  tagline: 'Building intelligent, scalable digital experiences.',
  location: 'Bengaluru, India',
  intro:
    'I build React interfaces at enterprise scale and the AI systems behind them. Nearly 7 years in, I ship features for a platform 50,000+ support agents use every day.',
  about: [
    'I’m an SDE-2 at Reliance Jio, where I build production features for Jio Assist: a Micro Frontend platform that customer support agents work in all day. Reusable React modules, REST integrations, and the edge cases that only show up at that size.',
    'Before Jio I was the fullstack builder at two startups: Node.js and Express services, JWT auth, database design, client dashboards. Now I’m studying AI & Machine Learning at IIIT Bangalore and putting it to work. The assistant on this page runs on a RAG service I wrote.',
  ],
  availability: 'Open to frontend, fullstack and Applied AI roles',
  contactNote:
    'I’m looking for teams building API-driven products and GenAI features that real people use. Tell me what you’re working on.',
  email: 'supratimhazarika78@gmail.com',
  links: {
    github: 'https://github.com/SupratimHazarika',
    linkedin: 'https://www.linkedin.com/in/supratim-hazarika-079808160/',
  },
  githubUser: 'SupratimHazarika',
  /** Put a PDF in /public and set its path (e.g. '/resume.pdf') to show the download button. */
  resumeUrl: null as string | null,
  /** Set to your LeetCode profile URL to show it in the DSA section. */
  leetcodeUrl: 'https://leetcode.com/u/Supratim123/' as string | null,
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
};

export const stats = [
  { value: '~7', label: 'years shipping software' },
  { value: '50K+', label: 'agents on Jio Assist daily' },
  { value: '3', label: 'companies, startup to Jio' },
];

export type LevelId = 'experience' | 'projects' | 'ai' | 'open-source';

export const levels: { id: LevelId; n: string; color: number; label: string; title: string; kicker: string; intro: string }[] = [
  {
    id: 'experience', n: '01', color: 2, label: 'Experience', title: 'Experience', kicker: 'Engineering & experience',
    intro: 'From a two-year startup crash course to a platform with 50,000+ daily users. Drag the timeline to travel.',
  },
  {
    id: 'projects', n: '02', color: 3, label: 'Projects', title: 'Projects', kicker: 'Selected work',
    intro: 'AI services, backends and interfaces. Move over a thumbnail to see its true colours, then open the case study.',
  },
  {
    id: 'ai', n: '03', color: 4, label: 'Applied AI', title: 'Applied AI', kicker: 'The lab',
    intro: 'Working demos rather than a list of buzzwords. Change the inputs, move the sliders and see what breaks.',
  },
  {
    id: 'open-source', n: '04', color: 5, label: 'Open source', title: 'Open source', kicker: 'Engineering activity',
    intro: 'What I push in public: contributions over time, low-level design practice and the repositories themselves.',
  },
];
