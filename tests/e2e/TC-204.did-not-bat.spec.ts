import { test, expect } from '../../src/fixtures';
import { didNotBat, ordinal, stripMarker, teamIdOf } from '../../src/utils/cricket';

test('TC-204 | "Did not Bat" list matches the scorecard API @e2e @scorecard @TC-204',
  async ({ matchApi, scorecard }) => {
    test.info().annotations.push({ type: 'testcase', description: 'TC-204' });

    const { info, card } = await test.step('Call the scorecard API; list batsman[] entries with outdec = "" per innings', async () => {
      const [info, card] = [await matchApi.info(), await matchApi.scorecard()];
      for (const inn of card.scorecard)
        for (const b of didNotBat(inn))
          expect.soft({ runs: b.runs, balls: b.balls }, `${b.name} did not bat`).toEqual({ runs: 0, balls: 0 });
      return { info, card };
    });

    await test.step('Open the scorecard page', async () => {
      await scorecard.open();
    });

    for (const inn of card.scorecard) {
      const n = inn.inningsid;
      await test.step(`Open the ${ordinal(n)} innings; read the "Did not Bat" row`, async () => {
        const section = await scorecard.openInnings(teamIdOf(info, inn), n);
        const uiDnb = (await scorecard.didNotBat(section)).map(stripMarker);
        expect.soft(uiDnb, `innings ${n}: Did not Bat`).toEqual(didNotBat(inn).map((b) => b.name));

        // Add batting rows and Did not Bat names per innings
        const uiBatted = (await scorecard.battingRows(section)).map((r) => stripMarker(r.name));
        expect.soft(uiBatted.length + uiDnb.length, `innings ${n}: batted + did not bat`).toBe(inn.batsman.length);
        expect.soft(uiBatted.filter((name) => uiDnb.includes(name)), `innings ${n}: names in both lists`).toEqual([]);
      });
    }
  });
