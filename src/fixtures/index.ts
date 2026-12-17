import { ScorecardPage } from '../pages/scorecard.page';
import { MatchInfoPage, SquadsPage } from '../pages/match-pages';
import { ScorecardClient } from '../api/scorecard.client';
import { MatchApi } from '../api/match.client';
import { test as base } from '@playwright/test';
import { testData } from '../data/test-data';
import { HomePage, LiveScoresPage, RankingsPage, SchedulePage } from '../pages';
import { registerPopupHandlers } from '../utils/popup-handler';

type Fixtures = {
  scorecard: ScorecardPage;
  squadsPage: SquadsPage;
  matchInfoPage: MatchInfoPage;
  scoresApi: ScorecardClient;
  homePage: HomePage;
  liveScoresPage: LiveScoresPage;
  schedulePage: SchedulePage;
  rankingsPage: RankingsPage;
  data: typeof testData;
};

type WorkerFixtures = {
  /** One cached client per worker: the TC-201..207 tests share one API snapshot (2 GETs). */
  matchApi: MatchApi;
};

/**
 * Tests import { test, expect } from here, never from @playwright/test.
 * Fixtures only create objects: no navigation, no assertions.
 */
export const test = base.extend<Fixtures, WorkerFixtures>({
  // Runs for every test: overlay handlers (consent dialogs, Google full-screen ad).
  page: async ({ page }, use) => {
    await registerPopupHandlers(page);
    await use(page);
  },
  scorecard: async ({ page }, use) => use(new ScorecardPage(page)),
  squadsPage: async ({ page }, use) => use(new SquadsPage(page)),
  matchInfoPage: async ({ page }, use) => use(new MatchInfoPage(page)),
  scoresApi: async ({ request }, use) => use(new ScorecardClient(request)),
  homePage: async ({ page }, use) => use(new HomePage(page)),
  liveScoresPage: async ({ page }, use) => use(new LiveScoresPage(page)),
  schedulePage: async ({ page }, use) => use(new SchedulePage(page)),
  rankingsPage: async ({ page }, use) => use(new RankingsPage(page)),
  data: async ({}, use) => use(testData),
  matchApi: [async ({ playwright }, use) => {
    const request = await playwright.request.newContext();
    await use(new MatchApi(request));
    await request.dispose();
  }, { scope: 'worker' }],
});

export { expect } from '@playwright/test';
