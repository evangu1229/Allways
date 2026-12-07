import { useSearchParams } from 'react-router';

// 주소의 ?state= 값을 읽습니다. 값이 없으면 'default'를 돌려줍니다. (AGENTS.md F6)
// 예: /walk?state=sensor-check → 'sensor-check'
export function useScreenState() {
  const [searchParams] = useSearchParams();
  return searchParams.get('state') || 'default';
}
