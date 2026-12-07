import { INSOLE_IMAGE } from './insoleStates.js';
import styles from './InsoleC4.module.css';

// 깔창 한 짝 (Figma "Insole C-4", 확정 디자인 C-4)
// side: 'left' | 'right'
// state: 'walking'(걷는 중) | 'standing'(서 있기) | 'forefoot'(앞발) | 'heel'(뒤꿈치) | 'outer'(바깥쪽) | 'none'(닿지 않음)
// 그림은 꾸밈용이라 화면 낭독기가 읽지 않습니다. 의미를 읽어줘야 하면 alt를 넘깁니다.
function InsoleC4({ side = 'left', state = 'walking', alt = '', className }) {
  const src = INSOLE_IMAGE[`${side}-${state}`];
  if (!src) {
    if (import.meta.env.DEV)
      console.warn(`[InsoleC4] 없는 조합: side="${side}" state="${state}"`);
    return null;
  }
  return (
    <img
      className={className ? `${styles.insole} ${className}` : styles.insole}
      src={src}
      alt={alt}
      aria-hidden={alt ? undefined : true}
    />
  );
}

export default InsoleC4;
