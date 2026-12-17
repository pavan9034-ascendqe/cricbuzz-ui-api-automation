import { test } from '../../src/fixtures';
import { menuLabel, testData } from '../../src/data/test-data';

const tc = testData.testCases;

test.describe('Cricbuzz navigation @cricbuzz @ui', () => {
  // TC-102: Home page shows Live Scores and Schedule in the top menu.
  test('TC-102 home page shows Live Scores and Schedule in the top menu @TC-102 @smoke', async ({ homePage }) => {
    test.info().annotations.push({ type: 'testcase', description: 'TC-102' });
    await homePage.open();
    await homePage.expectLoaded();
    await homePage.expectMenuItemsShown(tc['TC-102'].menuPages.map(menuLabel));
  });

  // TC-103: Clicking Live Scores opens the live scores page with at least one match.
  test('TC-103 Live Scores menu opens the live scores page with at least one match @TC-103 @smoke', async ({
    homePage,
    liveScoresPage,
  }) => {
    test.info().annotations.push({ type: 'testcase', description: 'TC-103' });
    await homePage.open();
    await homePage.clickMenu(menuLabel(tc['TC-103'].menuPage));
    await liveScoresPage.expectLoaded();
    await liveScoresPage.expectHeadingShown();
    await liveScoresPage.expectMatchesShown();
  });

  // TC-104: Schedule page opens the International tab.
  test('TC-104 Schedule menu opens the International tab @TC-104 @smoke', async ({ homePage, schedulePage }) => {
    test.info().annotations.push({ type: 'testcase', description: 'TC-104' });
    await homePage.open();
    await homePage.clickMenu(menuLabel(tc['TC-104'].menuPage));
    await schedulePage.expectLoaded();
    await schedulePage.expectHeadingShown();
    await schedulePage.expectTabsShown([tc['TC-104'].tab]);
    await schedulePage.expectSeriesShown();
  });
});
