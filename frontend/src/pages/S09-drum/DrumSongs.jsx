import Button from '../../components/Button.jsx';
import Ieumi from '../../components/Ieumi.jsx';
import DrumStage from './DrumStage.jsx';
import { StopButton } from './DrumPlay.jsx';
import styles from './Drum.module.css';

export default function DrumSongs({ songs, unlocked, onChoose, onExit }) {
  return (
    <DrumStage>
      <StopButton onStop={onExit} />
      <header className={styles.songHeading}>
        <h1>드럼 합주</h1>
        <p>곡을 골라 주세요</p>
      </header>
      <div className={styles.songMascot}>
        <Ieumi motion="wink" size={294} />
      </div>
      <div className={styles.songs} role="group" aria-label="곡 선택">
        {songs.map((song, index) => {
          const locked = song.locked && !unlocked;
          return (
            <Button
              key={song.id}
              variant="ghost"
              className={styles.song}
              data-first={index === 0}
              disabled={locked}
              onClick={() => onChoose(song)}
            >
              <span>
                <strong>{song.title}</strong>
                <small>
                  {song.id === 'disco' && unlocked ? '' : song.description}
                </small>
              </span>
              <b>{song.bpm} BPM</b>
            </Button>
          );
        })}
      </div>
    </DrumStage>
  );
}
