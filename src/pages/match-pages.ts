import { expect, Locator } from '@playwright/test';
import { BasePage } from './base.page';
import { match } from '../config/env';

/** URL of another tab of the same match: same id and slug as CRICBUZZ_UI_URL. */
const sameMatchUrl = (prefix: string): string =>
  match.ui.href.replace('/live-cricket-scorecard/', `/${prefix}/`);

/*
 * Squads tab. Each playing-XI player is one link to /profiles/{id}/… holding
 * <span>Name</span><span>(C & WK)</span> and the role ("WK-Batter").
 */
export class SquadsPage extends BasePage {
  protected readonly pageKey = 'matchSquads' as const;

  async open(): Promise<void> {
    await this.goto(sameMatchUrl('cricket-match-squads'));
    // Match pages have no "Cricbuzz" in the title ("Cricket match squads | IND vs WI, …").
    await this.expectUrlOf(this.pageKey);
    await expect(this.page).toHaveTitle(/^Cricket match squads/i);
  }

  /** The player's card (first link to their profile in main). */
  player(id: number): Locator {
    return this.main.locator(`a[href*="/profiles/${id}/"]`).first();
  }
}

/*
 * Info tab (/cricket-match-facts/). Squad names read "Shai Hope (c) (wk), ".
 */
export class MatchInfoPage extends BasePage {
  protected readonly pageKey = 'matchInfo' as const;

  async open(): Promise<void> {
    await this.goto(sameMatchUrl('cricket-match-facts'));
    await this.expectUrlOf(this.pageKey);
    await expect(this.page).toHaveTitle(/^Cricket match facts/i);
    await expect(this.main.getByText('INFO', { exact: true }).first()).toBeVisible();
  }

  /** All text of main with whitespace collapsed (non-breaking spaces included). */
  async text(): Promise<string> {
    return ((await this.main.textContent()) ?? '').replace(/\s+/g, ' ');
  }
}
