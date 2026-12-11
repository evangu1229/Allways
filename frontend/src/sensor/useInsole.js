import { useSyncExternalStore } from 'react';
import { getInsoleState, subscribeInsole } from './insole.js';

// 깔창 연결 상태를 화면에서 읽습니다 (sensor/insole.js).
// 예: const insole = useInsole(); insole.connection === 'connected', insole.sides.left.hz, insole.validSteps
export function useInsole() {
  return useSyncExternalStore(subscribeInsole, getInsoleState);
}
