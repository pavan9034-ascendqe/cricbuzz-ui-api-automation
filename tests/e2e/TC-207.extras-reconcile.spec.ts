import { test, expect } from '../../src/fixtures';
import { extrasText, ordinal, sum, teamIdOf } from '../../src/utils/cricket';

test('TC-207 | Extras row matches the scorecard API and the innings totals reconcile @e2e @scorecard @TC-207',
  async ({ matchApi, scorecard }) => {
    test.info().annotations.push({ type: 'testcase', description: 'TC-207' });

    const { info, card } = await test.step('Call the scorecard API', async () => {
      const [info, card] = [await matchApi.info(), await matchApi.scorecard()];
      return { info, card };
    });

    await test.step('Open the scorecard page', async () => {
      await scorecard.open();
    });

    for (const inn of card.scorecard) {
      const n = inn.inningsid;
      const x = inn.extras;

      const section = await test.step(`Open the ${ordinal(n)} innings; read the Extras row`, async () => {
        const section = await scorecard.openInnings(teamIdOf(info, inn), n);
        await expect.soft(scorecard.labelValue(section, 'Extras')).toHaveText(extrasText(x));
        return section;
      });

      await test.step(`Sum batter R + extras total (${ordinal(n)} innings, UI and API)`, async () => {
        const uiRuns = sum((await scorecard.battingRows(section)).map((r) => r.r));
        expect.soft(uiRuns + x.total, `UI innings ${n}: batter runs + extras = score`).toBe(inn.score);
        expect.soft(sum(inn.batsman.map((b) => b.runs)) + x.total, `API innings ${n}: batter runs + extras = score`).toBe(inn.score);
      });

      await test.step(`Sum bowler R (${ordinal(n)} innings, UI and API)`, async () => {
        const conceded = inn.score - x.byes - x.legbyes - x.penalty;
        const uiBowl = sum((await scorecard.bowlingRows(section)).map((r) => r.r));
        expect.soft(uiBowl, `UI innings ${n}: bowler runs = score - byes - leg-byes - penalty`).toBe(conceded);
        expect.soft(sum(inn.bowler.map((b) => b.runs)), `API innings ${n}: bowler runs`).toBe(conceded);
      });
    }
  });
