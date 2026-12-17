import { test, expect } from '../../src/fixtures';
import { batted, didNotBat, infoMarker, scorecardMarker, squadsMarker, teamIdOf } from '../../src/utils/cricket';
import { escapeRegExp } from '../../src/utils/regex';

test('TC-205 | Captain and wicket-keeper markers agree across Scorecard, Squads, Info and the API @e2e @squads @TC-205',
  async ({ matchApi, scorecard, squadsPage, matchInfoPage }) => {
    test.info().annotations.push({ type: 'testcase', description: 'TC-205' });

    const { info, card, players } = await test.step('Call the scorecard API; find iscaptain = true and iskeeper = true', async () => {
      const [info, card] = [await matchApi.info(), await matchApi.scorecard()];
      for (const inn of card.scorecard) {
        expect.soft(inn.batsman.filter((b) => b.iscaptain).length, `${inn.batteamsname}: one captain`).toBe(1);
        expect.soft(inn.batsman.filter((b) => b.iskeeper).length, `${inn.batteamsname}: one keeper`).toBe(1);
      }
      return { info, card, players: card.scorecard.flatMap((i) => i.batsman) };
    });

    await test.step('Open the scorecard page and find the markers', async () => {
      await scorecard.open();
      for (const inn of card.scorecard) {
        const section = await scorecard.openInnings(teamIdOf(info, inn), inn.inningsid);
        // Batters keep their suffix in the batting row, non-batters in "Did not Bat": API order = batted, then not.
        const ui = [...(await scorecard.battingRows(section)).map((r) => r.name), ...(await scorecard.didNotBat(section))];
        expect.soft(ui, `${inn.batteamsname}: names with markers`).toEqual(
          [...batted(inn), ...didNotBat(inn)].map((b) => b.name + scorecardMarker(b)));
      }
    });

    await test.step('Open the Squads page and find the markers', async () => {
      await squadsPage.open();
      for (const b of players) {
        const card = squadsPage.player(b.id);
        await expect.soft(card, `${b.name} on Squads`).toContainText(b.name);
        const marker = squadsMarker(b);
        if (marker) await expect.soft(card, `${b.name} marker`).toContainText(marker);
        else await expect.soft(card, `${b.name} has no marker`).not.toContainText(/\((C|WK|C & WK)\)/);
      }
    });

    await test.step('Open the Info page and find the markers', async () => {
      await matchInfoPage.open();
      const text = await matchInfoPage.text();
      for (const b of players) {
        // "Shai Hope (c) (wk), " / "KL Rahul (wk), " / "Rohit Sharma, " — and nothing more after the expected suffix.
        expect.soft(text, `${b.name}${infoMarker(b)} on Info`).toMatch(
          new RegExp(`${escapeRegExp(b.name + infoMarker(b))}(?! \\((c|wk)\\))`));
      }
    });
  });
