// 움직임을 줄이도록 설정한 사람에게는 부드럽게 스크롤하지 않고 바로 이동합니다.
export function scrollBehavior() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth';
}
