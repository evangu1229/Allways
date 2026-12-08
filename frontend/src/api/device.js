import { deviceStatus } from '../mocks/common.js';
import { insolePairing } from '../mocks/device.js';
import { respond } from './respond.js';

/**
 * 인솔 기기 상태 (켜진 발, 지금 발이 닿아 있는지)
 * @returns {Promise<import('./types.js').DeviceStatus>}
 */
export function getDeviceStatus() {
  return respond(deviceStatus);
}

/**
 * 깔창 연결 화면 (S-01c-1 연결 전): 발마다 연결 상태
 * @returns {Promise<import('./types.js').InsolePairing>}
 */
export function getInsolePairing() {
  return respond(insolePairing);
}
