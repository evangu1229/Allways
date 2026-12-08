// S-09C 자전거 데이터 함수
// 지금은 mocks/cycling.js를 돌려주고, 나중에 FastAPI 서버를 붙일 때 이 파일 안쪽만 바꿉니다. (AGENTS.md F9)
// 서버가 없어서 "여기서 쉬기"로 저장한 곳(checkpoint)은 브라우저(localStorage)에 대신 저장합니다.
import { cyclingMock } from '../mocks/cycling.js';

const CHECKPOINT_KEY = 'allways:cycling-checkpoint';

function readSavedCheckpoint() {
  try {
    const saved = JSON.parse(localStorage.getItem(CHECKPOINT_KEY));
    return saved && Array.isArray(saved.stampedStopIds) ? saved : null;
  } catch {
    return null;
  }
}

// 자전거 여행 한 판에 필요한 데이터
// 돌려주는 값:
// {
//   stops: [{ id, key, name, stampName?, scenery?, enterScenery?, enterAt?, teaser? }],  멈추는 곳 5곳 (지도 순서)
//   pedalsPerStop: 20, pauseAfterMs: 3000,        쉼터까지 페달 수, 멈춤으로 보는 시간
//   today: '12.03', lastPedals: 35,               오늘 날짜(도장), 지난번 페달 수
//   checkpoint: { stampedStopIds, stampDates },   마지막으로 쉬어 간 곳 (받은 도장, 도장 날짜)
//   guides, enterToast, samples                    안내 문구, 예시 판
// }
export async function getCyclingGame() {
  const game = structuredClone(cyclingMock);
  const saved = readSavedCheckpoint();
  const validIds = new Set(game.stops.filter((stop) => stop.stampName).map((stop) => stop.id));
  game.checkpoint = {
    stampedStopIds: [...new Set((saved?.stampedStopIds ?? []).filter((id) => validIds.has(id)))],
    stampDates: saved?.stampDates && typeof saved.stampDates === 'object' ? saved.stampDates : {},
  };
  return game;
}

// "여기서 쉬기": 받은 도장을 저장합니다. 다음에 들어오면 이 도장부터 이어서 달립니다.
// checkpoint: { stampedStopIds: ['STOP-1', ...], stampDates: { 'STOP-1': '12.03' } }
export async function saveCyclingCheckpoint(checkpoint) {
  localStorage.setItem(CHECKPOINT_KEY, JSON.stringify(checkpoint));
  return checkpoint;
}
