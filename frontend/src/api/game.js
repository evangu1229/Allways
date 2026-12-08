import { gameChoices } from '../mocks/game.js';
import { getLastDrumHits } from './drum.js';
import { getFishingGame } from './fishing.js';
import { getCyclingGame } from './cycling.js';

/** @returns {Promise<import('./types.js').GameChoice[]>} */
export async function getGameChoices() {
  const [fishing, cycling] = await Promise.all([getFishingGame(), getCyclingGame()]);
  const lastHits = getLastDrumHits();
  const fishIds = new Set(fishing.fish.map((fish) => fish.id));
  const collectionCount = new Set(fishing.foundFishIds.filter((id) => fishIds.has(id))).size;
  const stampIds = new Set(cycling.stops.filter((stop) => stop.stampName).map((stop) => stop.id));
  const stampCount = new Set(cycling.checkpoint.stampedStopIds.filter((id) => stampIds.has(id))).size;
  return gameChoices.map((game) => {
    if (game.id === 'drum') return { ...game, lastHits, record: `지난 기록 ${lastHits}회` };
    if (game.id === 'fishing') return { ...game, collectionCount, collectionTotal: fishIds.size, record: `도감 ${collectionCount} / ${fishIds.size}` };
    return { ...game, stampCount, stampTotal: stampIds.size, record: `도장 ${stampCount} / ${stampIds.size}` };
  });
}
