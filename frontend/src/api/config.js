// 계산 기준값 (config/config.json, NFR-06). 서버가 GET /api/config로 그대로 돌려줍니다.
// 목업 모드에서는 null입니다 (기준값을 화면 코드에 따로 적지 않기 위해).
import { isServerMode, request } from './server.js';

let cached = null;

/**
 * @returns {Promise<Record<string, any> | null>} config.json 내용. 목업 모드면 null
 */
export async function getDashboardConfig() {
  if (!isServerMode()) return null;
  if (!cached) {
    cached = request('/config').catch((error) => {
      cached = null; // 실패하면 다음에 다시 받음
      throw error;
    });
  }
  return cached;
}
