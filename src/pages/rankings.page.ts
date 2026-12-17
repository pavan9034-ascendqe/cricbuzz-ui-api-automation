import { expect } from '@playwright/test';
import { RankingCategory, rankingsPath, testData } from '../data/test-data';
import { linksWithHrefPrefix, rowAtPosition, tabByLabel, textOption } from '../locators/dynamic';
import { escapeRegExp } from '../utils/regex';
import { step } from '../utils/step';
import { BasePage } from './base.page';

const category = (slug: string): RankingCategory => {
  const found = testData.rankings.categories.find((c) => c.slug === slug);
  if (!found) throw new Error(`Unknown rankings category "${slug}" - add it to rankings.json`);
  return found;
};

export class RankingsPage extends BasePage {
  protected readonly pageKey = 'rankingsMen' as const;
  private current: RankingCategory = category('batting');

  /** Opens a gender + category directly, e.g. openFor('women', 'bowling'). */
  async openFor(gender: string, slug: string): Promise<void> {
    await step(`Open ${gender} ${slug} rankings`, async () => {
      this.current = category(slug);
      await this.goto(rankingsPath(gender, slug));
    });
  }

  async expectHeadingShown(): Promise<void> {
    await step('Verify rankings heading', async () => {
      await this.expectHeading(testData.rankings.headingPattern);
    });
  }

  async expectCategoriesShown(): Promise<void> {
    await step('Verify rankings category tabs', async () => {
      for (const c of testData.rankings.categories) {
        await expect(tabByLabel(this.main, c.label), `tab "${c.label}"`).toBeVisible();
      }
    });
  }

  /** Clicks a category tab (batting, bowling, all-rounder, teams) and checks the URL. */
  async openCategory(slug: string): Promise<void> {
    await step(`Open rankings category "${slug}"`, async () => {
      const target = category(slug);
      await tabByLabel(this.main, target.label).click();
      const pattern = escapeRegExp(testData.rankings.pathTemplate)
        .replace(escapeRegExp('{gender}'), '[a-z]+')
        .replace(escapeRegExp('{category}'), escapeRegExp(slug));
      await expect(this.page).toHaveURL(new RegExp(`${pattern}/?$`));
      this.current = target;
    });
  }

  async expectFormatsShown(): Promise<void> {
    await step('Verify rankings formats', async () => {
      for (const f of testData.rankings.formats) await expect(textOption(this.main, f), `format "${f}"`).toBeVisible();
    });
  }

  /**
   * Switches format (TEST / ODI / T20). Rows update in place and the URL stays the same.
   * The selected state is CSS only, so it is not asserted.
   */
  async selectFormat(format: string): Promise<void> {
    await step(`Select format "${format}"`, async () => {
      const url = this.page.url();
      await textOption(this.main, format).click();
      await expect(this.page).toHaveURL(url);
    });
  }

  /**
   * A row exists at the given position and links to a player/team page.
   * Structure only: WHO holds the position is live data and is never asserted.
   */
  async expectRowAtPosition(position: number): Promise<void> {
    await step(`Verify ${this.current.slug} rankings have a row at position ${position}`, async () => {
      const row = rowAtPosition(this.main, this.current.rowLinkPrefix, position);
      await expect(row, `row at position ${position}`).toBeVisible();
      await expect(linksWithHrefPrefix(row, this.current.rowLinkPrefix), 'row link').toHaveCount(1);
    });
  }

  /** Rows for the current category are listed (count only, never names or ratings). */
  async expectRankingsShown(): Promise<void> {
    await step(`Verify ${this.current.slug} rankings rows`, async () => {
      const rows = linksWithHrefPrefix(this.main, this.current.rowLinkPrefix).filter({ visible: true });
      await expect(rows.first(), 'rankings rows').toBeVisible();
      expect(await rows.count(), 'rankings rows count').toBeGreaterThan(1);
    });
  }
}
