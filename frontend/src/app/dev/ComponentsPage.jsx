import { useState } from 'react';
import { ROUTES } from '../routes.js';
import AppBar from '../../components/AppBar.jsx';
import Badge from '../../components/Badge.jsx';
import BottomActions from '../../components/BottomActions.jsx';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import HeroGradient from '../../components/HeroGradient.jsx';
import { HERO_VARIANTS } from '../../components/heroVariants.js';
import Ieumi from '../../components/Ieumi.jsx';
import { IEUMI_MOTIONS } from '../../components/ieumiMotions.js';
import LinkCard from '../../components/LinkCard.jsx';
import styles from './ComponentsPage.module.css';

// 개발 확인용 페이지 (/dev/components). 실제 서비스 화면이 아닙니다.
// 공통 컴포넌트를 종류·상태별로 한곳에 모아, Figma와 나란히 놓고 비교할 때 씁니다.

const VARIANTS = ['primary', 'secondary', 'ghost', 'destructive'];
const SIZES = ['large', 'medium'];
const STATES = [
  { key: 'default', label: '기본', props: {} },
  { key: 'pressed', label: '눌림', props: { 'data-state': 'pressed' } },
  { key: 'disabled', label: '비활성', props: { disabled: true } },
];

function Section({ title, children }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {children}
    </section>
  );
}

function ComponentsPage() {
  const [hero, setHero] = useState('morning-light');
  const [actionLayout, setActionLayout] = useState('stack');
  const [actionCount, setActionCount] = useState(2);

  return (
    <HeroGradient variant={hero}>
      <AppBar title="공통 컴포넌트" />
      <main className={styles.page}>
        <Section title="HeroGradient">
          <p className={styles.note}>지금 이 페이지 배경: {hero}</p>
          <div className={styles.chips}>
            {HERO_VARIANTS.map((v) => (
              <Button
                key={v}
                size="medium"
                variant={v === hero ? 'primary' : 'secondary'}
                onClick={() => setHero(v)}
              >
                {v}
              </Button>
            ))}
          </div>
        </Section>

        <Section title="Button">
          <p className={styles.note}>S-03 실제 버튼</p>
          <Button variant="primary">내 걸음 기록 보기</Button>
          <Button variant="secondary">맨 위로 돌아가기</Button>
          {VARIANTS.map((variant) => (
            <div key={variant} className={styles.group}>
              <p className={styles.note}>{variant}</p>
              {SIZES.map((size) =>
                STATES.map((state) => (
                  <Button
                    key={`${size}-${state.key}`}
                    variant={variant}
                    size={size}
                    {...state.props}
                  >
                    {size} · {state.label}
                  </Button>
                )),
              )}
            </div>
          ))}
        </Section>

        <Section title="Card">
          <Card>
            <h3 className={styles.cardTitle}>두 발을 디딘 시간</h3>
            <p className={styles.cardBody}>흰 바탕, 모서리 24, 안쪽 여백 16</p>
          </Card>
        </Section>

        <Section title="LinkCard">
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
        </Section>

        <Section title="Badge">
          <div className={styles.row}>
            <Badge type="count" count={2} />
            <Badge type="dot" aria-label="새 항목" />
            <Badge type="experimental" />
          </div>
        </Section>

        <Section title="Ieumi">
          <p className={styles.note}>기본 크기 140 · 반복 재생</p>
          <Ieumi motion="walking" />
          <p className={styles.note}>한 번만 재생 (loop=false)</p>
          <Ieumi motion="greet" loop={false} />
          <p className={styles.note}>모션 {IEUMI_MOTIONS.length}개 (크기 96)</p>
          <div className={styles.grid}>
            {IEUMI_MOTIONS.map((motion) => (
              <figure key={motion} className={styles.motion}>
                <Ieumi motion={motion} size={96} />
                <figcaption className={styles.caption}>{motion}</figcaption>
              </figure>
            ))}
          </div>
        </Section>

        <Section title="BottomActions">
          <p className={styles.note}>화면 아래에 고정된 버튼을 바꿔 봅니다.</p>
          <div className={styles.chips}>
            <Button
              size="medium"
              variant={actionLayout === 'stack' ? 'primary' : 'secondary'}
              onClick={() => setActionLayout('stack')}
            >
              세로 (stack)
            </Button>
            <Button
              size="medium"
              variant={actionLayout === 'row' ? 'primary' : 'secondary'}
              onClick={() => setActionLayout('row')}
            >
              가로 (row)
            </Button>
            <Button
              size="medium"
              variant="ghost"
              onClick={() => setActionCount(actionCount === 2 ? 1 : 2)}
            >
              버튼 {actionCount === 2 ? '1개로' : '2개로'}
            </Button>
          </div>
        </Section>
      </main>

      <BottomActions layout={actionLayout}>
        <Button variant="primary">주요 동작</Button>
        {actionCount === 2 && <Button variant="secondary">보조 동작</Button>}
      </BottomActions>
    </HeroGradient>
  );
}

export default ComponentsPage;
