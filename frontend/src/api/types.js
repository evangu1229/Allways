/**
 * 게임 선택 화면의 기록. Figma S-09G-00 기준.
 * @typedef {Object} GameChoice
 * @property {'drum'|'fishing'|'cycling'} id
 * @property {string} title
 * @property {string} description
 * @property {string} record
 */

// 데이터 형식 (JSDoc). 화면과 api/ 함수는 여기 정의된 필드만 씁니다. (AGENTS.md F9)
// 필드는 누구나 추가할 수 있고, 기존 필드 이름 변경·삭제는 단톡에 먼저 공유합니다. (AGENTS.md F4)
// 날짜는 'YYYY-MM-DD'(그 지역의 날짜), 시각은 ISO 8601 문자열입니다.

/**
 * 한 발의 센서 3곳 눌림 강도. 1(약함) ~ 5(강함). <InsoleMap pressure>와 같은 형식입니다.
 * @typedef {Object} SensorPressure
 * @property {number} forefootInner 엄지 쪽 앞발
 * @property {number} forefootOuter 새끼발가락 쪽 앞발
 * @property {number} heel 뒤꿈치
 */

/**
 * 양발 눌림 강도
 * @typedef {Object} FootPressure
 * @property {SensorPressure} left
 * @property {SensorPressure} right
 */

/**
 * 발을 땅에 디딘 시간 (한 걸음 평균)
 * @typedef {Object} ContactTime
 * @property {number} leftSec 왼발 (초). 예: 0.61
 * @property {number} rightSec 오른발 (초). 예: 0.63
 * @property {number} averageSec 양발 평균 (초). 예: 0.62
 * @property {number} asymmetryPercent 좌우 차이 (%). 예: 3
 */

/**
 * 평소와 비교한 문장
 * @typedef {Object} WalkComparison
 * @property {string} message 비교 문장. 예: "오늘은 평소 이맘때보다 많이 걸었어요"
 * @property {string} baselineDate 비교 기준이 된 날 (YYYY-MM-DD). 화면에서 "11월 28일 평소 걸음과 비교했어요"로 보여줍니다
 */

/**
 * 오늘의 걸음 특징 (S-03 "오늘의 걸음 특징")
 * @typedef {Object} WalkObservation
 * @property {string} title 한 줄 특징. 예: "오른발을 조금 더 오래 디뎠어요."
 * @property {string} note 덧붙이는 말. 예: "평소와 다른지는 기록을 더 모아야 알 수 있어요."
 */

/**
 * 두 발의 착지 각도 (실험 지표, S-03a "두 발의 착지 각도"). 좌우 차이는 화면에서 계산합니다.
 * @typedef {Object} LandingAngle
 * @property {number} leftDeg 왼발 착지 각도 (도). 예: 12.0
 * @property {number} rightDeg 오른발 착지 각도 (도). 예: 14.4
 */

/**
 * 하루 걸음 기록. S-03, S-04, S-08, S-10이 함께 씁니다.
 * @typedef {Object} WalkRecord
 * @property {string} date 기록한 날 (YYYY-MM-DD)
 * @property {WalkComparison} comparison 평소와 비교
 * @property {number} walkMinutes 걸은 시간 (분). 예: 42
 * @property {number} steps 걸음 수. 예: 4532
 * @property {number} stepsPerMinute 분당 걸음. 예: 108
 * @property {number[]} minutesByTwoHours 2시간 단위 걷기 시간 (분) 12칸. [0]이 00–02시, [11]이 22–24시
 * @property {ContactTime} contactTime 좌우 디딘 시간·좌우 차이
 * @property {number} heelStrikePercent 뒤꿈치부터 닿은 걸음 비율 (%). 예: 74 (나머지는 그 외)
 * @property {number} stepIntervalVariationPercent 걸음 간격 변동 (%). 예: 6
 * @property {FootPressure} pressure 발 부위별 눌림 강도
 * @property {WalkObservation} observation 오늘의 걸음 특징
 * @property {LandingAngle} landingAngle 두 발의 착지 각도 (실험 지표, S-03a)
 * @property {string} lastRecordedAt 마지막으로 기록된 시각 (ISO 8601)
 */

/**
 * 보행 지표 분석 준비 진행도 (S-03-CS01 "걸음을 읽고 있어요").
 * 양발 각각 유효 걸음이 requiredSteps만큼 모이면 보행 지표를 보여줍니다.
 * @typedef {Object} AnalysisProgress
 * @property {number} leftSteps 왼발 유효 걸음. 예: 12
 * @property {number} rightSteps 오른발 유효 걸음. 예: 10
 * @property {number} requiredSteps 한 발에 필요한 유효 걸음. 예: 20
 */

/**
 * 이번 주 하루 (요일 줄 한 칸). 월요일부터 일요일까지 7개를 돌려줍니다.
 * @typedef {Object} WeekDay
 * @property {string} date YYYY-MM-DD
 * @property {boolean} walked 걸은 날인지
 * @property {boolean} isToday 오늘인지
 */

/**
 * 인솔이 켜진 발. <InsoleIndicator state>와 같은 값입니다.
 * @typedef {'both' | 'right-off' | 'left-off' | 'both-off'} InsoleConnection
 */

/**
 * 기기 상태
 * @typedef {Object} DeviceStatus
 * @property {InsoleConnection} connection 켜진 발
 * @property {{ left: boolean, right: boolean }} footContact 지금 발이 땅에 닿아 있는지 (S-03 "지금 발이 닿는 모습")
 */

/**
 * 하단 탭 배지
 * @typedef {Object} NavBadges
 * @property {number} change 변화 탭 숫자 배지 (0이면 숨김)
 */

/**
 * 깔창 연결 중 한쪽 발의 상태 (S-01c-1 연결 전)
 * @typedef {'connected' | 'searching'} InsolePairStatus
 */

/**
 * 깔창 한 짝 (S-01c-1 연결 전 "왼발 깔창 · INSOLE-L")
 * @typedef {Object} InsolePairItem
 * @property {'left' | 'right'} side 어느 발
 * @property {string} deviceName 기기 이름 (예: 'INSOLE-L')
 * @property {InsolePairStatus} status 연결 상태
 */

/**
 * 깔창 연결 화면 데이터 (S-01c-1)
 * @typedef {Object} InsolePairing
 * @property {InsolePairItem[]} insoles 왼발, 오른발 순서
 */

/**
 * 내 걸음 만들기 준비 확인 항목 (S-12-1 준비 "왼발 연결 · 연결됨")
 * @typedef {Object} MyWalkPrepareCheck
 * @property {'left' | 'right' | 'sensor'} id 항목
 * @property {string} label 항목 이름 (예: '왼발 연결')
 * @property {string} resultText 확인 결과 (예: '연결됨', '양발 모두 정상')
 */

/**
 * S-12-5 완료: 만들어진 내 걸음 요약
 * @typedef {Object} MyWalkSummary
 * @property {number} stepsPerMinute 분당 걸음. 예: 104
 * @property {string} contactBalanceText 좌우 디디는 시간 한마디 (예: '비슷해요')
 * @property {string} stepIntervalText 발걸음 간격 한마디 (예: '고르게 이어져요')
 */

export {};
