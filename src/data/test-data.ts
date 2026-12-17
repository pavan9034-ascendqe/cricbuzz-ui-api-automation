import site from './site.json';
import navigation from './navigation.json';
import rankings from './rankings.json';
import schedule from './schedule.json';
import liveScores from './live-scores.json';
import testCases from './test-cases.json';

export type PageKey = keyof typeof site.pages;

export interface PageInfo { path: string; urlPattern: string; verified: boolean }
export interface MenuItem { label: string; page: PageKey; smoke: boolean }
export interface Tab { label: string; page: PageKey }
export interface RankingCategory { label: string; slug: string; rowLinkPrefix: string }
export type RankingFormat = (typeof rankings.formats)[number];

export const testData = {
  site,
  navigation: navigation as {
    menuItems: MenuItem[];
    mobileMenuItems: MenuItem[];
    mobileBottomBar: MenuItem[];
  },
  rankings: rankings as Omit<typeof rankings, 'categories'> & { categories: RankingCategory[] },
  schedule: schedule as Omit<typeof schedule, 'tabs'> & { tabs: Tab[] },
  liveScores: liveScores as Omit<typeof liveScores, 'tabs'> & { tabs: Tab[] },
  testCases: testCases as Omit<typeof testCases, '_note' | 'TC-101' | 'TC-102' | 'TC-103' | 'TC-104'> & {
    'TC-101': { menuPage: PageKey; category: string; format: string };
    'TC-102': { menuPages: PageKey[] };
    'TC-103': { menuPage: PageKey };
    'TC-104': { menuPage: PageKey; tab: string };
  },
} as const;

/** Desktop header label of the menu item that opens a page, e.g. menuLabel('rankingsMen') -> "Rankings". */
export function menuLabel(page: PageKey): string {
  const item = testData.navigation.menuItems.find((m) => m.page === page);
  if (!item) throw new Error(`No desktop menu item opens "${page}" - check navigation.json`);
  return item.label;
}

/**
 * Mobile label of the menu item that opens a page. Bottom bar first (always on screen),
 * then the hamburger drawer, e.g. mobileMenuLabel('liveScores') -> "Matches".
 */
export function mobileMenuLabel(page: PageKey): string {
  const { mobileBottomBar, mobileMenuItems } = testData.navigation;
  const item = [...mobileBottomBar, ...mobileMenuItems].find((m) => m.page === page);
  if (!item) throw new Error(`No mobile menu item opens "${page}" - check navigation.json`);
  return item.label;
}

/** Path, URL pattern and verified flag for a page key from site.json. */
export function pageInfo(key: string): PageInfo {
  const info = (site.pages as Record<string, PageInfo>)[key];
  if (!info) throw new Error(`Unknown page key "${key}" - add it to src/data/site.json`);
  return info;
}

/** URL pattern of a page as a RegExp, for expect(page).toHaveURL(). */
export const urlPattern = (key: string): RegExp => new RegExp(pageInfo(key).urlPattern);

/** Brand pattern for expect(page).toHaveTitle(). */
export const titlePattern = new RegExp(site.titlePattern);

/** Builds a rankings path, e.g. rankingsPath('men', 'bowling'). */
export const rankingsPath = (gender: string, category: string): string =>
  rankings.pathTemplate.replace('{gender}', gender).replace('{category}', category);

// Fail fast if a menu item or tab points to a page key that site.json doesn't have.
[
  ...testData.navigation.menuItems,
  ...testData.navigation.mobileMenuItems,
  ...testData.navigation.mobileBottomBar,
  ...testData.schedule.tabs,
  ...testData.liveScores.tabs,
].forEach((item) => pageInfo(item.page));

// Fail fast if a test case names a page, category or format the data doesn't have.
{
  const tc = testData.testCases;
  const menuPages = [tc['TC-101'].menuPage, ...tc['TC-102'].menuPages, tc['TC-103'].menuPage, tc['TC-104'].menuPage];
  menuPages.forEach(menuLabel);
  menuPages.forEach(mobileMenuLabel);
  for (const c of [tc['TC-101'], tc['TC-105']]) {
    if (!rankings.categories.some((x) => x.slug === c.category)) throw new Error(`test-cases.json: unknown category "${c.category}"`);
    if (!rankings.formats.includes(c.format)) throw new Error(`test-cases.json: unknown format "${c.format}"`);
  }
  if (!schedule.tabs.some((t) => t.label === tc['TC-104'].tab)) throw new Error(`test-cases.json: unknown schedule tab "${tc['TC-104'].tab}"`);
}
