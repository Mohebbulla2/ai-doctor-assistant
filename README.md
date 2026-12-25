# AI Doctor Assistant

A university prototype web app for browsing doctors, chatting with an AI health assistant, uploading health reports, and reading health tips.

**Live app:** https://aidoctor-assistant.lovable.app

> Prototype notice: this is a university demo. Pricing is demo pricing — no real payments are taken, and the AI assistant does not replace professional medical advice.

## Features

- Doctor directory with profiles, availability, and contact actions
- AI health-assistant chat (server-side AI calls; the browser never sees API keys)
- Health-report upload with AI summaries and downloadable PDF reports
- Health tips library
- Email authentication with protected dashboard pages
- Demo plans (Free / Pro / Premium) with locally stored plan state
- Voice dictation in chat via the browser SpeechRecognition API

## Tech stack

- React + TypeScript with TanStack Start / TanStack Router
- Vite build tooling, Tailwind CSS, shadcn-style UI components
- Supabase for authentication
- Lovable AI Gateway for server-side AI calls
- Vitest for tests

## Getting started

Requirements: Node.js and npm (or Bun).

```sh
git clone https://github.com/Mohebbulla2/ai-doctor-assistant.git
cd ai-doctor-assistant
npm install
cp .env.example .env   # fill in your own Supabase values
npm run dev
```

## Environment variables

See `.env.example`. You need your own Supabase project values:

- `SUPABASE_URL`, `SUPABASE_PROJECT_ID`, `SUPABASE_PUBLISHABLE_KEY`
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_PROJECT_ID`, `VITE_SUPABASE_PUBLISHABLE_KEY`

Never commit a real `.env` file — it is gitignored.

## Scripts

```sh
npm run dev      # start the dev server
npm run build    # production build
npm run test     # run Vitest tests
npm run lint     # run ESLint
```

## Notes

- Consultations, reports, and demo plan state are stored in browser localStorage keyed by the signed-in user.
- Doctor and health-tip content lives in `src/lib/doctors.ts` and `src/lib/tips.ts`.
- Plan limits are defined once in `src/lib/plans.ts` and covered by `src/test/plans.test.ts`.
