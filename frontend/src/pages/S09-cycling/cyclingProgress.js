// 하던 자전거 여행 저장 (하단 탭으로 다른 화면에 갔다가 돌아왔을 때 이어 하기)
// 브라우저 세션에만 저장합니다(sessionStorage). 탭을 닫으면 사라집니다.
// "여기서 쉬기"로 남기는 기록(checkpoint)과는 다릅니다. 그건 api/cycling.js가 저장합니다.
// 저장 값: { state, run } — 떠날 때의 화면, 한 판의 진행
const KEY = 'allways:cycling-progress';

// 이어 할 만한 화면: 달리기·쉼터 도착. 지도·결과는 이어 할 것이 없음
const IN_PROGRESS_STATES = ['ride', 'stamp'];

export function isInProgress(state) {
  return IN_PROGRESS_STATES.includes(state);
}

export function loadCyclingProgress() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY));
    return saved && isInProgress(saved.state) && saved.run ? saved : null;
  } catch {
    return null;
  }
}

export function saveCyclingProgress(progress) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // 저장할 수 없으면(사생활 보호 모드 등) 이어 하기 없이 처음부터 합니다.
  }
}

export function clearCyclingProgress() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // 위와 같음
  }
}
