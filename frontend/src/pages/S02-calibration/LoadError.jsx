import Button from '../../components/Button.jsx';
import styles from './LoadError.module.css';

// 데이터를 받지 못했을 때 안내 (Figma 프레임 없음: S-03 불러오기 실패와 같은 문구)
// onRetry: "다시 시도"를 누르면 다시 불러옵니다.
function LoadError({ onRetry }) {
  return (
    <div className={styles.error} role="alert">
      <p className={styles.message}>기록을 불러오지 못했어요</p>
      <div className={styles.action}>
        <Button variant="ghost" size="medium" onClick={onRetry}>
          다시 시도
        </Button>
      </div>
    </div>
  );
}

export default LoadError;
