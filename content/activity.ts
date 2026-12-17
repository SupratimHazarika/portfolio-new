/** Used when the GitHub API can't be reached. Verified against the public profile in December 2026. */
export interface Repo { name: string; language: string | null; description: string | null; url: string; pushed: string }
const u = 'https://github.com/SupratimHazarika/';
export const repoNotes: Record<string, string> = {
  'book-my-show-lld': 'Low-level design of a ticket booking system: seat locks, bookings and payments.',
  'parking-lot-lld': 'Low-level design of a parking lot, with a hand-written min-heap.',
  'prod-grad-rag-app': 'The FastAPI RAG service behind Ask AI.',
  'prod-grade-chat-app-backend': 'A chat backend in TypeScript.',
  'huggingface-agents-course': 'Notebooks from the Hugging Face agents course.',
  'NYC-Taxi-EDA-2023': 'Exploratory data analysis of New York taxi trips.',
};
export const repoSnapshot: Repo[] = [
  ['book-my-show-lld', 'TypeScript', '2026-12-16'], ['prod-grad-rag-app', 'Python', '2026-12-03'],
  ['py-talk-ai', 'Python', '2026-08-25'], ['NYC-Taxi-EDA-2023', 'Jupyter Notebook', '2026-06-17'],
  ['parking-lot-lld', 'TypeScript', '2026-04-07'], ['prod-grade-chat-app-backend', 'TypeScript', '2026-03-17'],
  ['huggingface-agents-course', 'Jupyter Notebook', '2026-03-13'], ['prod-grade-url-shortener', 'JavaScript', '2026-01-23'],
].map(([name, language, pushed]) => ({ name, language, pushed, description: repoNotes[name] ?? null, url: u + name }));
