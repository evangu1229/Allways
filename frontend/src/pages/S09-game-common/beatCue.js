let context;

// 준비 버튼의 사용자 동작에서만 소리를 활성화합니다.
export function enableBeatCue() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    context ??= new Audio();
    void context.resume().catch(() => {});
  } catch {
    /* 소리를 사용할 수 없어도 시각 박자는 계속 동작합니다. */
  }
}

export function playBeatCue() {
  if (document.hidden) return;
  try {
    if (context?.state === 'running') {
      const tone = context.createOscillator();
      const gain = context.createGain();
      tone.frequency.value = 440;
      gain.gain.setValueAtTime(0.12, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.12);
      tone.connect(gain);
      gain.connect(context.destination);
      tone.start();
      tone.stop(context.currentTime + 0.12);
      tone.onended = () => {
        tone.disconnect();
        gain.disconnect();
      };
    }
    navigator.vibrate?.(60);
  } catch {
    /* 미지원 환경에서는 원의 크기로 박자를 안내합니다. */
  }
}
