import type { APIRequestContext } from '@playwright/test';
import { match } from '../config/env';

export type Total = { runs: number; wickets: number };

export function parseScorecard(body: unknown): Total[] {
  const cards = (body as { scorecard?: unknown } | null)?.scorecard;
  if (!Array.isArray(cards) || cards.length !== 2)
    throw Error('Expected two innings for this completed ODI in response.scorecard');
  return cards.map((card, i) => {
    const { score, wickets, inningsid, inningsId } = card ?? {};
    const n = inningsid ?? inningsId;
    if (n != null && Number(n) !== i + 1) throw Error('Unexpected innings order');
    if (!Number.isSafeInteger(score) || score < 0 ||
        !Number.isInteger(wickets) || wickets < 0 || wickets > 10)
      throw Error('Invalid runs or wickets for innings ' + (i + 1));
    return { runs: score, wickets };
  });
}

export class ScorecardClient {
  constructor(private readonly request: APIRequestContext) {}

  async totals(): Promise<Total[]> {
    const { url, key, host } = match.endpoint();
    const response = await this.request.get(url, {
      headers: { 'X-RapidAPI-Key': key, 'X-RapidAPI-Host': host },
      maxRedirects: 0, timeout: match.timeout
    }).catch(() => { throw Error('Cannot reach RapidAPI. Check network, proxy and timeout.'); });
    try {
      if (response.status() !== 200)
        throw Error('RapidAPI HTTP ' + response.status() + ': check key, subscription and quota.');
      return parseScorecard(await response.json());
    } finally {
      await response.dispose();
    }
  }
}
