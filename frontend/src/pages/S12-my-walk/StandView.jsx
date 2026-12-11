import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { ROUTES } from '../../app/routes.js';
import BottomActions from '../../components/BottomActions.jsx';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import Ieumi from '../../components/Ieumi.jsx';
import InsoleMap from '../../components/InsoleMap.jsx';
import { finishCalibration } from '../../sensor/insole.js';
import StepHeader from './StepHeader.jsx';
import { useReveal } from './useReveal.js';
import styles from './StandView.module.css';

// 3단계 두 발 서기 (Figma 하이파이 UI "S-12-3 두 발 서기" 세 장: 까치발 → 뒤꿈치 → 바깥쪽)
// 확인 동작 하나마다 한 화면입니다. state=tiptoe | heel | outer
// 1. 단계 막대는 바로 보이고(까치발 화면에서는 3번째 칸이 차오름), 제목 → 안내 → 이음이와 깔창 → 확인 목록이 차례로 나타납니다.
// 2. 이음이는 그 자세(까치발 등)가 되면 멈춰서 그대로 있습니다.
// 3. 지금 동작은 "확인 중"으로 3초 동안 있고, 그동안 깔창의 눌려야 하는 곳이 서서히 붉어집니다.
// 4. 3초 뒤 "통과"로 바뀌고, 이음이는 선 자세로 돌아오고, 다음 단계 버튼이 켜집니다.
// 실제 눌림 확인은 이번 범위가 아니라서 시간이 지나면 통과로 보여 줍니다.

const STANDS = [
  {
    id: 'tiptoe',
    label: '까치발 서기',
    title: '까치발로 서 주세요',
    guide: '의자나 벽을 잡고 뒤꿈치를 살짝 들어요',
    motion: 'tiptoe', // 20 까치발 서기
    insole: 'forefoot',
    area: '발 앞쪽',
    hint: '발 앞쪽 두 곳이 눌리면 통과예요',
  },
  {
    id: 'heel',
    label: '뒤꿈치로 서기',
    title: '뒤꿈치로 서 주세요',
    guide: '의자나 벽을 잡고 발 앞쪽을 살짝 들어요',
    motion: 'heel-stand', // 21 뒤꿈치로 서기
    insole: 'heel',
    area: '뒤꿈치',
    hint: '뒤꿈치 쪽이 눌리면 통과예요',
  },
  {
    id: 'outer',
    label: '발 바깥쪽으로 서기',
    title: '발 바깥쪽으로 서 주세요',
    guide: '의자나 벽을 잡고 발 안쪽을 살짝 들어요',
    motion: 'outer-edge-stand', // 22 발 바깥쪽으로 서기
    insole: 'outer',
    area: '발 바깥쪽',
    hint: '발 바깥쪽이 눌리면 통과예요',
  },
];

// 다음 단계 버튼 (Figma "다음 단계 - … disabled/abled")
const NEXT = {
  tiptoe: { label: '다음: 뒤꿈치로 서기', state: 'heel' },
  heel: { label: '다음: 발 바깥쪽으로 서기', state: 'outer' },
  outer: { label: '다음: 평소처럼 걷기', state: 'walk' }, // S-12-4 걷기 (만들 예정)
};

const CHECK_SECONDS = 3;
const TITLE_MS = 50;
const GUIDE_MS = 350;
const FIGURE_MS = 500; // 이음이와 깔창 (이음이는 이때부터 1.2초 뒤 자세에 닿음)
const CHECK_MS = 1700; // 확인 목록 · 안내 · 다음 버튼. 이때부터 3초 확인
const POSE_AT = 1.2; // 영상에서 자세가 가장 뚜렷한 장면(초). 세 영상 모두 0.7~1.7초 동안 자세 유지

const BADGE = {
  before: { text: '확인 전', className: styles.badgeBefore },
  checking: { text: '확인 중', className: styles.badgeChecking },
  passed: { text: '통과', className: styles.badgePassed },
};

function StandView({ stand: standId }) {
  const navigate = useNavigate();
  const order = STANDS.findIndex((s) => s.id === standId);
  const stand = STANDS[order];
  const next = NEXT[standId];
  const { revealClass, count } = useReveal([
    TITLE_MS,
    GUIDE_MS,
    FIGURE_MS,
    CHECK_MS,
  ]);
  const checking = count >= 4;
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    if (!checking) return undefined;
    const timer = setTimeout(() => setPassed(true), CHECK_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [checking]);

  // 마지막 확인(바깥쪽)을 통과하면 보정값을 저장하고 새 보정으로 판정을 이어갑니다 (깔창이 연결돼 있을 때만).
  // S-12에는 '두 발로 가만히 서기' 단계가 없어서, 실제 깔창에서는 서기 값을 따로 받아야 합니다. [확인 필요]
  useEffect(() => {
    if (passed && order === STANDS.length - 1) finishCalibration('my-walk');
  }, [passed, order]);

  // 목록의 상태: 앞 동작은 통과, 지금 동작은 확인 중 → 통과, 뒤 동작은 확인 전
  const statusOf = (index) => {
    if (index < order) return 'passed';
    if (index > order) return 'before';
    return passed ? 'passed' : 'checking';
  };

  return (
    <main className={styles.screen}>
      <StepHeader
        step={3}
        name={`확인 동작 ${order + 1}/${STANDS.length}`}
        fill={order === 0}
      />

      <h2 className={`${styles.title} ${revealClass(1)}`}>{stand.title}</h2>
      <p className={`${styles.guide} ${revealClass(2)}`}>{stand.guide}</p>

      <div className={`${styles.figure} ${revealClass(3)}`}>
        <div className={styles.character}>
          {/* 자세가 되면 멈춤 → 통과하면 이어서 재생해 선 자세로 */}
          <Ieumi
            motion={stand.motion}
            size={193}
            loop={false}
            paused={count < 3}
            holdAt={passed ? undefined : POSE_AT}
          />
        </div>
        {/* 아래는 닿지 않은 깔창, 위에 눌려야 하는 곳 그림을 3초 동안 서서히 겹침 */}
        <div
          className={styles.insoles}
          role="img"
          aria-label={`깔창에서 눌려야 하는 곳: ${stand.area}`}
        >
          <InsoleMap state="none" showLabels={false} className={styles.map} />
          <InsoleMap
            state={stand.insole}
            showLabels={false}
            className={`${styles.map} ${styles.pressed} ${checking ? styles.pressing : ''}`}
          />
        </div>
      </div>

      <Card className={`${styles.card} ${revealClass(4)}`}>
        <ul className={styles.list}>
          {STANDS.map(({ id, label }, index) => {
            const badge = BADGE[statusOf(index)];
            return (
              <li
                key={id}
                className={`${styles.row} ${index === order ? styles.current : ''}`}
              >
                <span>{label}</span>
                <span className={`${styles.badge} ${badge.className}`}>
                  {badge.text}
                </span>
              </li>
            );
          })}
        </ul>
      </Card>

      <p className={`${styles.hint} ${revealClass(4)}`}>{stand.hint}</p>

      <Button
        className={`${styles.next} ${revealClass(4)}`}
        disabled={!passed}
        onClick={() => navigate(`${ROUTES.MY_WALK}?state=${next.state}`)}
      >
        {next.label}
      </Button>

      <BottomActions>
        <Button
          variant="ghost"
          size="medium"
          onClick={() => navigate(ROUTES.MY_WALK)}
        >
          그만하기
        </Button>
      </BottomActions>
    </main>
  );
}

export default StandView;
