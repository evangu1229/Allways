import Button from '../../components/Button.jsx';
import Ieumi from '../../components/Ieumi.jsx';
import catchSea from '../../assets/fishing/catch-sea.svg';
import catchGlow from '../../assets/fishing/catch-glow.svg';
import catchGlowLegend from '../../assets/fishing/catch-glow-legend.svg';
import catchRays from '../../assets/fishing/catch-rays.svg';
import confetti from '../../assets/fishing/confetti.svg';
import rating1 from '../../assets/fishing/rating-1.svg';
import rating2 from '../../assets/fishing/rating-2.svg';
import rating3 from '../../assets/fishing/rating-3.svg';
import rating4 from '../../assets/fishing/rating-4.svg';
import tunaLarge from '../../assets/fishing/fish-tuna.svg';
import { FISH_ART } from './fishArt.js';
import { RARITY_LABEL } from './fishingRun.js';
import styles from './Catch.module.css';

const RATING_ART = { 1: rating1, 2: rating2, 3: rating3, 4: rating4 };

// 등급별 이음이 모션 (Figma: 일반 06 끄덕이기 · 드묾 07 윙크 · 전설 05 놀라기)
// 희귀는 Figma에 없어 드묾과 같은 윙크로 정함 (준비 노트 DEC-05)
const MOTION_BY_RARITY = {
  common: 'nod',
  uncommon: 'wink',
  rare: 'wink',
  legendary: 'surprised',
};

// FS-06 ~ FS-08 (+ FS-07b 희귀) 획득
// Figma "S-09F-06 획득(일반)", "S-09F-07 획득(드묾·새 친구)", "S-09F-08 획득(전설)"
// fish: 잡은 물고기 / record: { isNew, dexCount } / totalFish: 도감 전체 수
// onStop: "그만 낚기" / onAgain: "한 번 더 던지기"
function Catch({ fish, record, totalFish, onStop, onAgain }) {
  const legendary = fish.rarity === 'legendary';
  const fishImage = legendary ? tunaLarge : FISH_ART[fish.key]?.color;
  const dexText = record.isNew
    ? `도감에 등록했어요 · ${record.dexCount} / ${totalFish}`
    : `도감 ${record.dexCount} / ${totalFish}`;

  return (
    <div className={`${styles.screen} ${styles[fish.rarity]}`}>
      <div className={styles.background} aria-hidden="true">
        <img className={styles.sea} src={catchSea} alt="" />
        <img className={styles.rays} src={catchRays} alt="" />
        <img
          className={styles.glow}
          src={legendary ? catchGlowLegend : catchGlow}
          alt=""
        />
        {legendary && <img className={styles.confetti} src={confetti} alt="" />}
      </div>

      <p className={styles.label}>
        {record.isNew ? '새로운 친구!' : '또 만났어요'}
      </p>
      <img className={styles.fish} src={fishImage} alt={fish.name} />

      <section className={styles.card}>
        <div className={styles.rarity}>
          <span className={styles.badge}>{RARITY_LABEL[fish.rarity]}</span>
          <img
            className={styles.rating}
            src={RATING_ART[fish.stars]}
            alt={`별 ${fish.stars}개`}
          />
        </div>
        <div className={styles.nameRow}>
          <h1 className={styles.name}>{fish.name}</h1>
          <span className={styles.size}>{fish.maxSize}</span>
        </div>
        <p className={styles.dex}>{dexText}</p>
        <Ieumi
          motion={MOTION_BY_RARITY[fish.rarity]}
          size={88}
          className={styles.ieumi}
        />
      </section>

      <div className={styles.actions}>
        <Button variant="secondary" className={styles.stop} onClick={onStop}>
          그만 낚기
        </Button>
        <Button className={styles.again} onClick={onAgain}>
          한 번 더 던지기
        </Button>
      </div>
    </div>
  );
}

export default Catch;
