import { test, expect } from '../../src/fixtures';
import { match } from '../../src/config/env';

test('TC-132.3–5 | Compare both innings with RapidAPI @scorecard @e2e', async ({ scorecard, scoresApi }) => {
  const expected = await test.step('Read completed match ' + match.id, () => scoresApi.totals());
  await test.step('Open the same scorecard in Cricbuzz', () => scorecard.open());
  for (const innings of [1, 2] as const) {
    await test.step('Compare runs and wickets for innings ' + innings, async () => {
      const actual = await scorecard.total(innings);
      expect.soft(actual, 'Match ' + match.id + ', innings ' + innings).toEqual(expected[innings - 1]);
    });
  }
});
