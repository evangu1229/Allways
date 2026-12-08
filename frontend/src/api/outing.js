import { respond } from './respond.js';
import { outingDefault } from '../mocks/outing.js';

export function getOuting() {
  return respond(outingDefault);
}
