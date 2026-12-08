import { useEffect, useState } from 'react';
import reveal from './reveal.module.css';

// S12-my-walk/useReveal.js 복사본 (S-12 화면 구성을 S-02에도 쓰기로 한 팀장 결정)

// 정해 둔 때(ms)마다 하나씩 나타나게 합니다.
// times: 항목별로 나타날 때 [600, 1200, ...] (순서대로 1번, 2번 …)
// 돌려줌: revealClass(순서) → 그 항목에 붙일 className, count → 지금까지 나타난 수
export function useReveal(times) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const timers = times.map((ms, i) => setTimeout(() => setCount(i + 1), ms));
    return () => timers.forEach(clearTimeout);
    // 처음 한 번만 (times는 화면마다 고정값)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const revealClass = (order) =>
    `${reveal.reveal} ${count >= order ? reveal.shown : ''}`;
  return { revealClass, count };
}
