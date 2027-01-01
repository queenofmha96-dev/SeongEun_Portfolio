import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSteam } from '../lib/steam.js';
import handler from '../api/steam-sync.js';
const xml = (body = '') =>
  '<profile><steamID64>76561198177113007</steamID64><privacyState>public</privacyState>' +
  body +
  '</profile>';
function game(id, recent, total) {
  return (
    '<mostPlayedGame><gameName><![CDATA[Game]]></gameName><gameLink><![CDATA[https://steamcommunity.com/app/' +
    id +
    ']]></gameLink><hoursPlayed>' +
    recent +
    '</hoursPlayed><hoursOnRecord>' +
    total +
    '</hoursOnRecord></mostPlayedGame>'
  );
}
test('sort by fortnight, keep >4, deduplicate, handle missing and grouped numbers', () => {
  const games = parseSteam(
    xml(
      game(1, 0, '1,200') +
        game(2, 2, 5) +
        game(3, 1, '') +
        game(4, 4, 9) +
        game(5, 5, 10) +
        game(5, 5, 10),
    ),
  );
  assert.deepEqual(
    games.map((g) => g.appId),
    ['5', '4', '2', '3', '1'],
  );
  assert.equal(games[4].hoursTotal, 1200);
  assert.equal(games.find((g) => g.appId === '3').hoursTotal, null);
});
test('empty, private, malformed and login responses', () => {
  assert.deepEqual(parseSteam(xml()), []);
  assert.throws(
    () => parseSteam('<privacyState>private</privacyState>'),
    /private/,
  );
  assert.throws(() => parseSteam('<html>login</html>'));
  assert.throws(() => parseSteam(xml('<mostPlayedGame></mostPlayedGame>')));
});
test('owned hours require complete response. No credential in output', async (t) => {
  const previous = process.env.STEAM_WEB_API_KEY;
  process.env.STEAM_SOURCE = 'direct';
  t.after(() => {
    delete process.env.STEAM_SOURCE;
  });
  t.after(() => {
    if (previous === undefined) delete process.env.STEAM_WEB_API_KEY;
    else process.env.STEAM_WEB_API_KEY = previous;
  });
  process.env.STEAM_WEB_API_KEY = 'test-secret';
  let count = 2;
  t.mock.method(globalThis, 'fetch', async (url) =>
    url.includes('steamcommunity')
      ? new Response(xml(game(1, 0, 3)))
      : Response.json({
          response: { game_count: count, games: [{ playtime_forever: 90 }] },
        }),
  );
  const res = {
    setHeader() {},
    status(s) {
      assert.equal(s, 200);
      return this;
    },
    json(data) {
      return data;
    },
  };
  const query = () => handler({ method: 'GET' }, res);
  assert.equal((await query()).libraryHours, null);
  count = 1;
  const data = await query();
  assert.equal(data.libraryHours, 1.5);
  assert.ok(!JSON.stringify(data).includes('test-secret'));
});

test('production uses scheduled data and respects privacy', async (t) => {
  let hidden = false;
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url === 'https://sound-portfolio-murex.vercel.app/api/steam-total')
      return Response.json({ libraryHours: 123.4 });
    assert.ok(url.includes('steam-feed/steam.json'));
    return Response.json(
      hidden
        ? { private: true }
        : { updatedAt: '2027-01-01T17:05:28.000Z', games: [] },
    );
  });
  const res = {
    setHeader() {},
    status(s) {
      this.code = s;
      return this;
    },
    json(data) {
      return data;
    },
  };
  const query = () => handler({ method: 'GET' }, res);
  assert.equal((await query()).updatedAt, '2027-01-01T17:05:28.000Z');
  assert.equal(res.code, 200);
  assert.equal((await query()).libraryHours, 123.4);
  hidden = true;
  assert.equal((await query()).error, 'private');
  assert.equal(res.code, 403);
});
