import { createBrowserRouter, Navigate } from 'react-router';
import { ROUTES } from './routes.js';
import WalkPage from '../pages/S03-walk/index.jsx';
import SummaryPage from '../pages/S08-summary/index.jsx';
import MyWalkPage from '../pages/S12-my-walk/index.jsx';
import CalibrationPage from '../pages/S02-calibration/index.jsx';
import ChangePage from '../pages/S04-change/index.jsx';
import GamePage from '../pages/S09-game-common/index.jsx';
import DrumPage from '../pages/S09-drum/index.jsx';
import FishingPage from '../pages/S09-fishing/index.jsx';
import CyclingPage from '../pages/S09-cycling/index.jsx';
import DevicePage from '../pages/S01-device/index.jsx';
import SettingsPage from '../pages/S07-settings/index.jsx';
import FamilyPage from '../pages/S10-family/index.jsx';
import OutingPage from '../pages/S06-outing/index.jsx';

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to={ROUTES.WALK} replace /> },
  { path: ROUTES.WALK, element: <WalkPage /> },
  { path: ROUTES.SUMMARY, element: <SummaryPage /> },
  { path: ROUTES.MY_WALK, element: <MyWalkPage /> },
  { path: ROUTES.CALIBRATION, element: <CalibrationPage /> },
  { path: ROUTES.CHANGE, element: <ChangePage /> },
  { path: ROUTES.GAME, element: <GamePage /> },
  { path: ROUTES.GAME_DRUM, element: <DrumPage /> },
  { path: ROUTES.GAME_FISHING, element: <FishingPage /> },
  { path: ROUTES.GAME_CYCLING, element: <CyclingPage /> },
  { path: ROUTES.DEVICE, element: <DevicePage /> },
  { path: ROUTES.SETTINGS, element: <SettingsPage /> },
  { path: ROUTES.FAMILY, element: <FamilyPage /> },
  { path: ROUTES.OUTING, element: <OutingPage /> },
  // 없는 주소는 첫 화면으로 보냅니다.
  { path: '*', element: <Navigate to={ROUTES.WALK} replace /> },
]);
