import { test } from '../../src/fixtures';
import { mobileMenuLabel, testData } from '../../src/data/test-data';

const tc = testData.testCases;

// Mobile versions of the desktop smoke cases. Menu labels come from navigation.json
// (bottom bar first, then the hamburger drawer).
test.describe('Cricbuzz navigation mobile @cricbuzz @mobile', () => {
  // TC-102: Home page shows Live Scores and Schedule in the menu (mobile: "Matches" + drawer "Schedule").
  test('TC-102 home page shows Live Scores and Schedule in the mobile menu @TC-102 @smoke', async ({ homePage }) => {
    test.info().annotations.push({ type: 'testcase', description: 'TC-102' });
    await homePage.open();
    await homePage.expectLoaded();
    await homePage.expectMobileLayout();
    await homePage.expectMenuItemsShown(tc['TC-102'].menuPages.map(mobileMenuLabel));
  });

  // TC-103: Live Scores menu opens the live scores page with at least one match.
  test('TC-103 Live Scores menu opens the live scores page with at least one match @TC-103 @smoke', async ({
    homePage,
    liveScoresPage,
  }) => {
    test.info().annotations.push({ type: 'testcase', description: 'TC-103' });
    await homePage.open();
    await homePage.clickMenu(mobileMenuLabel(tc['TC-103'].menuPage));
    await liveScoresPage.expectLoaded();
    await liveScoresPage.expectMobileLayout();
    await liveScoresPage.expectMatchesShown();
  });

  // TC-104: Schedule menu opens the International tab.
  test('TC-104 Schedule menu opens the International tab @TC-104 @smoke', async ({ homePage, schedulePage }) => {
    test.info().annotations.push({ type: 'testcase', description: 'TC-104' });
    await homePage.open();
    await homePage.clickMenu(mobileMenuLabel(tc['TC-104'].menuPage));
    await schedulePage.expectLoaded();
    await schedulePage.expectMobileLayout();
    await schedulePage.expectTabsShown([tc['TC-104'].tab]);
    await schedulePage.expectSeriesShown();
  });
});
