import AppBar from '../../components/AppBar.jsx';
import styles from './StepHeader.module.css';

const TOTAL = 4;

// S-12-1~4 위쪽 공통: 뒤로 가기 + 단계 막대 4칸 + "1/4 단계 · 준비"
// 모션 없이 처음부터 보입니다.
// step: 지금 단계(1~4) / name: 단계 이름 / onBack: 있으면 뒤로 가기 버튼
// fill: true면 지금 단계 칸이 왼쪽부터 차오릅니다 (앞 단계에서 넘어왔을 때, 예: S-12-2)
// 뒤로 가기가 없어도 상단 바 자리는 남겨서, 단계마다 막대가 같은 자리에 있게 합니다.
function StepHeader({ step, name, onBack, fill = false }) {
  return (
    <div className={styles.header}>
      <AppBar onBack={onBack} />
      <div className={styles.stepper}>
        <div className={styles.segments} aria-hidden="true">
          {Array.from({ length: TOTAL }, (_, i) => {
            const current = i === step - 1;
            let state = '';
            if (i < step)
              state = current && fill ? styles.filling : styles.done;
            return (
              <span key={i} className={styles.segment}>
                <span className={`${styles.bar} ${state}`} />
              </span>
            );
          })}
        </div>
        <p className={styles.label}>
          {step}/{TOTAL} 단계 · {name}
        </p>
      </div>
    </div>
  );
}

export default StepHeader;
