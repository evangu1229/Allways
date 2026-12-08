// 하던 게임으로 돌아가는 주소 (공통)
// 게임 화면이 진행 중일 때 자기 주소를 적어 두면, 하단 탭 "게임"이 게임 고르기(/game) 대신 그 주소로 갑니다.
// 게임을 끝내거나 처음으로 돌아가면 지웁니다. 브라우저 탭을 닫으면 사라집니다(sessionStorage).
// 사용 예: setGameResumePath(ROUTES.GAME_FISHING) / clearGameResumePath()
const KEY = 'allways:game-resume-path';

export function getGameResumePath() {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setGameResumePath(path) {
  try {
    sessionStorage.setItem(KEY, path);
  } catch {
    // 저장소를 쓸 수 없으면(사생활 보호 모드 등) 게임 탭은 원래대로 /game으로 갑니다.
  }
}

export function clearGameResumePath() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // 위와 같음
  }
}
