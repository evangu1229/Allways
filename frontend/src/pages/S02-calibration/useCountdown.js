import { useEffect, useState } from 'react';

// 초 단위 카운트다운. 이 훅을 쓰는 컴포넌트가 처음 그려질 때 seconds부터 1초마다 1씩 줄어 0에서 멈춥니다.
// 다시 시작하려면 컴포넌트를 새로 그립니다(key 변경).
// 실제 인솔이 없어서 "자세 유지 측정"을 시간으로만 흉내 냅니다. (AGENTS.md F2)
// 돌려주는 값: 남은 초 (0이면 끝)
export function useCountdown(seconds) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining((n) => {
        if (n <= 1) clearInterval(timer);
        return Math.max(n - 1, 0);
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return remaining;
}
