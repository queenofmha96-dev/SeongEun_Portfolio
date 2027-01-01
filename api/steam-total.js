import { ownedHours } from '../lib/steam.js';
export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  try {
    const libraryHours = await ownedHours();
    res.setHeader(
      'Cache-Control',
      'public, max-age=0, s-maxage=1800, stale-while-revalidate=300',
    );
    return res.status(200).json({ libraryHours });
  } catch (error) {
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
    return res
      .status(502)
      .json({
        libraryHours: null,
        error: /^upstream_\d{3}$/.test(error.message)
          ? error.message
          : 'unavailable',
      });
  }
}
