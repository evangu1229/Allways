import { useEffect, useState } from 'react';
import Ieumi from '../../components/Ieumi.jsx';
import styles from './IeumiFade.module.css';

// 모션이 바뀔 때 이전 모션과 새 모션을 겹쳐 서서히 바꿔 주는 이음이
// (화면 상태가 바뀔 때 이음이가 뚝 끊겨 보이지 않게)
// motion, size: Ieumi와 같음 / className: 위치·반전 등
const FADE_MS = 400;

function IeumiFade({ motion, size = 140, className }) {
  const [layers, setLayers] = useState([{ id: 0, motion }]);

  // 새 모션이 오면 위에 한 겹 더 올림 (그리는 중에 바로 반영)
  const top = layers[layers.length - 1];
  if (top.motion !== motion) {
    setLayers([top, { id: top.id + 1, motion }]);
  }

  // 겹친 뒤 FADE_MS가 지나면 아래(이전 모션)를 치움
  useEffect(() => {
    if (layers.length < 2) return undefined;
    const timer = setTimeout(
      () => setLayers((prev) => prev.slice(-1)),
      FADE_MS,
    );
    return () => clearTimeout(timer);
  }, [layers]);

  const classes = className ? `${styles.stack} ${className}` : styles.stack;

  return (
    <div className={classes} style={{ width: size, height: size }}>
      {layers.map((layer, index) => {
        const isTop = index === layers.length - 1;
        let layerClass = styles.layer;
        if (layers.length > 1) {
          layerClass = isTop
            ? `${styles.layer} ${styles.fadeIn}`
            : `${styles.layer} ${styles.fadeOut}`;
        }
        return (
          <Ieumi
            key={layer.id}
            motion={layer.motion}
            size={size}
            className={layerClass}
          />
        );
      })}
    </div>
  );
}

export default IeumiFade;
