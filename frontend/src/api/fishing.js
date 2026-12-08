// S-09-F 낚시 데이터 함수
// 지금은 mocks/fishing.js를 돌려주고, 나중에 FastAPI 서버를 붙일 때 이 파일 안쪽만 바꿉니다. (AGENTS.md F9)
import { fishingMock } from '../mocks/fishing.js';

// 낚시 게임 한 판에 필요한 데이터
// 돌려주는 값:
// {
//   fish: [{ id, key, name, rarity, stars, maxSize }],  물고기 8종 (도감 순서)
//   foundFishIds: ['FISH-01', ...],                     시작할 때 이미 찾은 물고기
//   catchOrder: ['FISH-01', ...],                       던질 때마다 잡히는 순서
//   bucketLabel: '999+',                                양동이 숫자
//   biteDelayMs: 3000, holdMs: 2000,                    입질까지 시간, 눌러야 하는 시간
// }
export async function getFishingGame() {
  return structuredClone(fishingMock);
}
