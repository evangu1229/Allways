// FastAPI 서버 호출. frontend/.env.local에 VITE_API_BASE_URL이 있을 때만 서버를 씁니다.
// 없으면 지금처럼 mocks/ 가짜 데이터를 씁니다. 그래서 서버 없이도 모든 화면이 그대로 열립니다.
// 서버 JSON은 snake_case입니다. camelCase로 바꾸는 일은 api/ 안에서만 합니다. (AGENTS.md F12)
// API 명세: docs/gom991002/05_백엔드_API_1차.md

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

// 가명 ID (REQ-07.2). 로그인이 생기기 전까지는 환경변수로 정합니다.
export const PARTICIPANT_ID = import.meta.env.VITE_PARTICIPANT_ID || 'P01';

const TIMEOUT_MS = 8000;

export function isServerMode() {
  return BASE_URL !== '';
}

/**
 * 서버에 요청하고 JSON을 돌려줍니다. 응답이 비어 있으면(204) null.
 * 8초 안에 답이 없거나 실패하면 오류를 던집니다. 화면은 오류 상태로 처리합니다.
 * 서버가 답한 실패는 error.status에 응답 코드가 있고, 네트워크 실패·시간 초과는 없습니다.
 * @param {string} path '/participants/P01/walks/today'처럼 /api 뒤의 주소
 * @param {{ method?: string, body?: unknown }} [options]
 */
export async function request(path, { method = 'GET', body } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${BASE_URL}/api${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) {
      const error = new Error(`서버 응답 ${res.status}: ${method} ${path}`);
      // 다시 보내도 되는지 판단할 때 씁니다 (api/syncQueue.js)
      error.status = res.status;
      throw error;
    }
    return res.status === 204 ? null : await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export function participantPath(rest) {
  return `/participants/${encodeURIComponent(PARTICIPANT_ID)}${rest}`;
}
