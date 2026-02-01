# cite4me

Lightweight research assistant that generates search queries, fetches academic papers (OpenAlex), and uses an LLM to evaluate whether paper abstracts support or refute a statement.

This README explains how to run the project locally, set API keys, and debug common issues.

## Prerequisites

- Node.js (recommend v18+)
- npm (or yarn/pnpm)
- Internet access (OpenAlex API is public; LLM provider requires API key)

## Quick start

1. Open a terminal and change into the React app folder:

```bash
cd cite4me-react
```

2. Install dependencies:

```bash
npm install
```

3. Run the dev server:

```bash
npm run dev
```

4. Open the app in your browser at the URL shown by Vite (usually http://localhost:5173).

## API keys (LLM providers)

The app uses pluggable LLM providers (see `src/utils/llm.ts`). You must provide an API key for the provider you choose.

- Supported token keys (stored in `localStorage`):
  - `github_token` — GitHub’s OpenAI-compatible endpoint (default provider)
  - `anthropic_token` — Anthropic Claude

