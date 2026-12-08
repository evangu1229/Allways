import Button from '../../components/Button.jsx';
import skyWarm from '../../assets/fishing/sea-sky-warm.svg';
import skyDay from '../../assets/fishing/sea-sky-day.svg';
import sun from '../../assets/fishing/sea-sun.svg';
import clouds from '../../assets/fishing/sea-clouds.svg';
import island from '../../assets/fishing/sea-island.svg';
import water from '../../assets/fishing/sea-water.svg';
import waves from '../../assets/fishing/sea-waves.svg';
import lightRays from '../../assets/fishing/sea-light-rays.svg';
import seabed from '../../assets/fishing/sea-seabed.svg';
import bubbles from '../../assets/fishing/sea-bubbles.svg';
import boat from '../../assets/fishing/boat.svg';
import mackerel from '../../assets/fishing/fish-mackerel.svg';
import IeumiFade from './IeumiFade.jsx';
import styles from './SeaScene.module.css';

// 낚시 바다 배경 (S-09-F-01 ~ S-09F-05 공통)
// 화면 상태가 바뀌어도 이 컴포넌트는 그대로 남아 있어서, 파도·배·이음이가 끊기지 않고 이어집니다.
// sky: 'warm'(노을빛, 오늘의 바다) | 'day'(파란 하늘, 던지기~끌어올리기) — 바뀔 때 서서히 바뀜
// motion: 배 위 이음이 모션 — 바뀔 때 서서히 바뀜
// showBucket, bucketLabel: 오른쪽 위 양동이 (던지기~끌어올리기)
// children: 배경 위에 올릴 화면 내용
// 배와 이음이는 오른쪽에 있고, 이음이는 원래 방향(왼쪽, 바다 쪽)을 보며 낚싯대를 듭니다.
// Figma는 배가 왼쪽이고 이음이를 좌우 반전했지만, 그러면 이음이 몸의 LG 로고가 뒤집혀서
// 이음이 대신 배·낚싯대·물고기 장면을 좌우로 뒤집었습니다. (글자·버튼은 뒤집지 않음)
// onStop(): 왼쪽 위 "그만하기"를 눌렀을 때 (부모가 하던 판을 지우고 낚시 첫 화면으로 보냄)
// onCollection(): 있으면 오른쪽 위에 "도감 보기" (오늘의 바다에서만. 양동이 자리와 같음)
// 움직임: 구름이 흐르고, 파도가 일렁이고, 배와 이음이가 파도에 맞춰 흔들리고, 거품이 올라옵니다.
function SeaScene({
  sky = 'warm',
  motion,
  showBucket = false,
  bucketLabel,
  onStop,
  onCollection,
  children,
}) {
  return (
    <div className={styles.scene}>
      <div className={styles.background} aria-hidden="true">
        <img className={styles.sky} src={skyWarm} alt="" />
        <img
          className={
            sky === 'day'
              ? `${styles.sky} ${styles.skyShown}`
              : `${styles.sky} ${styles.skyHidden}`
          }
          src={skyDay}
          alt=""
        />
        <img className={styles.sun} src={sun} alt="" />
        <img className={styles.clouds} src={clouds} alt="" />
        <img className={styles.island} src={island} alt="" />
        <img className={styles.water} src={water} alt="" />
        <img className={styles.lightRays} src={lightRays} alt="" />
        <img className={styles.seabed} src={seabed} alt="" />
        <img className={styles.bubbles} src={bubbles} alt="" />
        <img
          className={`${styles.bubbles} ${styles.bubblesLate}`}
          src={bubbles}
          alt=""
        />
        {/* 파도: 같은 그림 두 장을 이어 붙여 옆으로 계속 흐르게 함 */}
        <div className={styles.waves}>
          <img src={waves} alt="" />
          <img src={waves} alt="" />
        </div>
      </div>

      {/* 배와 이음이는 함께 흔들림 (이음이가 배 앞에 그려짐)
          장면을 좌우로 뒤집어 배를 오른쪽에 두고, 이음이는 한 번 더 뒤집어 원래 방향(로고 정상)으로 */}
      <div className={styles.mirror} aria-hidden="true">
        <div className={styles.boatGroup}>
          <img className={styles.boat} src={boat} alt="" />
          {motion && (
            <IeumiFade motion={motion} size={150} className={styles.ieumi} />
          )}
        </div>
      </div>

      <div className={styles.stop}>
        <Button
          variant="ghost"
          size="medium"
          className={styles.stopButton}
          onClick={onStop}
        >
          그만하기
        </Button>
      </div>

      {onCollection && (
        <div className={styles.collection}>
          <Button
            variant="ghost"
            size="medium"
            className={styles.collectionButton}
            onClick={onCollection}
          >
            도감 보기
          </Button>
        </div>
      )}

      <div
        className={
          showBucket ? styles.bucket : `${styles.bucket} ${styles.bucketHidden}`
        }
        aria-hidden={!showBucket}
      >
        <img src={mackerel} alt="" width={36} />
        <span>{bucketLabel}</span>
      </div>

      {children}
    </div>
  );
}

export default SeaScene;
