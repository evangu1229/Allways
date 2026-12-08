import { drumMock } from '../mocks/drum.js';
import { respond } from './respond.js';

/** @returns {Promise<import('./types.js').DrumGame>} */
export function getDrumGame() {
  return respond(drumMock);
}
