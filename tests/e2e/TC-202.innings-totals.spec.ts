import { test, expect } from '../../src/fixtures';
import { headerScoreText, ordinal, teamIdOf, totalText } from '../../src/utils/cricket';

test('TC-202 | Innings tabs, header score and Total row match the scorecard API @e2e @scorecard @TC-202 @smoke',
  async ({ matchApi, scorecard }) => {
    test.info().annotations.push({ type: 'testcase', description: 'TC-202' });

    const { info, card } = await test.step('Call the scorecard API', async () => {
      const [info, card] = [await matchApi.info(), await matchApi.scorecard()];
      expect(card.scorecard.map((i) => i.inningsid), 'inningsid').toEqual([1, 2]);
      return { info, card };
    });

    await test.step('Open the scorecard page and read the two innings tabs', async () => {
      await scorecard.open();
      await expect(scorecard.inningsTabs).toHaveText(
        card.scorecard.map((i) => `${i.batteamsname} (${ordinal(i.inningsid)} Inn)`));
    });

    for (const inn of card.scorecard) {
      const n = inn.inningsid;
      const teamId = teamIdOf(info, inn);

      await test.step(`Open the ${ordinal(n)} innings tab; read the team name and score under it`, async () => {
        await scorecard.openInnings(teamId, n);
        const header = scorecard.inningsHeader(teamId, n);
        await expect(header.getByText(inn.batteamname, { exact: true }), 'team name = batteamname').toBeVisible();
        await expect(header, 'score = score-wickets (overs Ov)').toContainText(headerScoreText(inn));
      });

      await test.step(`Read the ${ordinal(n)} innings Total row`, async () => {
        const section = scorecard.inningsSection(teamId, n);
        await expect(scorecard.labelValue(section, 'Total')).toHaveText(totalText(inn));
      });
    }

    await test.step('Check the innings section ids (DevTools)', async () => {
      for (const inn of card.scorecard) {
        await expect(scorecard.inningsSection(teamIdOf(info, inn), inn.inningsid),
          `#scard-team-${teamIdOf(info, inn)}-innings-${inn.inningsid}`).toHaveCount(1);
      }
    });
  });
