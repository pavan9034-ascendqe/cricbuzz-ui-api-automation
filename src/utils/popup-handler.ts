import { Page } from '@playwright/test';

/**
 * Dismisses overlays only when they appear, using the overlay's own close button.
 * Register once per page (fixture), before the first navigation.
 * Never force-click through overlays and never click ads.
 */
export async function registerPopupHandlers(page: Page): Promise<void> {
  const consent = page
    .getByRole('dialog')
    .filter({ hasText: /cookie|consent|privacy|notification/i });

  await page.addLocatorHandler(consent, async (dialog) => {
    const dismiss = dialog
      .getByRole('button', { name: /accept|agree|got it|close|no thanks|not now|later/i })
      .first();
    if (await dismiss.isVisible()) await dismiss.click();
  });

  // Google full-screen interstitial ("#google_vignette"). It catches the first internal link
  // click and covers the page; after its own "Close ad" button the original navigation goes on.
  // Seen on Cricbuzz mobile web, 2026-11-06. Only the close button is clicked, never the ad.
  const vignette = page.locator('ins[data-vignette-loaded="true"]');
  await page.addLocatorHandler(vignette, async (overlay) => {
    await overlay
      .locator('iframe')
      .first()
      .contentFrame()
      .getByRole('button', { name: /close ad|close/i })
      .first()
      .click();
  });
}

const BLOCKED = /access denied|you don't have permission|verify you are human|are you a robot/i;

/**
 * Throws when the CDN / bot protection served a block page instead of the site.
 * Stop and report: never retry with stealth, fake user agents or other bypasses.
 */
export async function assertNotBlocked(page: Page): Promise<void> {
  const title = await page.title().catch(() => '');
  const heading = page.getByRole('heading', { name: BLOCKED }).first();
  const headingShown = await heading.isVisible().catch(() => false);
  if (BLOCKED.test(title) || headingShown) {
    throw new Error(
      `Blocked / bot-check page at ${page.url()} (title: "${title}"). ` +
        'The site did not serve the requested page. Check access with the site owner.',
    );
  }
}
