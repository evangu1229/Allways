import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { getFishingGame } from '../../api/fishing.js';
import { useScreenState } from '../../hooks/useScreenState.js';
import Catch from './Catch.jsx';
import Collection from './Collection.jsx';
import Result from './Result.jsx';
import SeaGame from './SeaGame.jsx';
import {
  CATCH_STATE_BY_RARITY,
  CATCH_STATES,
  catchFish,
  createRun,
  findFish,
  nextFish,
  SEA_PHASES,
  sampleCatch,
  sampleRun,
} from './fishingRun.js';

// 주소로 바로 들어왔을 때 보여 줄 예시 판의 잡은 수 (Figma 결과 화면: 3마리)
const SAMPLE_CATCH_COUNT = 3;

// 바다 화면에서 한 단계를 마치면 갈 다음 단계 (끌어올리기 다음은 획득)
const NEXT_SEA_PHASE = {
  'today-sea': 'cast',
  cast: 'waiting',
  waiting: 'bite',
  bite: 'reel',
};

const RARITY_BY_CATCH_STATE = Object.fromEntries(
  Object.entries(CATCH_STATE_BY_RARITY).map(([rarity, state]) => [
    state,
    rarity,
  ]),
);

// S-09-F 낚시. 상태는 주소의 ?state= 값으로 바꿉니다. (README.md 표)
// 게임 데이터는 처음 한 번 불러오고, 한 판의 진행(찾은 물고기·잡은 기록)은 이 화면이 들고 있습니다.
// 주소로 중간 상태에 바로 들어오면 Figma와 같은 예시 판을 보여 줍니다.
function FishingPage() {
  const state = useScreenState();
  const [, setSearchParams] = useSearchParams();
  const [game, setGame] = useState(null);
  const [run, setRun] = useState(null);
  const [lastRecord, setLastRecord] = useState(null);

  const goTo = (next) => setSearchParams({ state: next }, { replace: true });

  useEffect(() => {
    let active = true;
    getFishingGame()
      .then((data) => {
        if (!active) return;
        setGame(data);
        setRun(createRun(data));
      })
      .catch((error) => {
        // 가짜 데이터라 실패하지 않습니다. 서버를 붙일 때 실패 안내 문구를 정합니다. [확인 필요]
        console.error('[S-09-F] 낚시 데이터를 불러오지 못했습니다.', error);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!game || !run) return null;

  const played = run.catches.length > 0;

  const handleCaught = () => {
    const result = catchFish(game, run);
    setRun(result.run);
    setLastRecord(result.record);
    const fish = findFish(game, result.record.fishId);
    goTo(CATCH_STATE_BY_RARITY[fish.rarity]);
  };

  const playAgain = () => {
    // 찾은 물고기(도감)는 그대로 두고, 오늘 잡은 기록만 새로 시작
    setRun({ foundFishIds: run.foundFishIds, catches: [] });
    setLastRecord(null);
    goTo('today-sea');
  };

  if (CATCH_STATES.includes(state)) {
    const rarity = RARITY_BY_CATCH_STATE[state];
    const lastFish = lastRecord && findFish(game, lastRecord.fishId);
    const record =
      lastFish && lastFish.rarity === rarity
        ? lastRecord
        : sampleCatch(game, rarity);
    const fish = findFish(game, record.fishId);
    return (
      <Catch
        fish={fish}
        record={record}
        totalFish={game.fish.length}
        onStop={() => goTo('result')}
        onAgain={() => goTo('cast')}
      />
    );
  }

  switch (state) {
    case 'collection':
    case 'collection-all': {
      const shown = played ? run : sampleRun(game, SAMPLE_CATCH_COUNT);
      return (
        <Collection
          fish={game.fish}
          foundFishIds={shown.foundFishIds}
          allFound={state === 'collection-all'}
          onBack={() => goTo('result')}
        />
      );
    }
    case 'result': {
      const shown = played ? run : sampleRun(game, SAMPLE_CATCH_COUNT);
      const catches = shown.catches.map((record) => ({
        fish: findFish(game, record.fishId),
        isNew: record.isNew,
      }));
      return (
        <Result
          catches={catches}
          onAgain={playAgain}
          onCollection={() => goTo('collection')}
        />
      );
    }
    default: {
      // 바다 화면 FS-01~05는 SeaGame 하나가 계속 그려서 단계가 바뀌어도 끊기지 않습니다.
      // 'default'와 모르는 값은 첫 화면(today-sea)
      const phase = SEA_PHASES.includes(state) ? state : 'today-sea';
      return (
        <SeaGame
          phase={phase}
          game={game}
          foundFishIds={run.foundFishIds}
          target={nextFish(game, run)}
          onPhaseDone={(done) => {
            if (done === 'reel') handleCaught();
            else goTo(NEXT_SEA_PHASE[done]);
          }}
        />
      );
    }
  }
}

export default FishingPage;
