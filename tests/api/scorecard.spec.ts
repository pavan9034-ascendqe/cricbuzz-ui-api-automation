import { test, expect } from '../../src/fixtures';

test('TC-132.1–2 | Completed ODI scorecard contract @scorecard @api', async ({ scoresApi }) => {
  const totals = await scoresApi.totals();
  for (const total of totals) expect(total.runs).toBeGreaterThan(0);
});
