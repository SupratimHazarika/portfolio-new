import type { ArtName } from './experience';

export interface FlowNode { id: string; label: string; detail: string }
export interface Project {
  slug: string;
  title: string;
  kind: string;
  status?: string;
  featured?: boolean;
  summary: string;
  tags: string[];
  image?: { src: string; width: number; height: number; alt: string };
  art?: ArtName;
  repo?: string;
  live?: string;
  liveLabel?: string;
  linkNote?: string;
  sections: { heading: string; body: string[] }[];
  flow?: { title: string; nodes: FlowNode[] };
  results?: { value: string; label: string }[];
  resultsNote?: string;
  filter: 'AI' | 'Backend' | 'Fullstack' | 'Frontend';
}

const gh = 'https://github.com/SupratimHazarika';

export const projects: Project[] = [
  {
    slug: 'ask-ai', title: 'Ask AI about me', kind: 'RAG assistant', featured: true, filter: 'AI',
    summary: 'A portfolio assistant that answers from my resume, and says so when the answer isn’t there.',
    tags: ['FastAPI', 'Qdrant', 'Llama 3.1', 'Inngest'],
    image: { src: '/projects/ask-ai.png', width: 1024, height: 551, alt: 'Ask AI chat answering questions about experience, with sources listed' },
    repo: `${gh}/prod-grad-rag-app`, live: '/#ask-ai', liveLabel: 'Try it here',
    sections: [
      { heading: 'The problem', body: ['Recruiters skim. A chat box that can answer “has this person worked with X?” is quicker than a PDF, but only if it never makes things up.'] },
      { heading: 'How it works', body: [
        'A PDF is split into overlapping chunks, embedded with MiniLM and stored in Qdrant. At question time the same model embeds the question, Qdrant returns the closest chunks, and Llama 3.1 8B on Groq writes an answer from those chunks only.',
        'Ingestion runs as an Inngest function with separate load and upsert steps, so a failed step can be retried without repeating the whole job.',
      ] },
      { heading: 'Decisions worth noting', body: [
        'Chunk IDs are derived from the source and position, so re-ingesting a file overwrites its vectors instead of duplicating them.',
        'If Groq is down, the API returns the retrieved passages rather than an error. Temperature stays at 0.2 and the system prompt tells the model to admit when the context has no answer.',
        'The first version used OpenAI. I moved embeddings to Hugging Face and generation to Groq when the quota ran out; the pipeline around them barely changed.',
      ] },
    ],
    flow: { title: 'From PDF to answer', nodes: [
      { id: 'pdf', label: 'PDF ingestion', detail: 'An Inngest event starts the job. LlamaIndex’s PDFReader extracts the text.' },
      { id: 'chunk', label: 'Chunking', detail: 'SentenceSplitter cuts the text into chunks of 1,000 tokens with a 200-token overlap, so ideas aren’t lost at the edges.' },
      { id: 'embed', label: 'Embeddings', detail: 'all-MiniLM-L6-v2 on Hugging Face turns every chunk into 384 numbers.' },
      { id: 'qdrant', label: 'Qdrant', detail: 'Vectors are upserted with their text and source, using deterministic IDs.' },
      { id: 'retrieve', label: 'Retrieval', detail: 'The question is embedded with the same model. Qdrant returns the top-k closest chunks.' },
      { id: 'llm', label: 'Generation', detail: 'Llama 3.1 8B on Groq answers using only the retrieved context, and returns the sources.' },
    ] },
  },
  {
    slug: 'predictive-maintenance', title: 'Predictive maintenance', kind: 'ML pipeline', status: 'IIIT Bangalore coursework', filter: 'AI',
    summary: 'Predicting which way a machine will fail when almost none of them do.',
    tags: ['XGBoost', 'MLflow', 'Optuna', 'SHAP'], art: 'drift',
    linkNote: 'This was an assignment notebook, so there is no public repository.',
    sections: [
      { heading: 'The problem', body: ['Failures are rare. A model that always predicts “no failure” looks excellent on accuracy and is useless on the shop floor. The task: classify the failure type from sensor readings, and know when to stop trusting the model.'] },
      { heading: 'The approach', body: [
        'Pandera validates every batch. SMOTE balances the classes, on the training split only, so no synthetic points leak into validation. Four models are compared in MLflow by macro F1, then XGBoost is tuned with 30 Optuna trials.',
        'Two engineered features did a lot of work: mechanical power (torque × speed) became the top driver for power failures, and the temperature difference became the top driver for heat failures.',
      ] },
      { heading: 'What didn’t work', body: ['Tool-wear failure stayed hard to predict. With around 30 real training samples, SMOTE can balance the counts but can’t invent real variety. The fix is more labelled data, not more tuning.'] },
    ],
    flow: { title: 'The pipeline', nodes: [
      { id: 'validate', label: 'Pandera', detail: 'Schema checks on types and value ranges. Passing means the data is valid, not that it looks like the training data.' },
      { id: 'features', label: 'Features', detail: 'Mechanical power and temperature difference are derived from the raw sensors.' },
      { id: 'smote', label: 'SMOTE', detail: 'Oversampling happens after the split, on training data only.' },
      { id: 'mlflow', label: 'MLflow', detail: 'Logistic Regression, Random Forest, XGBoost and LightGBM are logged and compared.' },
      { id: 'optuna', label: 'Optuna', detail: '30 trials tune XGBoost for macro F1. The winner goes to the model registry.' },
      { id: 'shap', label: 'SHAP', detail: 'Explained class by class: each failure type has its own main driver.' },
      { id: 'evidently', label: 'Evidently', detail: 'The normal batch shows 0 of 5 features drifting. Under stress, speed, torque and tool wear all drift, which argues for retraining.' },
    ] },
    results: [
      { value: '0.757', label: 'macro F1, tuned XGBoost' },
      { value: '0.531', label: 'macro F1, logistic regression' },
      { value: '3 of 5', label: 'features drifting under stress' },
    ],
    resultsNote: 'Validation-split results from the course dataset.',
  },
  {
    slug: 'url-shortener', title: 'URL shortener', kind: 'Backend', filter: 'Backend',
    summary: 'A redirect service built in phases, then load-tested until the bottleneck moved.',
    tags: ['Node.js', 'PostgreSQL', 'Redis', 'Jest'], art: 'shortener', repo: `${gh}/prod-grade-url-shortener`,
    sections: [
      { heading: 'The idea', body: ['Anyone can shorten a URL. The interesting part is keeping redirects fast and correct under load, with code that can change its storage layer without a rewrite. This one started in memory and moved to PostgreSQL behind the same repository interface.'] },
      { heading: 'The design', body: [
        'Routes, controllers, services and repositories each have one job. Short codes are Base62-encoded IDs from a database sequence: deterministic, with no collisions.',
        'Redirects read through Redis using cache-aside with a one-hour TTL. PostgreSQL stays the source of truth.',
      ] },
      { heading: 'Trade-offs', body: ['Sequential codes are guessable. That was accepted on purpose for this phase; rate limiting and protection against enumeration are planned next.'] },
    ],
    flow: { title: 'What happens on a redirect', nodes: [
      { id: 'req', label: 'GET /:code', detail: 'The route maps the request. The controller handles the response: a 302, or a 404 when nothing matches.' },
      { id: 'svc', label: 'Service', detail: 'Holds the business logic. It knows nothing about Express or SQL, which makes it easy to unit test.' },
      { id: 'redis', label: 'Redis', detail: 'Looks for short:<code> on a dedicated read connection. A hit returns straight away.' },
      { id: 'pg', label: 'PostgreSQL', detail: 'On a miss, the repository looks the code up in the source of truth.' },
      { id: 'fill', label: 'Fill cache', detail: 'The result is cached for an hour, so the next visitor skips the database.' },
    ] },
    results: [
      { value: '17.4k', label: 'requests/s, up from 12.2k' },
      { value: '66 ms', label: 'P99 latency, down from 99 ms' },
      { value: '57 ms', label: 'average latency, down from 81 ms' },
    ],
    resultsNote: 'Local autocannon runs: 100 connections, 30 seconds, one hot short code, before and after Redis.',
  },
  {
    slug: 'career-tailor', title: 'Career Tailor', kind: 'AI product', status: 'In progress', filter: 'AI',
    summary: 'An app to tailor job applications. The foundations are in; the AI features are next.',
    tags: ['React 19', 'FastAPI', 'PostgreSQL', 'Zustand'], art: 'resume',
    linkNote: 'Not public yet.',
    sections: [
      { heading: 'The idea', body: ['Tailoring a resume to every role is slow, repetitive work. Career Tailor aims to make it a short review instead of a rewrite.'] },
      { heading: 'Where it stands', body: ['Early. The frontend and API are scaffolded with tooling, tests and structure in place. No AI feature has shipped yet, so there is nothing to demo.'] },
      { heading: 'Foundations', body: ['The frontend uses React 19, TypeScript, TanStack Query, Zustand and Zod-validated forms. The backend is FastAPI with SQLAlchemy and Alembic, and dependencies chosen for PostgreSQL and JWT auth.'] },
    ],
    flow: { title: 'The foundations', nodes: [
      { id: 'ui', label: 'React 19', detail: 'Vite and TypeScript, with linting, formatting and tests running from the start.' },
      { id: 'state', label: 'Query + Zustand', detail: 'TanStack Query for server state and Zustand for client state, kept apart.' },
      { id: 'api', label: 'FastAPI', detail: 'A layered backend: API, services, repositories and schemas. Only health endpoints are live so far.' },
      { id: 'db', label: 'PostgreSQL', detail: 'Planned storage through SQLAlchemy, with Alembic for migrations.' },
    ] },
  },
  {
    slug: 'farmroots', title: 'FarmRoots', kind: 'Frontend', filter: 'Frontend',
    summary: 'A storefront concept for an online plant nursery, designed to feel calm and easy to browse.',
    tags: ['React', 'React Router', 'Tailwind CSS'], art: 'plants', repo: `${gh}/farm_roots`,
    sections: [
      { heading: 'The concept', body: ['Buying plants online should feel like walking through a nursery. FarmRoots leads with categories such as indoor plants, easy-care picks and ceramic pots, then popular choices and the story behind the shop.'] },
      { heading: 'The build', body: ['A React 18 single-page app with React Router and Tailwind. Categories, carousel, testimonials and information bars are separate, reusable components. It covers the home and login screens and has no backend.'] },
    ],
    flow: { title: 'How the page is put together', nodes: [
      { id: 'router', label: 'React Router', detail: 'Two routes: home and login.' },
      { id: 'home', label: 'Home', detail: 'Composes the sections and owns the images passed into them.' },
      { id: 'parts', label: 'Sections', detail: 'Categories, carousel, about and testimonials, each self-contained.' },
      { id: 'bars', label: 'Shared UI', detail: 'Section headings and information bars take their content and colours as props.' },
    ] },
  },
  {
    slug: 'food-ordering', title: 'Food ordering', kind: 'Fullstack', filter: 'Fullstack',
    summary: 'A takeaway platform from search to order, with authentication at both ends.',
    tags: ['React', 'Node.js', 'Auth0', 'Multer'],
    image: { src: '/projects/food-ordering.png', width: 1024, height: 554, alt: 'Food ordering home page with a city search bar and app screenshots' },
    linkNote: 'No public repository or demo.',
    sections: [
      { heading: 'The build', body: ['A React frontend and a Node.js backend, with REST APIs covering the core ordering flows. Auth0 handles login and JWTs protect the API. Restaurant images are uploaded through Multer.'] },
      { heading: 'What it shows', body: ['Ownership of the whole path: interface, API and authentication.'] },
    ],
    flow: { title: 'A request, end to end', nodes: [
      { id: 'ui', label: 'React', detail: 'Search, browse and order.' },
      { id: 'auth', label: 'Auth0', detail: 'Handles login and issues the token.' },
      { id: 'jwt', label: 'JWT check', detail: 'The API verifies the token before any protected route runs.' },
      { id: 'api', label: 'REST API', detail: 'Node.js endpoints for the ordering flows, with Multer for image uploads.' },
    ] },
  },
  {
    slug: 'wilm', title: 'Wilm System', kind: 'Content platform', status: 'Private', filter: 'Fullstack',
    summary: 'A content platform where creators run themed rooms and set their own prices.',
    tags: ['React', 'Redux-Saga', 'Node.js', 'MongoDB'],
    image: { src: '/projects/wilm.png', width: 1904, height: 943, alt: 'Wilm System dashboard showing recommended rooms by category' },
    linkNote: 'Private and unreleased, so there is no link to share.',
    sections: [
      { heading: 'The product', body: ['Creators upload content across many categories, organise it into main rooms with sub-rooms, and charge different visitors different prices. iOS and Android apps were built alongside the website.'] },
      { heading: 'The build', body: ['React with Redux for state and Redux-Saga between the interface and the API, on Node.js, Express and MongoDB. Lazy loading and server-side rendering keep the pages quick.'] },
    ],
  },
  {
    slug: 'get-it', title: 'Get It', kind: 'Dashboard', filter: 'Frontend',
    summary: 'A promotions dashboard for stores: reach, conversion and what’s running now.',
    tags: ['React'],
    image: { src: '/projects/getit.png', width: 1341, height: 624, alt: 'Get It promotions dashboard with overall stats and a promotions table' },
    linkNote: 'No public repository or demo.',
    sections: [
      { heading: 'The build', body: ['A React admin for managing promotions, stores, city geofences and accounts. Staff can filter promotions by status, sort by reach or conversion, and export the results to a spreadsheet.'] },
    ],
  },
  {
    slug: 'blog-platform', title: 'Blog platform', kind: 'GraphQL', filter: 'Fullstack',
    summary: 'A blogging platform with GraphQL APIs and content that’s managed, not hard-coded.',
    tags: ['GraphQL', 'React'], art: 'blog', repo: `${gh}/my-app`, live: 'https://my-app-blog.vercel.app/',
    sections: [
      { heading: 'The build', body: ['A modular blog where posts come from a GraphQL API, so publishing never needs a code change.'] },
    ],
  },
  {
    slug: 'realtime-docs', title: 'Realtime docs', kind: 'Collaboration', filter: 'Fullstack',
    summary: 'A document editor where everyone in the same room sees every change as it happens.',
    tags: ['JavaScript', 'Real-time'], art: 'docs', repo: `${gh}/Realtime-Doc-Editor-frontend`,
    sections: [
      { heading: 'The build', body: ['Create a document, share the room, and edits reach everyone in it in real time. The frontend and backend live in separate repositories.'] },
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
