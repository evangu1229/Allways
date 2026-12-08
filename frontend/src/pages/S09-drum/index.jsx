import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { getDrumGame } from '../../api/drum.js';
import { ROUTES } from '../../app/routes.js';
import {
  clearGameResumePath,
  setGameResumePath,
} from '../../hooks/gameResume.js';
import DrumSongs from './DrumSongs.jsx';
import DrumPlay, { DrumCountdown } from './DrumPlay.jsx';
import DrumResult from './DrumResult.jsx';
import { createRun, canUnlockDisco, stopRun } from './drumRun.js';
import {
  isDiscoUnlocked,
  loadDrumRun,
  saveDrumRun,
  unlockDisco,
} from './drumProgress.js';
import { useDrumRun } from './useDrumRun.js';
import { enableDrumAudio } from './drumAudio.js';

export default function DrumPage() {
  const [game, setGame] = useState(null);
  useEffect(() => {
    let active = true;
    getDrumGame().then((data) => {
      if (active) setGame(data);
    });
    return () => {
      active = false;
    };
  }, []);
  return game ? <DrumSession game={game} /> : null;
}

function initialRun(game, params) {
  const state = params.get('state');
  const song =
    game.songs.find((item) => item.id === params.get('song')) ?? game.songs[0];
  if (!state || state === 'default') return loadDrumRun(game);
  if (state === 'song-select') return null;
  const run = createRun(game, song);
  if (state === 'countdown') return run;
  if (state === 'result')
    return { ...run, phase: 'result', hits: 21, bestCombo: 12, fastestBpm: 75 };
  if (
    [
      'playing',
      'upcoming',
      'hihat-success',
      'kick-combo',
      'miss',
      'tempo-up',
    ].includes(state)
  ) {
    const elapsedMs = state === 'tempo-up' ? 21000 : 14000;
    return {
      ...run,
      phase: 'playing',
      elapsedMs,
      hits: state === 'hihat-success' ? 10 : state === 'kick-combo' ? 14 : 9,
      combo: state === 'miss' ? 0 : state === 'kick-combo' ? 10 : 5,
      bestCombo: 10,
      tempoLevel: 1,
      notes: [
        { id: 0, atMs: elapsedMs + 400, side: 'left', result: null },
        { id: 1, atMs: elapsedMs + 1200, side: 'right', result: null },
        ...run.notes
          .filter((note) => note.atMs > elapsedMs + 2000)
          .map((note, id) => ({ ...note, id: id + 2 })),
      ],
      feedback: ['hihat-success', 'kick-combo', 'miss'].includes(state)
        ? { type: state, side: state === 'kick-combo' ? 'right' : 'left' }
        : null,
      feedbackUntilMs: elapsedMs + 1500,
      bannerUntilMs: state === 'tempo-up' ? elapsedMs + 1600 : 0,
    };
  }
  return null;
}

function DrumSession({ game }) {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [unlocked, setUnlocked] = useState(isDiscoUnlocked);
  const [initial] = useState(() => initialRun(game, params));
  const song =
    game.songs.find(
      (item) => item.id === (initial?.songId ?? params.get('song')),
    ) ?? game.songs[0];
  // 실행 중인 곡을 별도 상태로 유지하여 한 번 더/곡 변경에도 판정 BPM이 정확하게 바뀝니다.
  const [activeSong, setActiveSong] = useState(song);
  const [run, setRun, press] = useDrumRun(game, activeSong, initial);
  const phase = run?.phase ?? 'song-select';
  const songId = run?.songId;
  const newlyUnlocked = !unlocked && Boolean(run && canUnlockDisco(run));
  useEffect(() => {
    if (['countdown', 'playing'].includes(phase)) {
      setGameResumePath(ROUTES.GAME_DRUM);
    } else clearGameResumePath();
    setParams(
      { state: phase, ...(songId ? { song: songId } : {}) },
      { replace: true },
    );
  }, [phase, songId, setParams]);
  useEffect(() => {
    if (newlyUnlocked) unlockDisco();
  }, [newlyUnlocked]);
  const start = (chosen) => {
    if (chosen.locked && !unlocked) return;
    enableDrumAudio();
    setActiveSong(chosen);
    setUnlocked(unlocked || newlyUnlocked);
    const next = createRun(game, chosen);
    saveDrumRun(next);
    setGameResumePath(ROUTES.GAME_DRUM);
    setRun(next);
  };
  const exit = () => {
    saveDrumRun(null);
    clearGameResumePath();
    setRun(null);
    navigate(ROUTES.GAME);
  };
  if (!run)
    return (
      <DrumSongs
        songs={game.songs}
        unlocked={unlocked}
        onChoose={start}
        onExit={exit}
      />
    );
  const stop = () => {
    saveDrumRun(null);
    setRun((current) => stopRun(current));
  };
  if (phase === 'countdown')
    return <DrumCountdown run={run} game={game} onStop={stop} />;
  if (phase === 'playing')
    return (
      <DrumPlay
        run={run}
        game={game}
        song={activeSong}
        onStop={stop}
        onPress={press}
      />
    );
  return (
    <DrumResult
      run={run}
      song={activeSong}
      newlyUnlocked={newlyUnlocked}
      onAgain={() => start(activeSong)}
      onExit={exit}
    />
  );
}
