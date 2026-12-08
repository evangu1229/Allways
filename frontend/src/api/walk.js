import { analysisProgress, todayWalk, weekWalks } from '../mocks/walk.js';
import { respond } from './respond.js';

const CLEARED_KEY = 'allways.demo.walk-records-cleared';

export function clearWalkRecords() {
  window.localStorage.setItem(CLEARED_KEY, 'true');
}

export function areWalkRecordsCleared() {
  return window.localStorage.getItem(CLEARED_KEY) === 'true';
}

/**
 * 오늘의 걸음 기록
 * @returns {Promise<import('./types.js').WalkRecord>}
 */
export function getTodayWalk() {
  return respond(areWalkRecordsCleared() ? null : todayWalk);
}

/**
 * 이번 주(월~일) 요일별 걸은 날
 * @returns {Promise<import('./types.js').WeekDay[]>}
 */
export function getWeekWalks() {
  return respond(areWalkRecordsCleared() ? [] : weekWalks);
}

/**
 * 보행 지표 분석 준비 진행도 (양발 유효 걸음 수)
 * @returns {Promise<import('./types.js').AnalysisProgress>}
 */
export function getAnalysisProgress() {
  return respond(areWalkRecordsCleared()
    ? { leftSteps: 0, rightSteps: 0, requiredSteps: analysisProgress.requiredSteps }
    : analysisProgress);
}
