import 'dotenv/config';

// The only place in the project that reads process.env.
const str = (n: string, d: string) => process.env[n]?.trim() || d;
const num = (n: string, d: number) => {
  const v = Number(process.env[n]);
  return Number.isFinite(v) && v > 0 ? v : d;
};
const bool = (n: string, d: boolean) =>
  process.env[n] === 'true' ? true : process.env[n] === 'false' ? false : d;

export const env = {
  baseUrl: str('BASE_URL', 'https://www.cricbuzz.com'),
  headless: bool('HEADLESS', !!process.env.CI),
  browserPath: str('PW_BROWSER_PATH', ''),
  proxy: str('PW_PROXY', ''),
  mobileDevice: str('MOBILE_DEVICE', 'Pixel 7'),
  testTimeout: num('TEST_TIMEOUT', 120_000),
  expectTimeout: num('EXPECT_TIMEOUT', 15_000),
  navigationTimeout: num('NAVIGATION_TIMEOUT', 30_000),
  ciRetries: num('CI_RETRIES', 2),
  testEnv: str('TEST_ENV', 'prod-public'),
  // CI providers set CI to "true" or "1".
  isCI: !!process.env.CI && process.env.CI !== 'false',
} as const;

const ui = new URL(str('CRICBUZZ_UI_URL',
  'https://www.cricbuzz.com/live-cricket-scorecard/151532/ind-vs-wi-1st-odi-west-indies-tour-of-india-2026'));
const id = ui.pathname.match(/^\/live-cricket-scorecard\/(\d+)\//)?.[1];
const base = new URL(str('CRICBUZZ_BASE_URI', 'https://cricbuzz-cricket.p.rapidapi.com'));
const path = str('CRICBUZZ_BASE_PATH', 'mcenter/v1/' + id + '/hscard').replace(/^\//, '');
export const match = {
  ui, id, timeout: num('CRICBUZZ_MAX_WAIT', 30) * 1000,
  endpoint() {
    if (!id || path !== 'mcenter/v1/' + id + '/hscard')
      throw Error('Check CRICBUZZ_UI_URL and CRICBUZZ_BASE_PATH: match IDs must agree.');
    if (base.href !== 'https://cricbuzz-cricket.p.rapidapi.com/')
      throw Error('Unexpected RapidAPI origin');
    return this.api(path);
  },
  /** URL and headers for any RapidAPI path of this match, e.g. api('mcenter/v1/' + id). */
  api(apiPath: string) {
    if (base.href !== 'https://cricbuzz-cricket.p.rapidapi.com/')
      throw Error('Unexpected RapidAPI origin');
    const key = str('RAPIDAPI_KEY', str('X-RapidAPI-Key', ''));
    if (!key) throw Error('Set RAPIDAPI_KEY in .env for API and E2E tests.');
    return { url: base.origin + '/' + apiPath.replace(/^\//, ''), key, host: base.hostname };
  }
};
