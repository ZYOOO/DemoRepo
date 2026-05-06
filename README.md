# MeetingBrief

MeetingBrief is a static, front-end-only SaaS MVP that turns meeting notes into summaries, action items, blockers, owner follow-ups, and risk views.

## Run locally

```bash
npm test
npm run build
npm run dev
```

Open `http://localhost:4173` after starting the dev server.

## Project structure

- `src/app.js` renders the SaaS workspace and interaction states.
- `src/meetingLogic.js` contains parsing, filtering, statistics, and risk sorting logic.
- `src/mockMeetings.js` provides default meeting records for demos.
- `scripts/test.mjs` covers core data behavior without external dependencies.
- `scripts/build.mjs` produces a static deployable `dist/` directory.

## Cloudflare Pages

- Build command: `npm run build`
- Output directory: `dist`
- Static deployment ready: yes, no server process or API is required.
- Cloudflare Workers static assets config: `wrangler.jsonc`
- Expected preview URL: `https://<branch>.<project>.pages.dev`
- Expected production URL: `https://<project>.pages.dev`

## PR description draft

### Main feature summary

- Built the MeetingBrief SaaS workspace with weekly summary, meeting input, action tracking, blocker/risk list, owner view, filters, and action detail panel.
- Added front-end parsing that converts pasted meeting notes into structured summary, action item, owner, due date, status, and risk data.
- Added clear loading, error, and empty states for the product workflow.

### Changed files

- `index.html`
- `src/app.js`
- `src/styles.css`
- `src/mockMeetings.js`
- `src/meetingLogic.js`
- `scripts/test.mjs`
- `scripts/build.mjs`
- `.github/workflows/ci.yml`
- `package.json`
- `README.md`

### Validation commands

```bash
npm test
npm run build
```

### Cloudflare Pages readiness

- Ready for static deployment.
- Build command: `npm run build`
- Output directory: `dist`
- Workers static assets config: `wrangler.jsonc` points at `./dist`.
- Expected preview URL: `https://<branch>.<project>.pages.dev`
- Expected production URL: `https://<project>.pages.dev`
