import React from 'react';
import {
  Rows3,
  BookOpen,
  Maximize2,
  Trophy,
} from 'lucide-react';
import { LearningTrack, LearningMethod } from '../types';
import { UiLanguage } from '../i18n/uiTranslations';
import { CONTROL_BAR_UI } from '../i18n/extraUiTranslations';
import { playCutePop } from '../utils/audio';

export const DESKTOP_CONTROL_TRACK_THEMES = {
  hangeul: {
    idle: 'bg-white hover:bg-[#FFFBEB] text-[#78350F] border-[#FCD34D] hover:border-[#F5C52F] cursor-pointer active:scale-[0.98]',
    active: 'bg-[#FCD34D] hover:bg-[#F5C52F] text-[#451A03] border-[#FCD34D] cursor-pointer active:scale-[0.98] shadow-xs',
    icon: 'text-[#B45309]',
    activeIcon: 'text-[#451A03]',
    toast: 'bg-[#78350F] border-[#FCD34D]/60',
  },
  classroom: {
    idle: 'bg-white hover:bg-[#FFF5F8] text-[#7A2949] border-[#F2AEC4] hover:border-[#D97A9A] cursor-pointer active:scale-[0.98]',
    active: 'bg-[#F2AEC4] hover:bg-[#E794B0] text-[#5C1732] border-[#F2AEC4] cursor-pointer active:scale-[0.98] shadow-xs',
    icon: 'text-[#B84A70]',
    activeIcon: 'text-[#5C1732]',
    toast: 'bg-[#7A2949] border-[#F2AEC4]/60',
  },
  verb: {
    idle: 'bg-white hover:bg-[#F5F3FA] text-[#463B74] border-[#B3ABD4] hover:border-[#9B91C2] cursor-pointer active:scale-[0.98]',
    active: 'bg-[#B3ABD4] hover:bg-[#9B91C2] text-[#2E2552] border-[#B3ABD4] cursor-pointer active:scale-[0.98] shadow-xs',
    icon: 'text-[#7669A8]',
    activeIcon: 'text-[#2E2552]',
    toast: 'bg-[#463B74] border-[#B3ABD4]/60',
  },
  particle: {
    idle: 'bg-white hover:bg-[#EFF8F6] text-[#1E5449] border-[#8BC7BB] hover:border-[#6FB5A7] cursor-pointer active:scale-[0.98]',
    active: 'bg-[#8BC7BB] hover:bg-[#6FB5A7] text-[#143D35] border-[#8BC7BB] cursor-pointer active:scale-[0.98] shadow-xs',
    icon: 'text-[#3E8E7E]',
    activeIcon: 'text-[#143D35]',
    toast: 'bg-[#1E5449] border-[#8BC7BB]/60',
  },
} as const;

export const DESKTOP_CONTROL_BASE_BTN =
  'h-[38px] px-3.5 rounded-md border text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all shadow-2xs';

export const DESKTOP_CONTROL_DISABLED_BTN =
  'bg-white/75 text-slate-400 border-slate-200 cursor-not-allowed opacity-70';

export function resolveBaseTrack(track: LearningTrack | string): 'hangeul' | 'classroom' | 'verb' | 'particle' {
  return track === 'hangeul' || track === 'classroom' || track === 'verb' || track === 'particle'
    ? track
    : 'classroom';
}

interface DesktopControlBarProps {
  activeTrack: LearningTrack;
  activeMethod?: LearningMethod;
  onSelectMethod?: (method: LearningMethod) => void;
  uiLang?: UiLanguage;
  /** Worksheet-only: [연속 보기] toggle */
  isContinuousView?: boolean;
  onToggleContinuous?: () => void;
  /** Worksheet-only: [표지·차례] jump */
  onJumpCoverToc?: () => void;
  disableCoverToc?: boolean;
  /** Worksheet-only: Independent [큰 챕터 선택 ▼] dropdown */
  majorChapterControl?: React.ReactNode;
  /** Worksheet-only: Fallback blog URL from teacher admin config */
  blogBundleUrl?: string;
  /** Flashcard-only: Left 2 buttons ([문법 규칙]+[어간 힌트] / [획순 보기]+[소리 듣기] / [뜻 보기]+[내 언어]) */
  leftControls?: React.ReactNode;
  /** Flashcard-only: Optional compact toggle immediately before unit dropdown (e.g. 조사 결합/문장 만들기) */
  beforeCenterControl?: React.ReactNode;
  /** Game-only: [트로피] modal trigger */
  onOpenTrophy?: () => void;
  /** Game-only: 2 common buttons beside [트로피] (e.g. 진행 현황 + 점수) */
  gameExtraLeftControls?: React.ReactNode;
  /** Center unit select dropdown (< | ① 단원 [1/30] ∨ | >) */
  centerUnitControl?: React.ReactNode;
  /** Conditional button immediately to the right of center dropdown (only [교실한국어]-[학습지] 내 언어 골라담기) */
  extraAfterCenter?: React.ReactNode;
  /** Right [집중] Full-screen focus mode toggle */
  onToggleFocusMode?: () => void;
}

