import Button from '../../components/Button.jsx';
import styles from './ErrorView.module.css';

// 불러오기 실패 (state=error, 또는 api/ 호출이 실패했을 때)
// Figma 프레임 없음: 문구와 버튼은 팀장 결정에 따름.
// onRetry: "다시 시도"를 누르면 다시 불러옵니다.
function ErrorView({ onRetry }) {
  return (
    <main className={styles.content} role="alert">
      <p className={styles.message}>기록을 불러오지 못했어요</p>
      <div className={styles.action}>
        <Button variant="ghost" size="medium" onClick={onRetry}>
          다시 시도
        </Button>
      </div>
    </main>
  );
}

export default ErrorView;
