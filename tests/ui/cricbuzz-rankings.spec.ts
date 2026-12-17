import { test } from '../../src/fixtures';
import { menuLabel, testData } from '../../src/data/test-data';

const tc = testData.testCases;

test.describe('Cricbuzz ICC rankings @cricbuzz @ui', () => {
  // TC-101: Open Cricbuzz home, go to ICC Rankings, select Batting and switch to ODI.
  // Expected: ODI batting rankings table is shown with rows.
  test('TC-101 ICC Rankings: Batting + ODI shows rankings rows @TC-101 @smoke', async ({ homePage, rankingsPage }) => {
    test.info().annotations.push({ type: 'testcase', description: 'TC-101' });
    await homePage.open();
    await homePage.clickMenu(menuLabel(tc['TC-101'].menuPage));
    await rankingsPage.expectLoaded();
    await rankingsPage.expectHeadingShown();
    await rankingsPage.openCategory(tc['TC-101'].category);
    await rankingsPage.selectFormat(tc['TC-101'].format);
    await rankingsPage.expectRankingsShown();
  });

  // TC-105 (rewritten, approved 2026-11-06): ICC ODI batting rankings show a player at number 1,
  // linked to a player profile.
  // Original: "show Virat Kohli at number 1". Who holds number 1 is live data (Shubman Gill on
  // 2026-11-06, Kohli 3rd), so the name is never asserted.
  test('TC-105 ICC ODI batting rankings show a player at number 1 @TC-105', async ({ rankingsPage }) => {
    test.info().annotations.push(
      { type: 'testcase', description: 'TC-105' },
      { type: 'rewritten', description: 'Approved 2026-11-06: asserts row #1 + profile link, not the player name (live data)' },
    );
    await rankingsPage.openFor(tc['TC-105'].gender, tc['TC-105'].category);
    await rankingsPage.selectFormat(tc['TC-105'].format);
    await rankingsPage.expectRankingsShown();
    await rankingsPage.expectRowAtPosition(tc['TC-105'].position);
  });
});
