import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ROUTES } from '../../app/routes.js';
import AppBar from '../../components/AppBar.jsx';
import BottomActions from '../../components/BottomActions.jsx';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import HeroGradient from '../../components/HeroGradient.jsx';
import Ieumi from '../../components/Ieumi.jsx';
import styles from './MyWalkPage.module.css';

const STEPS = [
  ['준비', '신발을 신고 편하게 서기'],
  ['발 들기', '한 발씩 3초 동안 들기'],
  ['두 발 서기', '3초 동안 선 뒤 확인 동작하기'],
  ['걷기', '평소처럼 약 40걸음 걷기'],
];

function MyWalkPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(-1);
  const done = step >= STEPS.length;

  return (
    <HeroGradient variant="morning-light">
      <AppBar title="내 걸음 만들기" onClose={() => navigate(ROUTES.DEVICE)} />
      <main className={styles.content}>
        <Ieumi motion="dance-rhythm" size={176} className={styles.ieumi} />
        {done ? (
          <>
            <h2 className={styles.title}>내 걸음 준비가 끝났어요</h2>
            <p className={styles.copy}>이번 데모에서는 걸음 기록을 저장하지 않아요.</p>
          </>
        ) : step < 0 ? (
          <>
            <h2 className={styles.title}>내 걸음 만들기</h2>
            <p className={styles.copy}>평소 걷는 대로 걸으면 내 걸음을 기억해 둘게요. 2분 정도 걸려요.</p>
            <Card className={styles.stepCard}>
              {STEPS.map(([title, description], index) => (
                <div className={styles.stepRow} key={title}>
                  <span className={styles.stepNumber}>{index + 1}</span>
                  <span><strong>{title}</strong><small>{description}</small></span>
                </div>
              ))}
            </Card>
          </>
        ) : (
          <>
            <p className={styles.progress}>단계 {step + 1} / {STEPS.length}</p>
            <h2 className={styles.title}>{STEPS[step][0]}</h2>
            <p className={styles.copy}>{STEPS[step][1]}</p>
          </>
        )}
      </main>
      <BottomActions>
        {done ? (
          <Button onClick={() => navigate(ROUTES.DEVICE)}>기기 화면으로</Button>
        ) : step < 0 ? (
          <>
            <Button onClick={() => setStep(0)}>시작하기</Button>
            <Button variant="ghost" onClick={() => navigate(ROUTES.DEVICE)}>그만하기</Button>
          </>
        ) : (
          <>
            <Button onClick={() => setStep((current) => current + 1)}>
              {step === STEPS.length - 1 ? '완료' : '다음'}
            </Button>
            <Button variant="ghost" onClick={() => navigate(ROUTES.DEVICE)}>그만하기</Button>
          </>
        )}
      </BottomActions>
    </HeroGradient>
  );
}

export default MyWalkPage;
