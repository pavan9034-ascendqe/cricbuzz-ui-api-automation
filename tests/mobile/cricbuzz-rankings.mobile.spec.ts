import { test } from '../../src/fixtures';
import { mobileMenuLabel, testData } from '../../src/data/test-data';

const tc = testData.testCases;

test.describe('Cricbuzz ICC rankings mobile @cricbuzz @mobile', () => {
  // TC-101: Open home, go to ICC Rankings (mobile drawer "ICC Rankings - Men"), select Batting, switch to ODI.
  // Expected: ODI batting rankings are shown with rows.
  test('TC-101 ICC Rankings: Batting + ODI shows rankings rows @TC-101 @smoke', async ({ homePage, rankingsPage }) => {
    test.info().annotations.push({ type: 'testcase', description: 'TC-101' });
    await homePage.open();
    await homePage.clickMenu(mobileMenuLabel(tc['TC-101'].menuPage));
    await rankingsPage.expectLoaded();
    await rankingsPage.expectMobileLayout();
    await rankingsPage.expectHeadingShown();
    await rankingsPage.openCategory(tc['TC-101'].category);
    await rankingsPage.selectFormat(tc['TC-101'].format);
    await rankingsPage.expectRankingsShown();
  });
});
