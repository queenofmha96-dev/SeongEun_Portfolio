const id = '76561198177113007';
const field = (s, tag) =>
  (s.split('<' + tag + '>')[1]?.split('</' + tag + '>')[0] || '')
    .trim()
    .replace(/^<!\[CDATA\[|\]\]>$/g, '')
    .replaceAll('&amp;', '&');
function hours(s) {
  const n = Number(s.replaceAll(',', ''));
  return s && Number.isFinite(n) && n >= 0 ? n : null;
}
export function parseSteam(xml) {
  if (
    field(xml, 'privacyState') === 'private' ||
    /profile is private/i.test(xml)
  )
    throw Error('private');
  if (field(xml, 'steamID64') !== id || field(xml, 'privacyState') !== 'public')
    throw Error('invalid');
  const games = new Map();
  for (const [block] of xml.matchAll(
    /<mostPlayedGame>[\s\S]*?<\/mostPlayedGame>/g,
  )) {
    const appId = field(block, 'gameLink').match(/\/app\/(\d+)/)?.[1];
    const name = field(block, 'gameName');
    if (!appId || !name) continue;
    games.set(appId, {
      appId,
      name,
      hours2wk: hours(field(block, 'hoursPlayed')),
      hoursTotal: hours(field(block, 'hoursOnRecord')),
    });
  }
  if (!games.size && xml.includes('<mostPlayedGame>')) throw Error('invalid');
  return [...games.values()].sort(
    (a, b) => (b.hours2wk || 0) - (a.hours2wk || 0),
  );
}
async function request(url) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(7500),
    headers: {
      'User-Agent': 'SeongeunPortfolio/1.0',
      Accept: 'application/xml, text/xml, application/json',
    },
  });
  if (!res.ok) throw Error('upstream_' + res.status);
  return res;
}
export async function ownedHours() {
  const key = (
    process.env.STEAM_WEB_API_KEY || process.env.steam_api_key
  )?.trim();
  if (!key) return null;
  const params = new URLSearchParams({
    key,
    steamid: id,
    include_played_free_games: '1',
  });
  const res = await request(
    'https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/?' + params,
  );
  const { response } = await res.json();
  if (
    !response?.games?.length ||
    response.games.length !== response.game_count ||
    !response.games.every(
      (g) =>
        Number.isSafeInteger(g.playtime_forever) && g.playtime_forever >= 0,
    )
  )
    return null;
  return (
    Math.round(
      response.games.reduce((sum, g) => sum + g.playtime_forever, 0) / 6,
    ) / 10
  );
}
export async function getSteam() {
  const [xml, libraryHours] = await Promise.all([
    request(
      'https://steamcommunity.com/profiles/' + id + '/?xml=1&l=english',
    ).then((r) => r.text()),
    ownedHours().catch(() => null),
  ]);
  const games = parseSteam(xml);
  return {
    success: true,
    updatedAt: new Date().toISOString(),
    libraryHours,
    games,
  };
}

async function portfolioHours() {
  if (process.env.STEAM_WEB_API_KEY || process.env.steam_api_key)
    return ownedHours();
  const res = await request(
    'https://sound-portfolio-murex.vercel.app/api/steam-total',
  );
  const { libraryHours } = await res.json();
  return Number.isFinite(libraryHours) && libraryHours >= 0
    ? libraryHours
    : null;
}
export async function getSnapshot() {
  const [data, libraryHours] = await Promise.all([
    request(
      'https://raw.githubusercontent.com/queenofmha96-dev/SeongEun_Portfolio/steam-feed/steam.json',
    ).then((r) => r.json()),
    portfolioHours().catch(() => null),
  ]);
  if (data.private) throw Error('private');
  if (
    !Number.isFinite(Date.parse(data.updatedAt)) ||
    !Array.isArray(data.games)
  )
    throw Error('invalid');
  return {
    success: true,
    updatedAt: data.updatedAt,
    libraryHours,
    games: data.games,
  };
}
