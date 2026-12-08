import { Link } from 'react-router';
import styles from './ChangePage.module.css';

// 맨 위 "어제 · 12월 3일(목)과 비교 [날짜 바꾸기]" 줄.
// [날짜 바꾸기]를 누르면 지금 화면 위에 S-04d 비교할 날 선택 시트가 열립니다 (화면 흐름도 v2.5).
// sheetHref: 시트를 여는 주소 (index.jsx가 지금 화면 주소에 &sheet=compare를 붙여 줍니다)
function CompareHeader({ compareDay, compareDate, sheetHref }) {
  // 어제가 아닌 날은 compareDay가 날짜("12월 2일")라 겹치지 않게 날짜만 씁니다
  const label = compareDate.startsWith(compareDay)
    ? compareDate
    : `${compareDay} · ${compareDate}`;
  return (
    <div className={styles.compareHeader}>
      <p className={styles.compareLabel}>{label}과 비교</p>
      <Link
        className={`${styles.chip} ${styles['chip-brand']}`}
        to={sheetHref}
        replace
      >
        날짜 바꾸기
      </Link>
    </div>
  );
}

export default CompareHeader;
