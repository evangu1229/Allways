import { useEffect, useRef, useState } from 'react';

// 앞꿈치·뒤꿈치 누르기 입력 (낚시 전용 임시 훅)
// 실제 인솔 대신 키보드와 화면 누르기로 대신합니다. (AGENTS.md F10)
//   앞꿈치: W 또는 ↑ 키 / 뒤꿈치: S 또는 ↓ 키
//   화면: press를 넘긴 요소(발 안내 카드)를 누르고 있기
// 공통 훅 useFootInput()은 왼발(A)·오른발(L)만 다뤄서, 낚시에 필요한 부위 입력을 여기서 처리합니다.
// 나중에 공통 훅에 부위 입력이 생기면 이 파일 대신 공통 훅을 씁니다. (준비 노트 7장)
// 글자(event.key)가 아니라 키 자리(event.code)로 확인합니다.
// 한글 입력 상태에서는 S 키가 'ㄴ'이나 'Process'로 들어와서 글자로는 알아볼 수 없기 때문입니다.
export const FOOT_PART_KEYS = Object.freeze({
  forefoot: ['KeyW', 'ArrowUp'],
  heel: ['KeyS', 'ArrowDown'],
});

// part: 'forefoot' | 'heel'
// duration: 다 채워야 하는 시간(ms). 생략하면 끝없이 (누르고 있는지만 봄)
// onComplete: duration만큼 눌렀을 때 한 번 부름
// 손을 떼면 시간이 멈추고, 다시 누르면 이어서 쌓입니다. (감점 없음, F10)
// resetKey: 이 값이 바뀌면 쌓인 시간을 0으로 (단계가 바뀔 때). 누르고 있는 상태는 그대로 이어집니다.
// part가 null이면 입력을 받지 않습니다.
export function useFootPartHold({
  part,
  duration = Infinity,
  onComplete,
  resetKey,
}) {
  const [holding, setHolding] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  // 단계(resetKey)가 바뀌면 쌓인 시간을 0으로, 입력을 받지 않는 단계면 누름 해제 (그리는 중에 바로 반영)
  const [lastKey, setLastKey] = useState(resetKey);
  if (lastKey !== resetKey) {
    setLastKey(resetKey);
    setElapsed(0);
    if (!part) setHolding(false);
  }

  // 키보드
  useEffect(() => {
    const keys = FOOT_PART_KEYS[part];
    if (!keys) return undefined;
    const matches = (event) => keys.includes(event.code);
    const down = (event) => {
      if (!matches(event)) return;
      event.preventDefault();
      setHolding(true);
    };
    const up = (event) => {
      if (matches(event)) setHolding(false);
    };
    const release = () => setHolding(false);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', release);
    };
  }, [part]);

  // 누르고 있는 동안 시간 쌓기
  useEffect(() => {
    if (!holding) return undefined;
    let frame;
    let last = performance.now();
    const tick = (now) => {
      const step = now - last;
      last = now;
      setElapsed((prev) => Math.min(prev + step, duration));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [holding, duration]);

  const done = elapsed >= duration;
  useEffect(() => {
    if (done) onCompleteRef.current?.();
  }, [done]);

  // 화면 누르기: 이 값을 누를 요소에 그대로 펼쳐 넣습니다. <button {...press}>
  const press = {
    onPointerDown: (event) => {
      if (!part) return;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      setHolding(true);
    },
    onPointerUp: () => setHolding(false),
    onPointerCancel: () => setHolding(false),
    onLostPointerCapture: () => setHolding(false),
    onContextMenu: (event) => event.preventDefault(),
  };

  return {
    holding,
    elapsed,
    progress: Number.isFinite(duration) ? elapsed / duration : 0,
    press,
  };
}
