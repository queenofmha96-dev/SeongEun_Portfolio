import { getSteam, getSnapshot } from '../lib/steam.js';
export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  try {
    const data = await (process.env.STEAM_SOURCE === 'direct'
      ? getSteam()
      : getSnapshot());
    res.setHeader(
      'Cache-Control',
      'public, max-age=0, s-maxage=180, stale-while-revalidate=60',
    );
    return res.status(200).json(data);
  } catch (error) {
    const code = /^(private|invalid|upstream_[0-9]{3})$/.test(error.message)
      ? error.message
      : error.name === 'TimeoutError'
        ? 'timeout'
        : 'unavailable';
    res.setHeader('Cache-Control', 'no-store');
    return res
      .status(error.message === 'private' ? 403 : 502)
      .json({ success: false, error: code });
  }
}
