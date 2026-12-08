import Card from '../../components/Card.jsx';
import StatusChip from './StatusChip.jsx';
import styles from './ChangePage.module.css';

const STATUS = {
  collecting: { label: '모으는 중', tone: 'neutral' },
  similar: { label: '비슷해요', tone: 'good' },
  changed: { label: '달라졌어요', tone: 'brand' },
};

// 지표별 상태 카드 (Figma "지표별 상태", "비슷한 점"): 지표 이름 + 오른쪽 상태 표시, 줄 사이 구분선
// title: 카드 제목 (없어도 됨). 예: "비슷한 점"
function MetricStatusList({ title, metrics }) {
  return (
    <Card className={styles.metricCard}>
      {title && <h3 className={styles.cardTitle}>{title}</h3>}
      <ul className={styles.metricList}>
        {metrics.map((metric) => (
          <li key={metric.id} className={styles.metricRow}>
            <span className={styles.metricTitle}>{metric.title}</span>
            <StatusChip tone={STATUS[metric.status].tone}>
              {STATUS[metric.status].label}
            </StatusChip>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default MetricStatusList;
