import { writeFile } from 'node:fs/promises';
import { getSteam } from '../lib/steam.js';
try {
  const { updatedAt, games } = await getSteam();
  await writeFile('steam.json', JSON.stringify({updatedAt,games}));
} catch (error) {
  if (error.message !== 'private') throw error;
  await writeFile('steam.json', JSON.stringify({private:true}));
}
