import { expect, Locator } from '@playwright/test';
import { BasePage } from './base.page';
import { match } from '../config/env';
import type { Total } from '../api/scorecard.client';
import { step } from '../utils/step';

/** One batting row as shown: name keeps its (c)/(wk) suffix; numbers stay text. */
export interface BattingRow { name: string; dismissal: string; r: string; b: string; fours: string; sixes: string; sr: string }
/** One bowling row as shown (NB / WD are visible on desktop only). */
export interface BowlingRow { name: string; o: string; m: string; r: string; w: string; nb: string; wd: string; eco: string }

/*
 * DOM (checked on the saved live page, 16 Dec 2026):
 *   #team-{teamId}-innings-{n}        innings header: short name (mobile) / full name (desktop) + "295-7 (50 Ov)"
 *   #scard-team-{teamId}-innings-{n}  innings body
 *     .scorecard-bat-grid   header row + one row per batter: [name+dismissal, R, B, 4s, 6s, SR]
 *     .scorecard-bowl-grid  header row + one row per bowler: [name, O, M, R, W, NB, WD, ECO]
 *     "Extras" / "Total" / "Did not Bat" label div + value div (next sibling)
 * The name sits in the first <span> of the row; the row also holds a hidden menu
 * ("View match performance" / "View profile"), so cells are read from the DOM, not innerText.
 */
export class ScorecardPage extends BasePage {
  protected readonly pageKey = 'scorecard' as const;

  async open() {
    if (!match.id) throw Error('Invalid CRICBUZZ_UI_URL: expected a scorecard with a match ID');
    await this.goto(match.ui.href);
    await expect(this.page).toHaveURL(url => url.origin === match.ui.origin &&
      url.pathname.startsWith('/live-cricket-scorecard/' + match.id + '/'));
    await expect(this.page).toHaveTitle(/scorecard/i);
  }

  async total(innings: 1 | 2): Promise<Total> {
    const ordinal = innings === 1 ? '1st' : '2nd';
    const tab = this.page.getByText(new RegExp('^.+? \\(' + ordinal + ' Inn\\)$'));
    const section = this.page.locator('[id^="scard-team-"][id$="-innings-' + innings + '"]');
    const label = section.getByText('Total', { exact: true });
    if (!(await label.isVisible())) await tab.click({ timeout: match.timeout });
    await expect(label).toBeVisible({ timeout: match.timeout });
    const value = label.locator('..').locator('span').filter({ hasText: /^\d+\s*[-/]\s*\d+$/ });
    await expect(value).toBeVisible();
    const [runs, wickets] = (await value.innerText()).split(/[-/]/).map(Number);
    expect(wickets).toBeLessThanOrEqual(10);
    return { runs, wickets };
  }

  // ---------- page header ----------

  /** H1 title that is displayed (desktop shows full team names, mobile short names). */
  get title(): Locator {
    return this.page.locator('h1 span').filter({ visible: true });
  }

  /** "Series: …", "Venue: …", "Date & Time: …" item of the header line. */
  headerItem(label: 'Series' | 'Venue' | 'Date & Time'): Locator {
    return this.page.getByText(new RegExp(`^${label}:`)).first().locator('..');
  }

  /** Match tab bar: Info · Live · Scorecard · Squads · … */
  get matchTabs(): Locator {
    return this.page.locator('#main-nav').getByRole('link');
  }

  /** The result line above the innings tabs, found by its exact text. */
  resultLine(text: string): Locator {
    return this.main.getByText(text, { exact: true }).first();
  }

  /** Innings tab pills, e.g. "WI (1st Inn)". */
  get inningsTabs(): Locator {
    return this.main.getByText(/^\S+ \(\d+(st|nd|rd|th) Inn\)$/);
  }

  // ---------- innings ----------

  inningsHeader(teamId: number, innings: number): Locator {
    return this.page.locator(`#team-${teamId}-innings-${innings}`);
  }

  inningsSection(teamId: number, innings: number): Locator {
    return this.page.locator(`#scard-team-${teamId}-innings-${innings}`);
  }

  /** Clicks the innings tab when that innings is not shown yet. */
  async openInnings(teamId: number, innings: number): Promise<Locator> {
    return step(`Open innings ${innings}`, async () => {
      const section = this.inningsSection(teamId, innings);
      const total = section.getByText('Total', { exact: true });
      if (!(await total.isVisible())) {
        await this.page.getByText(new RegExp(`^.+? \\(${['1st', '2nd', '3rd', '4th'][innings - 1]} Inn\\)$`)).click({ timeout: match.timeout });
      }
      await expect(total, `innings ${innings} Total row`).toBeVisible({ timeout: match.timeout });
      return section;
    });
  }

  /** Value div next to a label div inside an innings: "Extras", "Total", "Did not Bat". */
  labelValue(section: Locator, label: 'Extras' | 'Total' | 'Did not Bat'): Locator {
    return section.getByText(label, { exact: true }).locator('xpath=following-sibling::div[1]');
  }

  /** Names in the "Did not Bat" row, as shown (with any (wk)/(c) suffix). */
  async didNotBat(section: Locator): Promise<string[]> {
    const label = section.getByText('Did not Bat', { exact: true });
    if (!(await label.count())) return [];
    return (await this.labelValue(section, 'Did not Bat').locator('a').allTextContents()).map((s) => s.trim());
  }

  async battingRows(section: Locator): Promise<BattingRow[]> {
    const rows = await section.locator('.scorecard-bat-grid').evaluateAll((els) =>
      els.map((el) => {
        const cells = Array.from(el.children) as HTMLElement[];
        const first = cells[0];
        const name = first?.querySelector('span')?.textContent?.trim() ?? '';
        const dismissal = first?.children.length ? (first.lastElementChild?.textContent ?? '').trim() : '';
        return { name, dismissal, values: cells.slice(1).map((c) => (c.textContent ?? '').trim()) };
      }));
    return rows
      .filter((r) => r.name && r.values.length >= 5)
      .map(({ name, dismissal, values: [r, b, fours, sixes, sr] }) => ({ name, dismissal, r, b, fours, sixes, sr }));
  }

  async bowlingRows(section: Locator): Promise<BowlingRow[]> {
    const rows = await section.locator('.scorecard-bowl-grid').evaluateAll((els) =>
      els.map((el) => {
        const cells = Array.from(el.children) as HTMLElement[];
        return {
          name: cells[0]?.querySelector('span')?.textContent?.trim() ?? '',
          values: cells.slice(1).map((c) => (c.textContent ?? '').trim()),
        };
      }));
    return rows
      .filter((r) => r.name && r.values.length >= 7)
      .map(({ name, values: [o, m, r, w, nb, wd, eco] }) => ({ name, o, m, r, w, nb, wd, eco }));
  }
}
