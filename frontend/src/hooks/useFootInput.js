import { useEffect, useRef } from 'react';

// 인솔 대체 입력. 방향키 + 기존 팀 규칙의 A/L을 함께 지원합니다.
// auto-repeat, 편집 중 입력, 포커스를 잃은 키의 가짜 release를 제외합니다.
export function useFootInput({
  enabled = true,
  onPress,
  onRelease,
  onReset,
} = {}) {
  const callbacks = useRef({ onPress, onRelease, onReset });
  useEffect(() => {
    callbacks.current = { onPress, onRelease, onReset };
  });
  useEffect(() => {
    if (!enabled) return undefined;
    const held = new Set();
    const sideOf = (code) =>
      ({ ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyL: 'right' })[
        code
      ];
    const reset = () => {
      held.clear();
      callbacks.current.onReset?.();
    };
    const down = (event) => {
      const side = sideOf(event.code);
      if (
        !side ||
        event.target?.closest?.(
          'input, textarea, select, [contenteditable="true"]',
        ) ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey
      )
        return;
      event.preventDefault();
      if (event.repeat || held.has(event.code)) return;
      const alreadyDown = [...held].some((code) => sideOf(code) === side);
      held.add(event.code);
      if (!alreadyDown) callbacks.current.onPress?.(side);
    };
    const up = (event) => {
      const side = sideOf(event.code);
      if (!side || !held.delete(event.code)) return;
      event.preventDefault();
      if (![...held].some((code) => sideOf(code) === side))
        callbacks.current.onRelease?.(side);
    };
    const visibility = () => {
      if (document.hidden) reset();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', reset);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', reset);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [enabled]);
}
