// 물고기 그림 연결표. 데이터(api)의 key로 그림 파일을 찾습니다.
// color: 찾은 물고기(색 그림) / silhouette: 못 찾은 물고기(회색 그림)
// dexWidth: 오늘의 바다 도감 칸 안에서의 너비 (Figma 값, px)
// large: 획득·결과 화면의 큰 그림 (Figma S-09F-06·07·08). 없는 물고기는 색 그림을 키워 씀
import mackerel from '../../assets/fishing/fish-mackerel.svg';
import horseMackerel from '../../assets/fishing/fish-horse-mackerel.svg';
import rockfish from '../../assets/fishing/fish-rockfish.svg';
import rockfishSilhouette from '../../assets/fishing/fish-rockfish-silhouette.svg';
import seabream from '../../assets/fishing/fish-seabream.svg';
import seabreamSilhouette from '../../assets/fishing/fish-seabream-silhouette.svg';
import flatfish from '../../assets/fishing/fish-flatfish.svg';
import flatfishSilhouette from '../../assets/fishing/fish-flatfish-silhouette.svg';
import puffer from '../../assets/fishing/fish-puffer.svg';
import pufferSilhouette from '../../assets/fishing/fish-puffer-silhouette.svg';
import octopus from '../../assets/fishing/fish-octopus.svg';
import octopusSilhouette from '../../assets/fishing/fish-octopus-silhouette.svg';
import tunaDex from '../../assets/fishing/fish-tuna-dex.svg';
import tunaLarge from '../../assets/fishing/fish-tuna.svg';
import mackerelLarge from '../../assets/fishing/fish-mackerel-large.svg';
import seabreamLarge from '../../assets/fishing/fish-seabream-large.svg';
import tunaSilhouette from '../../assets/fishing/fish-tuna-silhouette.svg';
import stars1 from '../../assets/fishing/stars-1.svg';
import stars2 from '../../assets/fishing/stars-2.svg';
import stars3 from '../../assets/fishing/stars-3.svg';
import stars4 from '../../assets/fishing/stars-4.svg';

// 고등어·전갱이는 Figma에 회색 그림이 없습니다 (처음부터 아는 물고기).
export const FISH_ART = {
  mackerel: {
    color: mackerel,
    silhouette: mackerel,
    dexWidth: 46,
    large: mackerelLarge,
  },
  'horse-mackerel': {
    color: horseMackerel,
    silhouette: horseMackerel,
    dexWidth: 46,
  },
  rockfish: { color: rockfish, silhouette: rockfishSilhouette, dexWidth: 46 },
  seabream: {
    color: seabream,
    silhouette: seabreamSilhouette,
    dexWidth: 46,
    large: seabreamLarge,
  },
  flatfish: { color: flatfish, silhouette: flatfishSilhouette, dexWidth: 46 },
  puffer: { color: puffer, silhouette: pufferSilhouette, dexWidth: 56 },
  octopus: { color: octopus, silhouette: octopusSilhouette, dexWidth: 41 },
  tuna: {
    color: tunaDex,
    silhouette: tunaSilhouette,
    dexWidth: 46,
    large: tunaLarge,
  },
};

// 획득·결과 화면에 쓸 그림
export const largeFishArt = (key) =>
  FISH_ART[key]?.large ?? FISH_ART[key]?.color;

// 작은 별 (희귀도). 키는 별 개수
export const STARS_ART = { 1: stars1, 2: stars2, 3: stars3, 4: stars4 };
