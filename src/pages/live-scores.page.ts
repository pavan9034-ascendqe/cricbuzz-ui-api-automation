import { expect } from '@playwright/test';
import { testData } from '../data/test-data';
import { tabByLabel } from '../locators/dynamic';
import { step } from '../utils/step';
import { BasePage } from './base.page';

export class LiveScoresPage extends BasePage {
  protected readonly pageKey = 'liveScores' as const;

  async expectHeadingShown(): Promise<void> {
    await step('Verify live scores heading', async () => {
      await this.expectHeading(testData.liveScores.headingPattern);
    });
  }

  async expectTabsShown(labels: string[]): Promise<void> {
    await step(`Verify ${labels.length} live scores tabs`, async () => {
      for (const label of labels) await expect(tabByLabel(this.main, label), `tab "${label}"`).toBeVisible();
    });
  }

  /** Switches tab (Live / Recent / Upcoming) and checks the tab's URL. */
  async selectTab(label: string): Promise<void> {
    await step(`Select live scores tab "${label}"`, async () => {
      const tab = testData.liveScores.tabs.find((t) => t.label === label);
      if (!tab) throw new Error(`Unknown live scores tab "${label}" - add it to live-scores.json`);
      await tabByLabel(this.main, label).click();
      await this.expectUrlOf(tab.page);
    });
  }

  async expectMatchesShown(): Promise<void> {
    await step('Verify match cards are listed', async () => {
      await this.expectLinksShown(testData.liveScores.matchLinkPrefix, 'match cards');
    });
  }

  /** Opens the first listed match. No hard-coded match IDs. */
  async openFirstMatch(): Promise<void> {
    await step('Open the first match', async () => {
      await this.openFirstLink(testData.liveScores.matchLinkPrefix, 'matchDetail');
    });
  }
}
