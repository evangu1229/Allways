import InsoleC4 from '../../components/InsoleC4.jsx';
import styles from './FootGuide.module.css';

// 화면 아래 발 안내 카드 (S-09-F-02 ~ S-09F-05 공통)
// 양발 그림에서 누를 곳(part)을 강조하고, 제목·설명을 보여 줍니다.
// 카드 자체가 화면 입력 버튼입니다: 누르고 있으면 그 부위를 누른 것으로 칩니다. (AGENTS.md F10)
// part: 'forefoot' | 'heel' / brandTitle: 제목을 버건디로 (입질·끌어올리기)
// press, holding: useFootPartHold()가 돌려준 값
function FootGuide({
  part,
  title,
  description,
  brandTitle = false,
  press,
  holding,
}) {
  const classes = [styles.guide, holding && styles.holding]
    .filter(Boolean)
    .join(' ');

  return (
    <button type="button" className={classes} {...press}>
      <span className={styles.feet} aria-hidden="true">
        <InsoleC4 side="left" state={part} className={styles.insole} />
        <InsoleC4 side="right" state={part} className={styles.insole} />
      </span>
      <span className={styles.text}>
        <span
          className={
            brandTitle ? `${styles.title} ${styles.brand}` : styles.title
          }
        >
          {title}
        </span>
        <span className={styles.description}>{description}</span>
      </span>
    </button>
  );
}

export default FootGuide;
