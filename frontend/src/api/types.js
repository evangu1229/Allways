/**
 * 게임 선택 화면의 기록. Figma S-09G-00 기준.
 * @typedef {Object} GameChoice
 * @property {'drum'|'fishing'|'cycling'} id
 * @property {string} title
 * @property {string} description
 * @property {string} record
 * @property {number} [lastHits] 드럼 지난 성공 횟수
 * @property {number} [collectionCount] 발견한 물고기 종류 수
 * @property {number} [collectionTotal] 전체 물고기 종류 수
 * @property {number} [stampCount] 저장한 도장 수
 * @property {number} [stampTotal] 전체 도장 수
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
 * S-01 기기 화면의 Figma 시연 데이터
 * @typedef {Object} DeviceOverview
 * @property {'dashboard'|'onboarding'|'disconnected'} kind 화면 구성
 * @property {string} [title] 화면 안내 문구
 * @property {'both'|'both-off'} [indicator] 상단 인솔 아이콘 상태
 * @property {{batteryPercent:number|null,batteryTone:string,status:string,received:string}} [left] 왼발 깔창
 * @property {{batteryPercent:number|null,batteryTone:string,status:string,received:string}} [right] 오른발 깔창
 * @property {string} [sensorSummary] 센서 상태 요약
 * @property {{left:string[],right:string[]}} [sensorDetails] 발별 앞발 안쪽·앞발 바깥쪽·뒤꿈치 상태
 * @property {string} [lastReceivedAt] 마지막 수신 시각
 * @property {string} [leftConnection] 연결 전 화면의 왼발 상태
 * @property {string} [rightConnection] 연결 전 화면의 오른발 상태
 */

/**
 * 하단 탭 배지
 * @typedef {Object} NavBadges
 * @property {number} change 변화 탭 숫자 배지 (0이면 숨김)
 */

/**
 * 센서 보정 단계 요약 한 줄 (S-02 "보정 단계" 카드)
 * @typedef {Object} CalibrationOverviewRow
 * @property {string} title 단계 이름. 예: "1. 양발을 차례로 들기"
 * @property {string} detail 걸리는 시간이나 동작. 예: "각 3초"
 */

/**
 * 센서 보정 결과 (S-02-ST01 "보정값 저장" 카드)
 * @typedef {Object} CalibrationResult
 * @property {string} checkedAreas 확인한 부위. 예: "앞발·뒤꿈치·바깥쪽"
 * @property {string} statusLabel 확인 결과. 예: "확인 완료"
 */

/**
 * 센서 보정 동작 한 단계 (S-02-STEP01~06)
 * @typedef {Object} CalibrationStep
 * @property {'lift-left' | 'lift-right' | 'stand' | 'tiptoe' | 'heel' | 'outer-edge'} id 단계 이름 (화면 주소의 ?state= 값과 같음)
 * @property {string} title 단계 제목. 예: "왼발 들기"
 * @property {string} instruction 동작 안내. 예: "왼발을 살짝 들어 주세요."
 * @property {number} holdSec 자세를 유지하는 시간 (초). 예: 3
 * @property {string} nextLabel 다음 단계 버튼 글자. 예: "다음: 오른발 들기"
 */

/**
 * S-10a 가족에게 나눌 내용 (켜면 가족 화면에 보임)
 * @typedef {Object} FamilyShareSettings
 * @property {boolean} shareSteps 이번 주 걸음 수 합계
 * @property {boolean} shareWalkDays 한 주에 걸은 날 수
 * @property {boolean} shareDifferentDays 평소와 달랐던 날 수 (문장은 보내지 않음)
 */

/**
 * 가족에게 보이는 한 주 요약
 * @typedef {Object} FamilyWeek
 * @property {number} weeklySteps 이번 주 걸음 수 합계
 * @property {number} walkDays 걸은 날 수
 * @property {number} differentDays 평소와 달랐던 날 수
 * @property {string} weekLabel 한 주의 기간. 예: "11월 30일 ~ 12월 6일"
 * @property {boolean[]} walkedByDay 7일 전부터 오늘까지 날짜순으로 걸었는지 (길이 8)
 * @property {string[]} dayLabels 날짜순 요일명 (오늘이 마지막)
 * @property {string[]} dayDates 날짜순 YYYY-MM-DD (길이 8)
 */

/**
 * S-10 가족 화면 데이터
 * @typedef {Object} FamilyShare
 * @property {FamilyShareSettings} settings 나눌 내용 설정
 * @property {FamilyWeek} week 가족에게 보이는 한 주 요약
 */

export {};

/**
 * 드럼 곡. 음원/정해진 박자가 없으면 1분 랜덤 박자로 대체합니다.
 * @typedef {Object} DrumSong
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {number} bpm
 * @property {number} previousHits
 * @property {boolean} [hasRecord] 해당 곡의 저장 기록 유무
 * @property {boolean} locked
 * @property {string|null} audioUrl
 * @property {{atMs: number, side: 'left'|'right'}[]|null} chart
 */

/**
 * 드럼 프론트엔드 시뮬레이션 설정. 서버 저장 형식이 아닙니다.
 * @typedef {Object} DrumGame
 * @property {number} durationMs
 * @property {number} countdownMs
 * @property {number} approachMs
 * @property {number} hitWindowMs
 * @property {number} tempoChangeMs
 * @property {number} tempoStep
 * @property {DrumSong[]} songs
 */
