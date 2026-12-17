import { test, expect } from '../../src/fixtures';

test('Completed ODI: read both innings totals @match-ui @scorecard', async ({ scorecard }) => {
  await scorecard.open();
  for (const innings of [1, 2] as const) {
    const total = await scorecard.total(innings);
    expect(total.runs, 'Innings ' + innings).toBeGreaterThan(0);
    console.log('Innings', innings, total);
  }
});
