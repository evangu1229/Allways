import styles from './ChangePage.module.css';

// 작은 상태 표시 (Figma "상태 · 모으는 중" / "상태 · 날짜 바꾸기" 등). 모서리 12, 안쪽 4/8, 14 Medium.
// tone: 'neutral'(회색, 모으는 중) | 'brand'(연한 버건디, 날짜 바꾸기·달라졌어요) | 'good'(연한 초록, 비슷해요)
function StatusChip({ tone = 'neutral', children }) {
  return (
    <span className={`${styles.chip} ${styles[`chip-${tone}`]}`}>
      {children}
    </span>
  );
}

export default StatusChip;
