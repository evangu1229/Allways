import riverSky from '../../assets/cycling/river-sky.svg';
import riverFar from '../../assets/cycling/river-far.svg';
import riverNear from '../../assets/cycling/river-near.svg';
import riverGround from '../../assets/cycling/river-ground.svg';
import riverWater from '../../assets/cycling/river-water.svg';
import riverShine from '../../assets/cycling/river-shine.svg';
import riverTrees from '../../assets/cycling/river-trees.svg';
import riverReeds from '../../assets/cycling/river-reeds.svg';
import blossomSky from '../../assets/cycling/blossom-sky.svg';
import blossomFar from '../../assets/cycling/blossom-far.svg';
import blossomNear from '../../assets/cycling/blossom-near.svg';
import blossomGround from '../../assets/cycling/blossom-ground.svg';
import blossomTrees from '../../assets/cycling/blossom-trees.svg';
import petal from '../../assets/cycling/petal.svg';
import seaSky from '../../assets/cycling/sea-sky.svg';
import seaFar from '../../assets/cycling/sea-far.svg';
import seaNear from '../../assets/cycling/sea-near.svg';
import seaGround from '../../assets/cycling/sea-ground.svg';
import seaWater from '../../assets/cycling/sea-water.svg';
import seaShine from '../../assets/cycling/sea-shine.svg';
import seaVerge from '../../assets/cycling/sea-verge.svg';
import lighthouse from '../../assets/cycling/lighthouse.svg';
import sun from '../../assets/cycling/sun.svg';
import cloudLarge from '../../assets/cycling/cloud-large.svg';
import cloudSmall from '../../assets/cycling/cloud-small.svg';
import road from '../../assets/cycling/road.svg';
import verge from '../../assets/cycling/verge.svg';
import styles from './Scenery.module.css';

// 꽃잎 위치(Figma "Petals" 여섯 장 + 두 장 더)와 흩날리는 시간
const PETALS = [
  { x: 115, y: 396, duration: 7, delay: 0 },
  { x: 235, y: 376, duration: 8, delay: -2 },
  { x: 295, y: 426, duration: 6.5, delay: -4 },
  { x: 75, y: 516, duration: 7.5, delay: -1 },
  { x: 195, y: 606, duration: 6, delay: -3 },
  { x: 315, y: 656, duration: 8.5, delay: -5 },
  { x: 20, y: 420, duration: 9, delay: -6 },
  { x: 160, y: 460, duration: 7, delay: -2.5 },
];

// 옆으로 계속 흐르는 띠: 같은 그림 세 장을 이어 붙임 (가운데 장은 좌우로 뒤집어 이음매가 안 보이게)
function Strip({ className, children }) {
  return (
    <div className={`${styles.strip} ${className}`}>
      <div className={styles.tile}>{children}</div>
      <div className={`${styles.tile} ${styles.tileMirrored}`}>{children}</div>
      <div className={styles.tile}>{children}</div>
    </div>
  );
}

// 자전거 배경 (Figma S-09-C-02 강변 / C-03 꽃길 / C-06 바닷길)
// scenery: 'river' | 'blossom' | 'sea' — 바뀌면 서서히 바뀜
// moving: true면 산·나무·길이 오른쪽으로 흐름 (가까운 것일수록 빠르게). false면 그 자리에 멈춤
// 해·구름은 늘 둥둥 떠 있고, 꽃길에서는 벚꽃잎이 흩날립니다.
// 하늘은 화면 전체에 깔리고, 나머지(산·땅·길)는 화면 아래에 붙은 707px 높이 땅(land) 안에 Figma 위치 그대로 놓입니다.
// 그래서 화면이 길어지면 하늘이 위로 늘어나고, 아래쪽이 비지 않습니다.
function Scenery({ scenery, moving }) {
  const setClass = (name) =>
    scenery === name ? styles.set : `${styles.set} ${styles.setHidden}`;

  return (
    <div
      className={moving ? `${styles.scenery} ${styles.moving}` : styles.scenery}
      aria-hidden="true"
    >
      {/* 강변길 */}
      <div className={setClass('river')}>
        <img className={styles.sky} src={riverSky} alt="" />
        <div className={styles.land}>
          <Strip className={styles.far}>
            <img src={riverFar} alt="" />
          </Strip>
          <Strip className={styles.near}>
            <img src={riverNear} alt="" />
          </Strip>
          <img className={styles.ground} src={riverGround} alt="" />
          <img className={styles.river} src={riverWater} alt="" />
          <Strip className={`${styles.riverShine} ${styles.fast}`}>
            <img src={riverShine} alt="" />
          </Strip>
          <Strip className={`${styles.trees} ${styles.fast}`}>
            <img src={riverTrees} alt="" />
          </Strip>
          <Strip className={`${styles.reeds} ${styles.fast}`}>
            <img src={riverReeds} alt="" />
          </Strip>
        </div>
      </div>

      {/* 꽃길 */}
      <div className={setClass('blossom')}>
        <img className={styles.sky} src={blossomSky} alt="" />
        <div className={styles.land}>
          <Strip className={styles.far}>
            <img src={blossomFar} alt="" />
          </Strip>
          <Strip className={styles.near}>
            <img src={blossomNear} alt="" />
          </Strip>
          <img className={styles.ground} src={blossomGround} alt="" />
          <Strip className={`${styles.blossomTrees} ${styles.fast}`}>
            <img src={blossomTrees} alt="" />
          </Strip>
        </div>
      </div>

      {/* 바닷길 */}
      <div className={setClass('sea')}>
        <img className={styles.sky} src={seaSky} alt="" />
        <div className={styles.land}>
          <Strip className={styles.far}>
            <img src={seaFar} alt="" />
          </Strip>
          <Strip className={styles.near}>
            <img src={seaNear} alt="" />
          </Strip>
          <img className={styles.ground} src={seaGround} alt="" />
          <img className={styles.sea} src={seaWater} alt="" />
          <Strip className={`${styles.seaShine} ${styles.fast}`}>
            <img src={seaShine} alt="" />
          </Strip>
          <Strip className={`${styles.lighthouse} ${styles.slowFar}`}>
            <img src={lighthouse} alt="" />
          </Strip>
        </div>
      </div>

      {/* 해·구름·길·꽃잎: 모든 풍경 공통 */}
      <div className={styles.land}>
        {/* 해·구름: 늘 둥둥 */}
        <img className={styles.sun} src={sun} alt="" />
        <img className={styles.cloudLarge} src={cloudLarge} alt="" />
        <img className={styles.cloudSmall} src={cloudSmall} alt="" />

        {/* 길: 도로 + 흐르는 차선 + 길가 */}
        <img className={styles.road} src={road} alt="" />
        <div className={styles.roadDashes} />
        <img
          className={styles.verge}
          src={scenery === 'sea' ? seaVerge : verge}
          alt=""
        />

        {/* 벚꽃잎 (꽃길에서만) */}
        <div className={setClass('blossom')}>
          {PETALS.map((item) => (
            <img
              key={`${item.x}-${item.y}`}
              className={styles.petal}
              src={petal}
              alt=""
              style={{
                left: item.x,
                top: item.y,
                animationDuration: `${item.duration}s`,
                animationDelay: `${item.delay}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default Scenery;
