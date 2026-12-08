import Button from '../../components/Button.jsx';
import { FISH_ART, STARS_ART } from './fishArt.js';
import styles from './TodaySea.module.css';

// FS-01 오늘의 바다(도감) · Figma "S-09-F-01 낚시 · 오늘의 바다(도감)"
// 바다 배경 위에 올리는 내용(카드·버튼)만 그립니다. 배경은 SeaGame이 계속 들고 있습니다.
// 오늘 바다에 사는 물고기 8종을 보여 주고, 찾은 물고기만 이름과 색 그림을 공개합니다.
// fish: 물고기 8종 / foundFishIds: 찾은 물고기 id / onCast: "낚싯대 던지기"를 눌렀을 때
function TodaySea({ fish, foundFishIds, onCast }) {
  const found = new Set(foundFishIds);

  return (
    <>
      <main className={styles.content}>
        <section className={styles.card} aria-labelledby="today-sea-title">
          <h1 id="today-sea-title" className={styles.title}>
            오늘 바다에 사는 친구들
          </h1>
          <p className={styles.description}>무엇이 잡힐지는 아무도 몰라요</p>

          <ul className={styles.grid}>
            {fish.map((item) => {
              const art = FISH_ART[item.key];
              const isFound = found.has(item.id);
              return (
                <li
                  key={item.id}
                  className={
                    isFound ? styles.cell : `${styles.cell} ${styles.unknown}`
                  }
                >
                  <span className={styles.picture}>
                    {art && (
                      <img
                        src={isFound ? art.color : art.silhouette}
                        alt=""
                        style={{ width: art.dexWidth }}
                      />
                    )}
                  </span>
                  <span className={styles.name}>
                    {isFound ? item.name : '???'}
                  </span>
                  <img
                    className={styles.stars}
                    src={STARS_ART[item.stars]}
                    alt={`별 ${item.stars}개`}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      </main>

      <div className={styles.actions}>
        <Button onClick={onCast}>낚싯대 던지기</Button>
      </div>
    </>
  );
}

export default TodaySea;
