import type { Batter, Extras, Innings, MatchInfo } from '../api/match.types';

/** API overs 50.0 -> "50", 41.4 -> "41.4" (how the site prints them). */
export const oversText = (overs: number | string): string => String(overs).replace(/\.0$/, '');

/** Cricket overs to balls: "41.4" -> 250. */
export const oversToBalls = (overs: number | string): number => {
  const [o, b = '0'] = String(overs).split('.');
  return Number(o) * 6 + Number(b);
};

/** 1 -> "1st", 2 -> "2nd" ... */
export const ordinal = (n: number): string => ['1st', '2nd', '3rd', '4th'][n - 1] ?? `${n}th`;

/** Captain / keeper suffix as the SCORECARD prints it: " (c & wk)", " (c)", " (wk)" or "". */
export const scorecardMarker = (b: Pick<Batter, 'iscaptain' | 'iskeeper'>): string =>
  b.iscaptain && b.iskeeper ? ' (c & wk)' : b.iscaptain ? ' (c)' : b.iskeeper ? ' (wk)' : '';

/** Same flags as the SQUADS page prints them: "(C & WK)", "(C)", "(WK)" or "". */
export const squadsMarker = (b: Pick<Batter, 'iscaptain' | 'iskeeper'>): string =>
  b.iscaptain && b.iskeeper ? '(C & WK)' : b.iscaptain ? '(C)' : b.iskeeper ? '(WK)' : '';

/** Same flags as the INFO page prints them: " (c) (wk)", " (c)", " (wk)" or "". */
export const infoMarker = (b: Pick<Batter, 'iscaptain' | 'iskeeper'>): string =>
  (b.iscaptain ? ' (c)' : '') + (b.iskeeper ? ' (wk)' : '');

/** Removes any captain / keeper suffix from a displayed name. */
export const stripMarker = (name: string): string => name.replace(/\s*\((c|wk|c & wk)\)\s*/gi, ' ').trim();

export const batted = (i: Innings): Batter[] => i.batsman.filter((b) => b.outdec !== '');
export const didNotBat = (i: Innings): Batter[] => i.batsman.filter((b) => b.outdec === '');

/** "14 (b 0, lb 3, w 9, nb 2, p 0)" */
export const extrasText = (x: Extras): string =>
  `${x.total} (b ${x.byes}, lb ${x.legbyes}, w ${x.wides}, nb ${x.noballs}, p ${x.penalty})`;

/** "295-7 (50 Overs, RR: 5.9)" */
export const totalText = (i: Innings): string =>
  `${i.score}-${i.wickets} (${oversText(i.overs)} Overs, RR: ${i.runrate})`;

/** "295-7 (50 Ov)" */
export const headerScoreText = (i: Innings): string => `${i.score}-${i.wickets} (${oversText(i.overs)} Ov)`;

/** Team id of an innings, matched by short name in the match info ("WI" -> 10). */
export const teamIdOf = (info: MatchInfo, i: Innings): number => {
  const team = [info.team1, info.team2].find((t) => t.teamsname === i.batteamsname);
  if (!team) throw Error(`No team "${i.batteamsname}" in match info`);
  return team.teamid;
};

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** startdate in the venue's time zone, as the header prints it: "Sunday, September 27, 2:00 PM". */
export const venueDateTime = (info: MatchInfo): string => {
  const m = (info.venueinfo.timezone || '+00:00').match(/^([+-])(\d\d):(\d\d)$/);
  if (!m) throw Error(`Unexpected venue timezone "${info.venueinfo.timezone}"`);
  const offsetMin = (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3]));
  const d = new Date(Number(info.startdate) + offsetMin * 60_000);
  const h = d.getUTCHours();
  const time = `${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  return `${DAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${time}`;
};

export const sum = (values: Array<number | string>): number => values.reduce<number>((s, v) => s + Number(v), 0);
