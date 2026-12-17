import { test, expect } from '../../src/fixtures';
import { venueDateTime } from '../../src/utils/cricket';

test('TC-201 | Scorecard header and result match the match info and scorecard APIs @e2e @scorecard @TC-201 @smoke',
  async ({ matchApi, scorecard }) => {
    test.info().annotations.push({ type: 'testcase', description: 'TC-201' });

    const { info, card } = await test.step('Call the match info API and the scorecard API', async () => {
      const [info, card] = [await matchApi.info(), await matchApi.scorecard()];
      expect(info.state, 'info.state').toBe('Complete');
      expect(card.ismatchcomplete, 'hscard.ismatchcomplete').toBe(true);
      return { info, card };
    });

    await test.step('Open the scorecard page', async () => {
      await scorecard.open();
      await expect(scorecard.matchTabs).toContainText(
        ['Info', 'Live', 'Scorecard', 'Squads', 'Overs', 'Graphs', 'Highlights', 'Full Commentary', 'News']);
    });

    await test.step('Read the H1', async () => {
      // Desktop shows full team names; the short-name title ("IND vs WI, …") is the mobile variant.
      await expect(scorecard.title).toHaveText(
        `${info.team1.teamname} vs ${info.team2.teamname}, ${info.matchdesc}, ${info.seriesname} - Scorecard`);
    });

    await test.step('Read "Series:" in the header line', async () => {
      await expect(scorecard.headerItem('Series')).toHaveText(`Series: ${info.seriesname}`);
    });

    await test.step('Read "Venue:" in the header line', async () => {
      await expect(scorecard.headerItem('Venue')).toHaveText(`Venue: ${info.venueinfo.ground}, ${info.venueinfo.city}`);
    });

    await test.step('Read "Date & Time:" in the header line', async () => {
      // The page puts a non-breaking space before the time; toHaveText normalises whitespace.
      await expect(scorecard.headerItem('Date & Time')).toHaveText(`Date & Time: ${venueDateTime(info)}`);
    });

    await test.step('Read the result line above the innings tabs', async () => {
      await expect(scorecard.resultLine(card.status), 'result line = hscard.status').toBeVisible();
      // info.status may hold the toss text, so the winner comes from shortstatus ("IND won").
      const winnerShort = info.shortstatus.replace(/\s+won$/i, '');
      const winner = [info.team1, info.team2].find((t) => t.teamsname === winnerShort);
      expect(winner, `team "${winnerShort}" from shortstatus`).toBeDefined();
      expect(card.status, 'result names the shortstatus winner').toMatch(new RegExp(`^${winner!.teamname} won\\b`));
    });
  });
