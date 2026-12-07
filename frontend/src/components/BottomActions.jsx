import { useLayoutEffect, useRef, useState } from 'react';
import styles from './BottomActions.module.css';

// 화면 아래에 고정되는 버튼 자리. 버튼(Button) 1~2개를 children으로 넣습니다.
// layout: 'stack'(기본, 세로로 쌓기: 주요 버튼을 위에) | 'row'(가로로 나란히, S-01a 형태)
// 하단 탭이 있는 화면에서는 탭 바로 위에 붙습니다 (AppLayout이 위치를 알려줍니다).
// 고정된 버튼에 내용이 가려지지 않도록, 버튼 높이만큼 빈 자리를 함께 만듭니다.
function BottomActions({ layout = 'stack', children }) {
  const barRef = useRef(null);
  const [height, setHeight] = useState(0);

  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return undefined;
    const update = () => setHeight(bar.offsetHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className={styles.spacer} style={{ height }} aria-hidden="true" />
      <div
        ref={barRef}
        className={`${styles.bar} ${layout === 'row' ? styles.row : styles.stack}`}
      >
        {children}
      </div>
    </>
  );
}

export default BottomActions;
