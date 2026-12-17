import { test, expect } from '../../src/fixtures';
import { ordinal, oversToBalls, sum, teamIdOf } from '../../src/utils/cricket';

test('TC-206 | Bowling table matches the scorecard API; NB and WD reconcile with extras @e2e @scorecard @TC-206',
  async ({ matchApi, scorecard }) => {
    test.info().annotations.push({ type: 'testcase', description: 'TC-206' });

    const { info, card } = await test.step('Call the scorecard API', async () => {
      const [info, card] = [await matchApi.info(), await matchApi.scorecard()];
      for (const inn of card.scorecard) expect(inn.bowler.length, `innings ${inn.inningsid} bowler[]`).toBeGreaterThan(0);
      return { info, card };
    });

    await test.step('Open the scorecard page, 1st innings; read the bowling table', async () => {
      await scorecard.open();
    });

    for (const inn of card.scorecard) {
      const n = inn.inningsid;
      const section = scorecard.inningsSection(teamIdOf(info, inn), n);
      let ui: Awaited<ReturnType<typeof scorecard.bowlingRows>> = [];

      await test.step(`Compare every ${ordinal(n)} innings bowling row with the API in order`, async () => {
        await scorecard.openInnings(teamIdOf(info, inn), n);
        ui = await scorecard.bowlingRows(section);
        expect.soft(ui.length, `innings ${n}: bowling rows`).toBe(inn.bowler.length);
        inn.bowler.forEach((b, k) => {
          const row = ui[k];
          expect.soft(row && {
            name: row.name, overs: row.o, maidens: Number(row.m), runs: Number(row.r), wickets: Number(row.w), economy: Number(row.eco),
          }, `innings ${n}, bowler ${k + 1}`).toEqual({
            name: b.name, overs: b.overs, maidens: b.maidens, runs: b.runs, wickets: b.wickets, economy: Number(b.economy),
          });
        });
      });

      await test.step(`Sum the ${ordinal(n)} innings NB and WD columns`, async () => {
        // The API has no per-bowler NB / WD: the UI columns must add up to the innings extras.
        expect.soft(sum(ui.map((r) => r.nb)), `innings ${n}: NB sum = extras.noballs`).toBe(inn.extras.noballs);
        expect.soft(sum(ui.map((r) => r.wd)), `innings ${n}: WD sum = extras.wides`).toBe(inn.extras.wides);
      });

      await test.step(`Add up overs bowled in the ${ordinal(n)} innings (cricket notation)`, async () => {
        expect.soft(sum(ui.map((r) => oversToBalls(r.o))), `innings ${n}: balls bowled`).toBe(oversToBalls(inn.overs));
      });
    }
  });
