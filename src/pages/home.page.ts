import { testData } from '../data/test-data';
import { step } from '../utils/step';
import { BasePage } from './base.page';

export class HomePage extends BasePage {
  protected readonly pageKey = 'home' as const;

  /** Match cards on the home page link to single matches (count only, never scores). */
  async expectMatchCardsShown(): Promise<void> {
    await step('Verify match cards are shown', async () => {
      await this.expectLinksShown(testData.liveScores.matchLinkPrefix, 'match cards');
    });
  }

  /** Opens the first match card. No hard-coded match IDs. */
  async openFirstMatch(): Promise<void> {
    await step('Open the first match card', async () => {
      await this.openFirstLink(testData.liveScores.matchLinkPrefix, 'matchDetail');
    });
  }
}
