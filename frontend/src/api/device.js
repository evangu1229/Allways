import { deviceStatus } from '../mocks/common.js';
import { respond } from './respond.js';

/**
 * 인솔 기기 상태 (켜진 발, 지금 발이 닿아 있는지)
 * @returns {Promise<import('./types.js').DeviceStatus>}
 */
export function getDeviceStatus() {
  return respond(deviceStatus);
}
