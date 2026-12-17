import { Locator, Page } from '@playwright/test';
import { exactLabel, regexFrom } from '../utils/regex';

/*
 * Locator builders. They only FIND elements: no clicks, no assertions.
 * Labels and patterns come from src/data/*.json.
 *
 * Cricbuzz has no <header>/<nav> landmarks and only auto-generated CSS classes.
 * Site chrome (desktop header, mobile drawer, mobile bottom bar) sits outside <main>,
 * and the layout that doesn't apply is display:none, so role locators skip it.
 * Scoping to "outside <main>" separates menu links from same-named links on
 * match cards (e.g. 7 "Schedule" links on the home page, 1 in the header).
 */

type Scope = Page | Locator;

const outsideMain = (page: Page): Locator => page.locator(':not(main *)');

/** The page's main content area. */
export const mainContent = (page: Page): Locator => page.locator('main');

/**
 * Menu link in the site chrome: desktop header, mobile drawer or mobile bottom bar.
 * Labels: navigation.json (menuItems / mobileMenuItems / mobileBottomBar).
 */
export const navLink = (page: Page, label: string): Locator =>
  page.getByRole('link', { name: exactLabel(label) }).and(outsideMain(page));

/**
 * Link in the mobile drawer. Same lookup as navLink. The drawer is parked off-screen until it
 * opens, so check it with toBeInViewport(), not just toBeVisible().
 */
export const drawerLink = navLink;

/**
 * Mobile hamburger: three plain <div> bars with no role or label. It is the first <div>
 * beside the logo link (a[href="/"]).
 */
export const hamburgerMenu = (page: Page): Locator =>
  page.locator('div:has(> a[href="/"]) > div:first-child').first();

/** Tab that may be a real tab on one layout and a link on another (schedule, live scores, rankings). */
export const tabByLabel = (scope: Scope, label: string): Locator =>
  scope
    .getByRole('tab', { name: exactLabel(label) })
    .or(scope.getByRole('link', { name: exactLabel(label) }))
    .first();

/**
 * Clickable text with no role, e.g. rankings formats "TEST" / "ODI" / "T20" (plain divs).
 * Scope it to mainContent().
 */
export const textOption = (scope: Scope, label: string): Locator =>
  scope.getByText(exactLabel(label));

/** Heading whose name matches a regex string from JSON (e.g. rankings.headingPattern). */
export const headingByPattern = (scope: Scope, pattern: string): Locator =>
  scope.getByRole('heading', { name: regexFrom(pattern) }).first();

/** Button by its visible label. */
export const buttonByLabel = (scope: Scope, label: string): Locator =>
  scope.getByRole('button', { name: exactLabel(label) }).first();

const cssString = (value: string): string => value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

/** Links whose href contains a stable URL fragment, e.g. "/cricket-series/". */
export const linksWithHref = (scope: Scope, fragment: string): Locator =>
  scope.locator(`a[href*="${cssString(fragment)}"]`);

/**
 * List row (a div, not a table row) whose text starts with a position number and that holds a
 * link with the prefix. Rankings rows read "1 | Player name+country link | rating".
 * `^1\D` keeps 1 apart from 10, 11...; `.last()` = innermost matching div = the row itself.
 */
export const rowAtPosition = (scope: Locator, linkPrefix: string, position: number): Locator =>
  scope
    .locator('div')
    .filter({ has: scope.page().locator(`a[href^="${cssString(linkPrefix)}"]`) })
    .filter({ hasText: new RegExp(`^\\s*${position}\\D`) })
    .filter({ visible: true })
    .last();

/**
 * Links whose href starts with a stable prefix. Used for list rows and cards:
 * rankings rows (/profiles/, /cricket-team/), match cards (/live-cricket-scores/).
 */
export const linksWithHrefPrefix = (scope: Scope, prefix: string): Locator =>
  scope.locator(`a[href^="${cssString(prefix)}"]`);
