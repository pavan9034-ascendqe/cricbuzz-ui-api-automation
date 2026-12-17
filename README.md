# Cricbuzz | Playwright + TypeScript

Use a current Node.js 22 LTS or 24 installation. In PowerShell, open this folder and run:

    npm ci
    npx playwright install chromium
    Copy-Item .env.example .env

Set RAPIDAPI_KEY in .env to your subscribed Cricbuzz Cricket RapidAPI key. Alternatively place the original .env in this folder instead of copying the template. The legacy X-RapidAPI-Key works. The incorrect legacy host header is ignored; the client derives it from the trusted API origin. Keep .env private.

    npm run typecheck
    npm run test:match
    npm run test:e2e
    npm test
    npm run report

- test:match: public scorecard only; no key.
- test:e2e: one GET for the completed ODI, then compare both runs and wickets with the corresponding visible UI totals. Each innings has a separate report step.
- test:api: status and response contract only. test:scorecard: UI, API and combined checks.
- test:ui: all desktop and mobile web tests without API access. test:desktop and test:mobile run separately. npm test runs all projects (two API calls in a normal run).
- To watch the comparison: npm run test:e2e -- --headed
- CI: set RAPIDAPI_KEY as a secret and install Chromium with npx playwright install --with-deps chromium. Do not enable API traces containing credentials.

## Mapping from the five supplied specs

132_1 and 132_2 share a contract test. The selected ODI has no third innings. 132_3, 132_4 and 132_5 share one E2E test so runs and wickets come from one snapshot. The UI-only check isolates browser issues. The existing navigation, schedule and rankings checks remain separate.

To change matches, use a completed two-innings ODI. Change CRICBUZZ_UI_URL and remove CRICBUZZ_BASE_PATH or update its ID. A live score can change between reads. The client expects the hscard scorecard array in innings order with numeric score and wickets. A missing key, quota error, blocked page or mismatch fails the relevant test. No mock data or silent skips.

CRICBUZZ_MAX_WAIT is in seconds; other timeouts use milliseconds. PW_PROXY and PW_BROWSER_PATH are optional overrides. Mobile means browser emulation. The HTML report and failure screenshots are local; do not share private logs.
