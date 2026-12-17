import type { APIRequestContext } from '@playwright/test';
import { match } from '../config/env';
import type { MatchInfo, Scorecard } from './match.types';

/**
 * Read-only client for one match (match.id from CRICBUZZ_UI_URL).
 * Each endpoint is fetched at most once per instance: the fixture shares one instance per worker,
 * so all tests compare against the same snapshot and the quota is spent once (2 GETs).
 */
export class MatchApi {
  private scorecardCall?: Promise<Scorecard>;
  private infoCall?: Promise<MatchInfo>;

  constructor(private readonly request: APIRequestContext) {}

  /** GET /mcenter/v1/{id}/hscard */
  scorecard(): Promise<Scorecard> {
    this.scorecardCall ??= this.get<Scorecard>(`mcenter/v1/${match.id}/hscard`).then((body) => {
      if (!Array.isArray(body.scorecard) || body.scorecard.length < 2)
        throw Error('Expected at least two innings in response.scorecard');
      return body;
    });
    this.scorecardCall.catch(() => { this.scorecardCall = undefined; });
    return this.scorecardCall;
  }

  /** GET /mcenter/v1/{id} */
  info(): Promise<MatchInfo> {
    this.infoCall ??= this.get<MatchInfo>(`mcenter/v1/${match.id}`).then((body) => {
      if (String(body.matchid) !== match.id) throw Error(`Match info is for ${body.matchid}, expected ${match.id}`);
      return body;
    });
    this.infoCall.catch(() => { this.infoCall = undefined; });
    return this.infoCall;
  }

  private async get<T>(path: string): Promise<T> {
    if (!match.id) throw Error('Invalid CRICBUZZ_UI_URL: expected a scorecard with a match ID');
    const { url, key, host } = match.api(path);
    const response = await this.request.get(url, {
      headers: { 'X-RapidAPI-Key': key, 'X-RapidAPI-Host': host },
      maxRedirects: 0, timeout: match.timeout,
    }).catch(() => { throw Error('Cannot reach RapidAPI. Check network, proxy and timeout.'); });
    try {
      if (response.status() !== 200)
        throw Error(`RapidAPI HTTP ${response.status()} for /${path}: check key, subscription and quota.`);
      return (await response.json()) as T;
    } finally {
      await response.dispose();
    }
  }
}
