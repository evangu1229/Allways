// 인솔 그림 상태 (Figma "Insole C-4" / "Insole Map C-4"의 State 6가지)
export const INSOLE_STATES = Object.freeze([
  'walking', // 걷는 중
  'standing', // 서 있기
  'forefoot', // 앞발
  'heel', // 뒤꿈치
  'outer', // 바깥쪽
  'none', // 닿지 않음
]);

// 한 발의 센서 3곳 (실제 인솔도 발 한쪽에 센서 3개)
export const INSOLE_SENSORS = Object.freeze([
  'forefootInner', // 엄지 쪽 앞발
  'forefootOuter', // 새끼발가락 쪽 앞발
  'heel', // 뒤꿈치
]);

// 그림 파일: assets/insole/c4-<left|right>-<state>.svg
const files = import.meta.glob('../assets/insole/c4-*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
});
export const INSOLE_IMAGE = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [
    path.split('/').pop().replace('c4-', '').replace('.svg', ''),
    url,
  ]),
);
