import { useEffect, useRef, useState } from 'react';
import Ieumi from './Ieumi.jsx';
import styles from './IeumiSwitch.module.css';

// 이음이 모션을 자연스럽게 바꿉니다.
// 이음이 모션은 모두 "선 자세"로 시작하고 끝나서, 지금 동작을 끝까지 마친 뒤(선 자세)
// 다음 모션으로 바로 넘기면 겹치거나 멈춘 채 바뀌지 않고 이어집니다.
// 다음 모션은 미리 불러와 두었다가(보이지 않게 멈춤) 넘길 때 바로 재생합니다.
//
// motion: 보여 줄 모션. null이면 지금 동작을 마치고 선 자세로 멈춥니다.
// size: 크기 px (기본 140) / className: 바깥 자리 조정용
// onChange(motion): 실제로 모션이 바뀐 순간 / onStand(): null로 선 자세가 된 순간
const SAFETY_MS = 6000; // 영상이 안 되는 환경(정지 그림)에서는 끝 신호가 없어서 이 시간 뒤에 넘깁니다.

function IeumiSwitch({ motion, size = 140, className, onChange, onStand }) {
  const [playing, setPlaying] = useState(motion); // 지금 보이는 모션
  const [stood, setStood] = useState(false); // 선 자세로 멈췄는지

  const waiting = motion !== playing || (motion === null && !stood);

  const finish = () => {
    if (motion === null) {
      setStood(true);
      onStand?.();
    } else if (motion !== playing) {
      setPlaying(motion);
      setStood(false);
      onChange?.(motion);
    }
  };
  // 안전 타이머가 늘 최신 finish를 부르도록 (렌더가 끝난 뒤 갱신)
  const finishRef = useRef(finish);
  useEffect(() => {
    finishRef.current = finish;
  });

  useEffect(() => {
    if (!waiting) return undefined;
    const timer = setTimeout(() => finishRef.current(), SAFETY_MS);
    return () => clearTimeout(timer);
  }, [waiting]);

  // 보이는 모션 + 다음에 나올 모션(미리 불러옴)
  const layers = [playing];
  if (motion && motion !== playing) layers.push(motion);

  const classes = className ? `${styles.stack} ${className}` : styles.stack;
  return (
    <div className={classes} style={{ width: size, height: size }}>
      {layers.map((name) => {
        const visible = name === playing;
        return (
          <div
            key={name}
            className={`${styles.layer} ${visible ? styles.on : ''}`}
          >
            <Ieumi
              motion={name}
              size={size}
              loop={visible ? !waiting : false}
              paused={!visible || stood}
              onEnded={visible ? finish : undefined}
            />
          </div>
        );
      })}
    </div>
  );
}

export default IeumiSwitch;
