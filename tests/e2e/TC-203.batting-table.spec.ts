import { test, expect } from '../../src/fixtures';
import { batted, ordinal, stripMarker, teamIdOf } from '../../src/utils/cricket';

test('TC-203 | Batting table matches the scorecard API row by row (both innings) @e2e @scorecard @TC-203',
  async ({ matchApi, scorecard }) => {
    test.info().annotations.push({ type: 'testcase', description: 'TC-203' });

    const { info, card } = await test.step('Call the scorecard API', async () => {
      const [info, card] = [await matchApi.info(), await matchApi.scorecard()];
      for (const inn of card.scorecard) expect(inn.batsman.length, `innings ${inn.inningsid} batsman[]`).toBe(11);
      return { info, card };
    });

    await test.step(`Open the scorecard page, 1st innings tab (${card.scorecard[0].batteamsname})`, async () => {
      await scorecard.open();
    });

    for (const inn of card.scorecard) {
      const n = inn.inningsid;
      await test.step(`Compare every ${ordinal(n)} innings batting row with the API in order`, async () => {
        const section = await scorecard.openInnings(teamIdOf(info, inn), n);
        const ui = await scorecard.battingRows(section);
        const api = batted(inn);
        expect.soft(ui.length, `innings ${n}: batting rows = batters with outdec`).toBe(api.length);
        api.forEach((b, k) => {
          const row = ui[k];
          expect.soft(row && {
            name: stripMarker(row.name), dismissal: row.dismissal,
            runs: Number(row.r), balls: Number(row.b), fours: Number(row.fours), sixes: Number(row.sixes), sr: Number(row.sr),
          }, `innings ${n}, row ${k + 1}`).toEqual({
            name: b.name, dismissal: b.outdec,
            runs: b.runs, balls: b.balls, fours: b.fours, sixes: b.sixes, sr: Number(b.strkrate),
          });
        });
      });
    }

    await test.step('Check the dismissal text "Nitish Reddy"', async () => {
      // Short bowler names in dismissal text come from the API as-is: compared above, so no extra check.
      test.info().annotations.push({ type: 'note', description: 'Dismissal text uses short names (e.g. "Nitish Reddy") as in API outdec' });
    });
  });
