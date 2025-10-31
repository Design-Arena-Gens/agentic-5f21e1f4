### Verdant Visions

Create emotive, nature-focused AI artwork with curated prompt presets and atmospheric style palettes.

## Setup

```bash
npm install
cp .env.local.example .env.local # or create manually
```

Populate `.env.local`:

```
OPENAI_API_KEY=sk-your-key
```

## Development

```bash
npm run dev
```

The studio runs at [http://localhost:3000](http://localhost:3000).

## Quality Gates

- `npm run lint`
- `npm run build`

## Deployment

Use the provided Vercel workflow:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-5f21e1f4
```

Then verify:

```bash
curl https://agentic-5f21e1f4.vercel.app
```
