# Supratim Hazarika: portfolio

Next.js 16, React 19, TypeScript, Tailwind 3, GSAP, Lenis and hand-written WebGPU.

```sh
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run lint && npm run typecheck
```

## Editing content

| File | What it holds |
| --- | --- |
| `content/site.ts` | Name, intro, links, availability, `resumeUrl`, `leetcodeUrl` |
| `content/experience.ts` | Timeline eras and milestones |
| `content/projects.ts` | Project cards, case studies, diagrams |
| `content/skills.ts` | Skills and where each was used |
| `content/activity.ts` | Repository notes and the offline snapshot |

To show the resume button, put the PDF in `public/` and set `resumeUrl`.

## Environment

Copy `.env.example` to `.env.local`. Every value is optional.

| Without | What visitors see |
| --- | --- |
| `RAG_API_URL` | Ask AI shows matching passages from the site, labelled as not AI-written |
| `GMAIL_USER`, `GMAIL_PASS` | The contact form offers a pre-filled email instead |
| `GITHUB_TOKEN` | The activity chart shows sample data, labelled as sample |

GitHub data is cached for six hours. Set the token before building.

## Hero graphics

`components/gpu/Backdrop.tsx` picks a renderer: WebGPU, then Canvas 2D, then a single still frame for reduced motion. It lowers resolution, then steps down a renderer, if frames stay slow, and stops drawing when off screen. With no JavaScript, a CSS pattern stands in.

XP, levels and badges (`lib/store.ts`) are cosmetic. Nothing is locked behind them.
