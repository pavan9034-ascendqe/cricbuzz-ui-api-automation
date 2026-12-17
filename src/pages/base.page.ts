import { expect, Locator, Page } from '@playwright/test';
import { PageKey, pageInfo, titlePattern, urlPattern } from '../data/test-data';
import { hamburgerMenu, headingByPattern, linksWithHrefPrefix, mainContent, navLink } from '../locators/dynamic';
import { assertNotBlocked } from '../utils/popup-handler';
import { step } from '../utils/step';

export abstract class BasePage {
  protected abstract readonly pageKey: PageKey;

  constructor(protected readonly page: Page) {}

  protected get main(): Locator {
    return mainContent(this.page);
  }

  /** Opens this page. Waits for DOMContentLoaded only: ad scripts can hold `load` past 30s. */
  async open(): Promise<void> {
    await step(`Open ${this.pageKey}`, async () => {
      await this.goto(pageInfo(this.pageKey).path);
    });
  }

  /** URL matches this page's pattern and the title carries the brand. */
  async expectLoaded(): Promise<void> {
    await step(`Verify ${this.pageKey} is loaded`, async () => {
      await this.expectUrlOf(this.pageKey);
      await expect(this.page).toHaveTitle(titlePattern);
    });
  }

  /** Current URL matches the pattern of any page key (e.g. after a menu click or tab switch). */
  async expectUrlOf(key: PageKey): Promise<void> {
    await step(`Verify URL is ${key}`, async () => {
      await expect(this.page).toHaveURL(urlPattern(key));
    });
  }

  /**
   * Clicks a site menu link: desktop header, mobile bottom bar or mobile drawer.
   * Opens the drawer first when the link is parked off-screen.
   */
  async clickMenu(label: string): Promise<void> {
    await step(`Click menu "${label}"`, async () => {
      const link = navLink(this.page, label);
      await expect(link, `menu link "${label}"`).toHaveCount(1);
      if (!(await this.isInViewport(link))) await this.openMenu(link);
      await link.click();
    });
  }

  /** Every given menu label is shown (opens the mobile drawer when needed). */
  async expectMenuItemsShown(labels: string[]): Promise<void> {
    await step(`Verify menu shows ${labels.length} items`, async () => {
      for (const label of labels) {
        const link = navLink(this.page, label);
        await expect(link, `menu link "${label}"`).toHaveCount(1);
        if (!(await this.isInViewport(link))) await this.openMenu(link);
        await expect(link, `menu link "${label}"`).toBeInViewport();
      }
    });
  }

  /** Phone layout: hamburger shown and no horizontal scroll. */
  async expectMobileLayout(): Promise<void> {
    await step('Verify mobile layout', async () => {
      await expect(hamburgerMenu(this.page), 'hamburger menu').toBeVisible();
      await expect
        .poll(
          () => this.page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
          { message: 'page has no horizontal scroll' },
        )
        .toBe(true);
    });
  }

  /**
   * Mobile: taps the hamburger until the drawer item slides into view.
   * An early tap (before the page script is ready) is ignored, so it re-taps.
   */
  protected async openMenu(target: Locator): Promise<void> {
    await step('Open mobile menu', async () => {
      const hamburger = hamburgerMenu(this.page);
      await expect(hamburger, 'hamburger menu').toBeVisible();
      await expect(async () => {
        await hamburger.tap();
        await expect(target).toBeInViewport({ timeout: 2_000 });
      }).toPass({ timeout: 15_000 });
    });
  }

  protected async goto(path: string): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    await assertNotBlocked(this.page);
  }

  protected async expectHeading(pattern: string): Promise<void> {
    await expect(headingByPattern(this.page, pattern), `heading /${pattern}/`).toBeVisible();
  }

  /** At least one VISIBLE link in main starts with the prefix (cards / list rows). */
  protected async expectLinksShown(prefix: string, what: string): Promise<void> {
    const links = linksWithHrefPrefix(this.main, prefix).filter({ visible: true });
    await expect(links.first(), what).toBeVisible();
    expect(await links.count(), `${what} count`).toBeGreaterThan(0);
  }

  /** Clicks the first visible link in main with the prefix and checks the detail URL. */
  protected async openFirstLink(prefix: string, detailKey: PageKey): Promise<void> {
    const first = linksWithHrefPrefix(this.main, prefix).filter({ visible: true }).first();
    await expect(first).toBeVisible();
    await first.click();
    await this.expectUrlOf(detailKey);
    await assertNotBlocked(this.page);
  }

  private async isInViewport(locator: Locator): Promise<boolean> {
    const box = await locator.boundingBox();
    const viewport = this.page.viewportSize();
    if (!box || !viewport) return false;
    return box.x >= 0 && box.x < viewport.width && box.y >= 0 && box.y < viewport.height;
  }
}
