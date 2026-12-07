import Ieumi from '../../components/Ieumi.jsx';
import activityAura from '../../assets/walk/activity-aura.svg';
import quietAura from '../../assets/walk/activity-aura-quiet.svg';
import pageStyles from './WalkPage.module.css';
import styles from './DayMessageView.module.css';

// 걸음 기록 대신 인사만 보여주는 날 (문구는 Figma 그대로)
const MESSAGES = {
  // Figma "S-03d-01 · 쉬어 간 날"
  'rest-day': {
    motion: 'greet',
    aura: quietAura,
    title: '오늘은 쉬어 가요',
    description: '편안한 하루를 보내세요.',
    status: '아직 걸음 기록이 없어요',
  },
  // Figma "S-03d-02 · 돌아온 날"
  back: {
    motion: 'walking',
    aura: activityAura,
    title: '다시 만나 반가워요',
    description: '나의 속도로 천천히.',
    status: '오늘의 걸음을 모으고 있어요',
  },
};

// 인사 화면 (state=rest-day, back)
// 큰 이음이와 인사말, 빈 활동 흐름 막대와 기록 상태 한 줄만 보여줍니다.
// kind: MESSAGES의 이름
function DayMessageView({ kind }) {
  const { motion, aura, title, description, status } = MESSAGES[kind];

  return (
    <main className={styles.content}>
      <div className={pageStyles.hero}>
        <img className={pageStyles.aura} src={aura} alt="" aria-hidden="true" />
        <Ieumi motion={motion} className={pageStyles.ieumi} />
      </div>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.description}>{description}</p>
      <div className={styles.status}>
        {/* Figma "빈 활동 흐름": 수치 없는 회색 막대 */}
        <span className={styles.emptyFlow} aria-hidden="true" />
        <p className={styles.statusText}>{status}</p>
      </div>
    </main>
  );
}

export default DayMessageView;
