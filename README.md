# Verdant Visions

AI-assisted nature image generator built with Next.js. Curate prompts, choose atmospheric moods, and render landscapes via OpenAI's `gpt-image-1`.

## Quickstart

```bash
cd app
npm install
```

Create `app/.env.local` with your OpenAI key:

```bash
OPENAI_API_KEY=sk-...
```

Run locally:

```bash
npm run dev
```

## Verification

```bash
npm run lint
npm run build
```

After deploying to Vercel, confirm availability:

```bash
curl https://agentic-5f21e1f4.vercel.app
```

## Structure

- `app/src/app/page.tsx` – interactive studio UI with preset moods, inspirations, and history.
- `app/src/app/api/generate/route.ts` – server action proxying OpenAI image generation.
- `app/src/app/globals.css` & `app/src/app/page.module.css` – glassmorphism-inspired styling tuned for nature imagery.
