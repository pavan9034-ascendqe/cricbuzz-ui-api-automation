/*
 * Response shapes of the RapidAPI match endpoints, only the fields the tests read.
 * Taken from real responses of match 151532 (16 Dec 2026).
 */

export interface Batter {
  id: number;
  name: string;
  /** Dismissal text; "" = did not bat, "not out" = batted, not dismissed. */
  outdec: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  /** String, e.g. "103.33"; "0" when the batter did not bat. */
  strkrate: string;
  iscaptain: boolean;
  iskeeper: boolean;
}

/** No no-ball / wide counts per bowler: those exist only in extras. */
export interface Bowler {
  id: number;
  name: string;
  /** Cricket notation as text: "10", "0.4". */
  overs: string;
  maidens: number;
  runs: number;
  wickets: number;
  /** String, e.g. "6" or "5.4". */
  economy: string;
}

export interface Extras {
  byes: number;
  legbyes: number;
  wides: number;
  noballs: number;
  penalty: number;
  total: number;
}

export interface Innings {
  inningsid: number;
  batteamname: string;
  batteamsname: string;
  score: number;
  wickets: number;
  /** Cricket notation as a number: 50.0, 41.4. */
  overs: number;
  runrate: number;
  batsman: Batter[];
  bowler: Bowler[];
  extras: Extras;
}

/** GET /mcenter/v1/{matchId}/hscard */
export interface Scorecard {
  /** Result text, e.g. "India won by 8 wkts". */
  status: string;
  ismatchcomplete: boolean;
  scorecard: Innings[];
}

export interface TeamInfo {
  teamid: number;
  teamname: string;
  teamsname: string;
}

/** GET /mcenter/v1/{matchId} (flat object, lowercase keys). */
export interface MatchInfo {
  matchid: number;
  seriesname: string;
  matchdesc: string;
  state: string;
  /** Milliseconds since epoch (UTC). */
  startdate: number;
  /** For some matches this is the TOSS text, not the result: use shortstatus. */
  status: string;
  /** e.g. "IND won". */
  shortstatus: string;
  team1: TeamInfo;
  team2: TeamInfo;
  venueinfo: { ground: string; city: string; country: string; timezone: string };
}
