// S-02 화면에서 쓰는 표시 함수

// 마지막 기록 시각 → '방금 전' / '5분 전' / '3시간 전' / '2일 전' (S-03과 같은 규칙)
export function formatTimeAgo(isoString, now = Date.now()) {
  const minutes = Math.floor((now - new Date(isoString).getTime()) / 60000);
  if (!(minutes >= 1)) return '방금 전';
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  return `${Math.floor(hours / 24)}일 전`;
}
