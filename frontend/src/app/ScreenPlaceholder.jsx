import { useScreenState } from '../hooks/useScreenState.js';
import styles from './ScreenPlaceholder.module.css';

// 뼈대 단계의 임시 화면입니다. 화면 번호, 화면 이름, 지금 state 값만 보여줍니다.
// 담당자가 실제 화면을 만들면 페이지에서 더 이상 쓰지 않습니다.
function ScreenPlaceholder({ screenId, screenName }) {
  const state = useScreenState();

  return (
    <main className={styles.screen}>
      <p className={styles.id}>{screenId}</p>
      <h1 className={styles.name}>{screenName}</h1>
      <p className={styles.state}>state: {state}</p>
    </main>
  );
}

export default ScreenPlaceholder;
