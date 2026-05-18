## Summary

- Added a frontend-only Revenue Command Center for account managers with computed customer metrics, a prioritized risk queue, segment/status filters, account details, and action playbooks.
- Kept mock account data and metric/risk calculations separate from React UI rendering.
- Added tests for metric calculation, filtering, and deterministic risk sorting.
- Preserved GitHub Actions CI for pull requests with dependency install, tests, and production build.

## Changed files

- `src/mockData.ts`: local customer account dataset shaped for a future API response.
- `src/metrics.ts`: summary metric calculation, risk queue ordering, and account filtering helpers.
- `src/components/*`: summary metrics, filters, account list, account detail drawer, and playbook UI.
- `src/App.tsx`: dashboard composition and client-side state wiring.
- `src/metrics.test.ts`: coverage for metrics, filters, and risk queue ordering.
- `.github/workflows/ci.yml`: pull-request test and build validation.

## Validation

- `npm test -- --run`
- `npm run build`

## Cloudflare Pages readiness

- Cloudflare project: `revenue-command-center`
- Build command: `npm run build`
- Output directory: `dist`
- Preview URL: `https://<branch>.revenue-command-center.pages.dev`
- Production URL: `https://revenue-command-center.pages.dev`

After merge, capture the reachable Cloudflare production URL in Omega proof or Human Review notes.
