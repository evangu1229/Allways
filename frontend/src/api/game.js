import { gameChoices } from '../mocks/game.js';

/** @returns {Promise<import('./types.js').GameChoice[]>} */
export async function getGameChoices() {
  return gameChoices.map((game) => ({ ...game }));
}
