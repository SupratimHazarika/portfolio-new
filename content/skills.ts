export interface Skill { name: string; note: string; projects?: string[] }
export interface SkillGroup { id: string; label: string; color: number; blurb: string; skills: Skill[] }

export const skillGroups: SkillGroup[] = [
  {
    id: 'frontend', label: 'Frontend', color: 1, blurb: 'Where I’ve spent most of my career.',
    skills: [
      { name: 'React.js', note: 'My daily tool. Production features and shared modules for Jio Assist.', projects: ['food-ordering', 'farmroots'] },
      { name: 'Next.js', note: 'Runs this site, including the API routes behind Ask AI.', projects: ['ask-ai'] },
      { name: 'TypeScript', note: 'Default for anything new, at work and in my own projects.', projects: ['career-tailor'] },
      { name: 'JavaScript', note: 'The language under all of it, in browsers and on servers.', projects: ['url-shortener'] },
      { name: 'Micro Frontends', note: 'How Jio Assist is split, so domains can ship on their own.' },
      { name: 'Tailwind CSS', note: 'Quick, consistent styling in personal and product work.', projects: ['farmroots'] },
      { name: 'Zustand', note: 'Small client-side stores, kept apart from server data.', projects: ['career-tailor'] },
      { name: 'TanStack Query', note: 'Caching and syncing server state.', projects: ['career-tailor'] },
      { name: 'GraphQL', note: 'Queries and content APIs for a blogging platform.', projects: ['blog-platform'] },
    ],
  },
  {
    id: 'backend', label: 'Backend', color: 2, blurb: 'Enough to own a feature end to end.',
    skills: [
      { name: 'Node.js', note: 'Services and APIs since my first role in 2019.', projects: ['url-shortener', 'food-ordering'] },
      { name: 'Express.js', note: 'Thin routes and controllers over testable services.', projects: ['url-shortener'] },
      { name: 'Python', note: 'My language for AI services and ML notebooks.', projects: ['ask-ai', 'predictive-maintenance'] },
      { name: 'FastAPI', note: 'Serves the RAG pipeline behind Ask AI.', projects: ['ask-ai', 'career-tailor'] },
      { name: 'REST APIs', note: 'Designed for client workflows at Applaunch, integrated daily at Jio.' },
    ],
  },
  {
    id: 'ai', label: 'AI / ML', color: 3, blurb: 'What I’m studying and shipping now.',
    skills: [
      { name: 'RAG', note: 'Ingestion, chunking, retrieval and grounded answers, end to end.', projects: ['ask-ai'] },
      { name: 'LLMs', note: 'Llama 3.1 on Groq in production, with prompts that allow “I don’t know”.', projects: ['ask-ai'] },
      { name: 'Embeddings', note: 'MiniLM sentence vectors for semantic search.', projects: ['ask-ai'] },
      { name: 'Vector databases', note: 'Qdrant, with deterministic IDs for safe re-ingestion.', projects: ['ask-ai'] },
      { name: 'Hugging Face', note: 'Hosted inference for embeddings.', projects: ['ask-ai'] },
      { name: 'LangChain concepts', note: 'Chains, retrievers and agents. I know the ideas; Ask AI uses LlamaIndex.' },
      { name: 'MLflow', note: 'Experiment tracking and a model registry.', projects: ['predictive-maintenance'] },
      { name: 'Scikit-learn', note: 'Baselines, splits and metrics.', projects: ['predictive-maintenance'] },
    ],
  },
  {
    id: 'infra', label: 'Data & infra', color: 5, blurb: 'Where it all has to run.',
    skills: [
      { name: 'PostgreSQL', note: 'Source of truth for the URL shortener.', projects: ['url-shortener'] },
      { name: 'MongoDB', note: 'Document storage for content-heavy apps.', projects: ['wilm'] },
      { name: 'Redis', note: 'Cache-aside reads that took the database off the hot path.', projects: ['url-shortener'] },
      { name: 'Docker', note: 'Packages the RAG service; part of deployment work at Jio.', projects: ['ask-ai'] },
      { name: 'Git & GitHub', note: 'Branches, reviews and a little GitHub Actions.' },
      { name: 'Cloud deployment', note: 'AWS EC2 at Jio. Render, Netlify and Vercel for my own work.', projects: ['ask-ai'] },
    ],
  },
];
