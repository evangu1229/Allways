import { useEffect, useRef, useState } from 'react';
import { ROUTES } from '../../app/routes.js';
import {
  getDeviceStatus,
  getTodayWalk,
  getWeekWalks,
} from '../../api/index.js';
import AppBar from '../../components/AppBar.jsx';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import HeroGradient from '../../components/HeroGradient.jsx';
import Ieumi from '../../components/Ieumi.jsx';
import InsoleIndicator from '../../components/InsoleIndicator.jsx';
import InsoleMap from '../../components/InsoleMap.jsx';
import LinkCard from '../../components/LinkCard.jsx';
import activityAura from '../../assets/walk/activity-aura.svg';
import WeekRow from './WeekRow.jsx';
import IeumiBubble from './IeumiBubble.jsx';
import WalkTimeline from './WalkTimeline.jsx';
import GaitRecordCard from './GaitRecordCard.jsx';
import FootContactCard from './FootContactCard.jsx';
import ExperimentalToggle from './ExperimentalToggle.jsx';
import {
  formatDateWithWeekday,
  formatMonthDay,
  formatNumber,
  formatTimeAgo,
} from './format.js';
import styles from './WalkPage.module.css';

// 움직임을 줄이도록 설정한 사람에게는 부드럽게 스크롤하지 않고 바로 이동합니다.
function scrollBehavior() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth';
}

// 화면 데이터를 api/에서 한 번에 받아 옵니다.
function useWalkData() {
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([getTodayWalk(), getWeekWalks(), getDeviceStatus()])
      .then(([today, week, device]) => {
        if (active) setData({ today, week, device });
      })
      .catch((error) => {
        // 실패했을 때 보여줄 화면은 아직 정하지 않았습니다. 지금은 상단 바만 보입니다.
        if (import.meta.env.DEV)
          console.warn('[S-03] 걸음 기록을 받지 못했어요', error);
      });
    return () => {
      active = false;
    };
  }, []);

  return data;
}

// S-03 오늘의 걸음 (Figma 하이파이 UI "S-03 · 오늘의 걸음")
// 지금은 default 상태만 있습니다. ?state= 값은 다음 작업부터 처리합니다.
function WalkPage() {
  const data = useWalkData();
  const recordRef = useRef(null);

  const scrollToRecord = () => {
    recordRef.current?.scrollIntoView({
      behavior: scrollBehavior(),
      block: 'start',
    });
  };
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };

  const today = data?.today;

  return (
    <HeroGradient variant="morning-light">
      <AppBar
        title="오늘의 걸음"
        right={
          data && (
            <InsoleIndicator
              state={data.device.connection}
              time={formatTimeAgo(today.lastRecordedAt)}
            />
          )
        }
      />

      {data && (
        <main className={styles.content}>
          <WeekRow days={data.week} />

          <p className={styles.date}>{formatDateWithWeekday(today.date)}</p>

          <IeumiBubble
            message={today.comparison.message}
            caption={`${formatMonthDay(today.comparison.baselineDate)} 평소 걸음과 비교했어요`}
          />

          {/* 01 오늘 활동 */}
          <section className={styles.section} aria-label="오늘 활동">
            <div className={styles.hero}>
              <img
                className={styles.aura}
                src={activityAura}
                alt=""
                aria-hidden="true"
              />
              <Ieumi motion="walking" className={styles.ieumi} />
            </div>
            <p className={styles.walkedToday}>오늘도 걸었어요</p>
            <div className={styles.activity}>
              <p className={styles.activitySummary}>
                {today.walkMinutes}분 동안 {formatNumber(today.steps)}걸음
                걸었어요.
              </p>
              <p className={styles.cadence}>분당 {today.stepsPerMinute}걸음</p>
              <WalkTimeline minutesByTwoHours={today.minutesByTwoHours} />
            </div>
          </section>

          {/* 02 오늘의 걸음 특징 */}
          <section className={styles.section}>
            <h2 className={styles.sectionLabel}>오늘의 걸음 특징</h2>
            <p className={styles.observation}>{today.observation.title}</p>
            <p className={styles.lead}>{today.observation.note}</p>
          </section>

          <Button onClick={scrollToRecord}>내 걸음 기록 보기</Button>
          <p className={styles.hint}>아래에서 자세한 기록을 볼 수 있어요.</p>

          {/* 03 자세한 걸음 기록 ("내 걸음 기록 보기"를 누르면 여기로 스크롤) */}
          <section ref={recordRef} className={styles.section}>
            <h2 className={styles.sectionTitle}>자세한 걸음 기록</h2>
            <p className={styles.lead}>
              발을 얼마나 오래 디디는지, 어떻게 디디는지 살펴봐요.
            </p>
            <GaitRecordCard
              contactTime={today.contactTime}
              heelStrikePercent={today.heelStrikePercent}
              stepIntervalVariationPercent={today.stepIntervalVariationPercent}
            />
          </section>

          {/* 다음 작업에서 연결합니다. 지금은 눌러도 아무 일 없음. */}
          <Button variant="secondary">보행 지표 상세 화면</Button>

          {/* 측정 기록 */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>측정 기록</h2>
            <p className={styles.measureLead}>
              깔창이 측정한 발의 눌림과 착지 기록이에요.
            </p>
            <Card className={styles.pressureCard}>
              <h3 className={styles.cardTitle}>발에 실린 힘</h3>
              <p className={styles.cardNote}>각 발의 3곳을 5단계로 표시해요.</p>
              <InsoleMap pressure={today.pressure} />
            </Card>
            <FootContactCard footContact={data.device.footContact} />
            {/* 다음 작업에서 S-03a(실험 지표 펼침)로 연결합니다. 지금은 눌러도 아무 일 없음. */}
            <ExperimentalToggle />
            <LinkCard
              to={ROUTES.SUMMARY}
              title="오늘 요약"
              description="오늘의 걸음과 평소 대비 변화"
            />
            <LinkCard
              to={ROUTES.CALIBRATION}
              title="센서 보정"
              description="측정값이 다르게 느껴질 때"
            />
          </section>

          <Button variant="secondary" onClick={scrollToTop}>
            맨 위로 돌아가기
          </Button>
        </main>
      )}
    </HeroGradient>
  );
}

export default WalkPage;