export const DesktopControlBar: React.FC<DesktopControlBarProps> = ({
  activeTrack,
  activeMethod = 'flashcard',
  uiLang = 'ko',
  isContinuousView = false,
  onToggleContinuous,
  onJumpCoverToc,
  disableCoverToc = false,
  majorChapterControl,
  leftControls,
  beforeCenterControl,
  onOpenTrophy,
  gameExtraLeftControls,
  centerUnitControl,
  extraAfterCenter,
  onToggleFocusMode,
}) => {
  const baseTrack = resolveBaseTrack(activeTrack);
  const currentTheme = DESKTOP_CONTROL_TRACK_THEMES[baseTrack];
  const ctrlUi = CONTROL_BAR_UI[uiLang] || CONTROL_BAR_UI.ko;

  const pcWidthClass = 'max-w-[1144px]';
  const baseBtnClass = DESKTOP_CONTROL_BASE_BTN;
  const idleBtnClass = currentTheme.idle;
  const activeBtnClass = currentTheme.active;
  const disabledBtnClass = DESKTOP_CONTROL_DISABLED_BTN;

  const isWorksheet = activeMethod === 'worksheet';
  const isGame = activeMethod === 'game';
  const isFlashcard = activeMethod === 'flashcard';

  return (
    <div className="hidden lg:block w-full px-4 mt-1.5 mb-2 no-print select-none font-korean-gothic">
      <div className={`relative w-full ${pcWidthClass} mx-auto flex items-center gap-1`}>
        {/* =============================================================== */}
        {/* LEFT CONTROLS BY ACTIVE METHOD                                  */}
        {/* =============================================================== */}

        {/* A. 플래시카드 선택 시: 트랙별 좌측 2버튼 */}
        {isFlashcard && leftControls && (
          <div className="flex items-center gap-1 shrink-0">{leftControls}</div>
        )}

        {/* B. 게임 선택 시: [🏆 트로피] + 공통 2버튼(진행·점수) */}
        {isGame && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                playCutePop();
                onOpenTrophy?.();
              }}
              className={`${baseBtnClass} px-3 ${idleBtnClass}`}
              title={ctrlUi.trophyTitle}
              aria-label={ctrlUi.trophy}
            >
              <Trophy className={`w-4 h-4 shrink-0 ${currentTheme.icon}`} />
              <span>{ctrlUi.trophy}</span>
            </button>
            {gameExtraLeftControls}
          </div>
        )}

        {/* C. 학습지 선택 시: [연속 보기] [표지·차례] [큰 챕터 선택 ▼] */}
        {isWorksheet && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                playCutePop();
                onToggleContinuous?.();
              }}
              className={`${baseBtnClass} px-2.5 ${isContinuousView ? activeBtnClass : idleBtnClass}`}
              title={
                isContinuousView
                  ? ctrlUi.singleViewTitle
                  : ctrlUi.continuousViewTitle
              }
              aria-pressed={isContinuousView}
            >
              <Rows3
                className={`w-4 h-4 shrink-0 ${isContinuousView ? currentTheme.activeIcon : currentTheme.icon}`}
              />
              <span>{ctrlUi.continuousView}</span>
            </button>

            <button
              type="button"
              disabled={disableCoverToc}
              onClick={() => {
                if (disableCoverToc) return;
                playCutePop();
                onJumpCoverToc?.();
              }}
              className={`${baseBtnClass} px-2.5 ${disableCoverToc ? disabledBtnClass : idleBtnClass}`}
              title={ctrlUi.coverTocTitle}
            >
              <BookOpen
                className={`w-4 h-4 shrink-0 ${disableCoverToc ? 'text-slate-400' : currentTheme.icon}`}
              />
              <span>{ctrlUi.coverToc}</span>
            </button>

            {majorChapterControl && (
              <div className="shrink-0">{majorChapterControl}</div>
            )}
          </div>
        )}

        {/* =============================================================== */}
        {/* CENTER: Unit / Chapter Selector (+ Optional Adjacent Controls)  */}
        {/* =============================================================== */}
        <div className="flex-1 min-w-0 flex items-center gap-1">
          {isFlashcard && beforeCenterControl && (
            <div className="shrink-0">{beforeCenterControl}</div>
          )}
          <div className="flex-1 min-w-0">{centerUnitControl}</div>
          {isWorksheet && extraAfterCenter && (
            <div className="shrink-0">{extraAfterCenter}</div>
          )}
        </div>

        {/* =============================================================== */}
        {/* RIGHT CONTROLS: [집중 (공통)]                                   */}
        {/* =============================================================== */}
        <div className="flex items-center gap-1 shrink-0">
          {/* 공통 [집중] 버튼 */}
          <button
            type="button"
            onClick={() => {
              playCutePop();
              onToggleFocusMode?.();
            }}
            className={`${baseBtnClass} ${idleBtnClass} ${isWorksheet ? 'px-3' : 'px-4'}`}
            title={ctrlUi.focusModeTitle}
            aria-label={ctrlUi.focusMode}
          >
            <Maximize2 className={`w-3.5 h-3.5 shrink-0 ${currentTheme.icon}`} />
            <span>{ctrlUi.focusMode}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
