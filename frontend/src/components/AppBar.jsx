import styles from './AppBar.module.css';

// 상단 바 (Figma 컴포넌트 "App Bar"). 배경이 투명해서 아래 그라데이션이 보입니다.
// title: 화면 제목
// onBack: 있으면 왼쪽에 뒤로 가기 버튼("‹")을 보여줍니다.
// right: 오른쪽 자리 (인솔 표시·톱니바퀴 등을 넣습니다)
function AppBar({ title, onBack, right }) {
  return (
    <header className={styles.bar}>
      {onBack && (
        <button
          type="button"
          className={styles.back}
          onClick={onBack}
          aria-label="뒤로 가기"
        >
          ‹
        </button>
      )}
      <h1 className={styles.title}>{title}</h1>
      {right && <div className={styles.right}>{right}</div>}
    </header>
  );
}

export default AppBar;
