import styles from './StepBar.module.css';

// 단계 막대 + "3/3 단계 · 확인 동작 1/3" (S12-my-walk/StepHeader.jsx 구성 복사)
// S-02는 상단 바를 페이지(index.jsx)가 그리므로 막대와 글자만 둡니다.
// 보정 단계 묶음: 1 발 들기 · 2 두 발 서기 · 3 센서 반응 확인 (첫 화면 단계 안내와 같음)
// step: 지금 묶음(1~total) / name: 단계 이름 / fill: true면 지금 칸이 왼쪽부터 차오름 (앞 묶음에서 넘어왔을 때)
function StepBar({ step, total, name, fill = false }) {
  return (
    <div className={styles.stepper}>
      <div className={styles.segments} aria-hidden="true">
        {Array.from({ length: total }, (_, i) => {
          const current = i === step - 1;
          let state = '';
          if (i < step) state = current && fill ? styles.filling : styles.done;
          return (
            <span key={i} className={styles.segment}>
              <span className={`${styles.bar} ${state}`} />
            </span>
          );
        })}
      </div>
      <p className={styles.label}>
        {step}/{total} 단계 · {name}
      </p>
    </div>
  );
}

export default StepBar;
