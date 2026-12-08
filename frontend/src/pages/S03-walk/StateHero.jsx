import Ieumi from '../../components/Ieumi.jsx';
import styles from './StateHero.module.css';

// 상태 화면 윗부분: 빛 번짐 + 이음이 + 상태 제목·설명 (Figma S-03-CS01·CS02·CS03 등 "Character / daily status" + "상태 안내")
// motion: 이음이 모션 / size: 이음이 크기(px)
// aura: 이음이 뒤 빛 번짐 그림 (없으면 생략)
// title: 상태 제목 / description: 아래 설명
function StateHero({ motion, size = 132, aura, title, description }) {
  return (
    <div className={styles.hero}>
      <div className={styles.character} style={{ height: size }}>
        {aura && (
          <img className={styles.aura} src={aura} alt="" aria-hidden="true" />
        )}
        <Ieumi motion={motion} size={size} className={styles.ieumi} />
      </div>
      <div className={styles.text}>
        <h2 className={styles.title}>{title}</h2>
        {description && <p className={styles.description}>{description}</p>}
      </div>
    </div>
  );
}

export default StateHero;
