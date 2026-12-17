import { expect } from '@playwright/test';
import { testData } from '../data/test-data';
import { tabByLabel } from '../locators/dynamic';
import { step } from '../utils/step';
import { BasePage } from './base.page';

export class SchedulePage extends BasePage {
  protected readonly pageKey = 'scheduleInternational' as const;

  async expectHeadingShown(): Promise<void> {
    await step('Verify schedule heading', async () => {
      await this.expectHeading(testData.schedule.headingPattern);
    });
  }

  async expectTabsShown(labels: string[]): Promise<void> {
    await step(`Verify ${labels.length} schedule tabs`, async () => {
      for (const label of labels) await expect(tabByLabel(this.main, label), `tab "${label}"`).toBeVisible();
    });
  }

  /** Switches schedule tab and checks the tab's URL. */
  async selectTab(label: string): Promise<void> {
    await step(`Select schedule tab "${label}"`, async () => {
      const tab = testData.schedule.tabs.find((t) => t.label === label);
      if (!tab) throw new Error(`Unknown schedule tab "${label}" - add it to schedule.json`);
      await tabByLabel(this.main, label).click();
      await this.expectUrlOf(tab.page);
    });
  }

  /** At least one series is listed (count only, never names or dates). */
  async expectSeriesShown(): Promise<void> {
    await step('Verify series are listed', async () => {
      await this.expectLinksShown(testData.schedule.seriesLinkPrefix,'series links');
    });
  }
}
