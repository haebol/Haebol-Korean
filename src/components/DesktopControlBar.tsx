import React, { useState, useRef, useEffect } from 'react';
import {
  Rows3,
  BookOpen,
  BookMarked,
  Maximize2,
} from 'lucide-react';
import { LearningTrack, LearningMethod } from '../types';
import { UiLanguage } from '../i18n/uiTranslations';
import { playCutePop } from '../utils/audio';

// ============================================================================
// [단어장] 네이버 블로그 포스팅 URL 매핑 객체 (대분류별 추후 간편 수정)
// ============================================================================
export const WORDBOOK_BLOG_URLS: Record<'hangeul' | 'classroom' | 'verb' | 'particle', string> = {
  hangeul: 'https://blog.naver.com/do_mandu/224478171746',
  classroom: '', // 추후 교실한국어 단어장 블로그 URL 입력
  verb: '',      // 추후 용언 단어장 블로그 URL 입력
  particle: '',  // 추후 조사 단어장 블로그 URL 입력
};

interface DesktopControlBarProps {
  activeTrack: LearningTrack;
  activeMethod?: LearningMethod;
  onSelectMethod?: (method: LearningMethod) => void;
  uiLang?: UiLanguage;
  /** Left [연속보기] Continuous scroll toggle (default false = 1장씩 보기) */
  isContinuousView?: boolean;
  onToggleContinuous?: () => void;
  /** Left [표지·차례] Scroll to cover & TOC */
  onJumpCoverToc?: () => void;
  disableCoverToc?: boolean;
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
  isContinuousView = false,
  onToggleContinuous,
  onJumpCoverToc,
  disableCoverToc = false,
  centerUnitControl,
  extraAfterCenter,
  onToggleFocusMode,
}) => {
  const [wordbookNotice, setWordbookNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const baseTrack: 'hangeul' | 'classroom' | 'verb' | 'particle' =
    activeTrack === 'hangeul' ||
    activeTrack === 'classroom' ||
    activeTrack === 'verb' ||
    activeTrack === 'particle'
      ? activeTrack
      : 'classroom';

  const wordbookUrl = WORDBOOK_BLOG_URLS[baseTrack]?.trim() || '';

  const handleEmptyWordbookClick = () => {
    playCutePop();
    setWordbookNotice('단어장 블로그 주소를 준비 중입니다.');
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => {
      setWordbookNotice(null);
    }, 2400);
  };

  const pcWidthClass = activeMethod === 'worksheet' ? 'max-w-[1040px]' : 'max-w-[928px]';

  const trackThemeMap = {
    hangeul: {
      idle: 'bg-white hover:bg-amber-50 text-amber-950 border-amber-300/90 hover:border-amber-400 cursor-pointer active:scale-[0.98]',
      active: 'bg-amber-500 hover:bg-amber-600 text-white border-amber-500 cursor-pointer active:scale-[0.98] shadow-xs',
      icon: 'text-amber-600',
      toast: 'bg-amber-700 border-amber-400/50',
    },
    classroom: {
      idle: 'bg-white hover:bg-rose-50 text-rose-950 border-rose-300/90 hover:border-[#D6336C] cursor-pointer active:scale-[0.98]',
      active: 'bg-[#D6336C] hover:bg-[#B8285A] text-white border-[#D6336C] cursor-pointer active:scale-[0.98] shadow-xs',
      icon: 'text-[#D6336C]',
      toast: 'bg-[#D6336C] border-rose-300/50',
    },
    verb: {
      idle: 'bg-white hover:bg-purple-50 text-purple-950 border-purple-300/90 hover:border-[#7E22CE] cursor-pointer active:scale-[0.98]',
      active: 'bg-[#7E22CE] hover:bg-[#6B21A8] text-white border-[#7E22CE] cursor-pointer active:scale-[0.98] shadow-xs',
      icon: 'text-[#7E22CE]',
      toast: 'bg-[#7E22CE] border-purple-300/50',
    },
    particle: {
      idle: 'bg-white hover:bg-[#F0F8F4] text-[#1B5E43] border-[#4BB485]/65 hover:border-[#4BB485] cursor-pointer active:scale-[0.98]',
      active: 'bg-[#4BB485] hover:bg-[#3A9D71] text-white border-[#4BB485] cursor-pointer active:scale-[0.98] shadow-xs',
      icon: 'text-[#237A57]',
      toast: 'bg-[#1B5E43] border-[#4BB485]/50',
    },
  } as const;

  const currentTheme = trackThemeMap[baseTrack];

  const baseBtnClass =
    'h-[38px] px-3.5 rounded-md border text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all shadow-2xs';
  const idleBtnClass = currentTheme.idle;
  const activeBtnClass = currentTheme.active;
  const disabledBtnClass =
    'bg-white/75 text-slate-400 border-slate-200 cursor-not-allowed opacity-70';

  return (
    <div className="hidden lg:block w-full px-4 mt-1.5 mb-2 no-print select-none font-korean-gothic">
      <div className={`relative w-full ${pcWidthClass} mx-auto flex items-center gap-1`}>
        {/* Left Crisp Rectangular Action Buttons */}
        <div className="flex items-center gap-1 shrink-0">
          {/* 1. [연속 보기] */}
          <button
            type="button"
            onClick={() => {
              playCutePop();
              onToggleContinuous?.();
            }}
            className={`${baseBtnClass} ${isContinuousView ? activeBtnClass : idleBtnClass}`}
            title={
              isContinuousView
                ? '1장씩 보기로 돌아가기'
                : '전체 학습지 연속 스크롤 보기로 전환'
            }
            aria-pressed={isContinuousView}
          >
            <Rows3
              className={`w-4 h-4 shrink-0 ${isContinuousView ? 'text-white' : currentTheme.icon}`}
            />
            <span>연속 보기</span>
          </button>

          {/* 3. [표지·차례] */}
          <button
            type="button"
            disabled={disableCoverToc}
            onClick={() => {
              if (disableCoverToc) return;
              playCutePop();
              onJumpCoverToc?.();
            }}
            className={`${baseBtnClass} ${disableCoverToc ? disabledBtnClass : idleBtnClass}`}
            title={
              disableCoverToc
                ? '기본 학습지 탭에서 표지·차례를 볼 수 있어요'
                : '제본용 표지·차례로 바로 이동'
            }
          >
            <BookOpen
              className={`w-4 h-4 shrink-0 ${disableCoverToc ? 'text-slate-400' : currentTheme.icon}`}
            />
            <span>표지·차례</span>
          </button>
        </div>

        {/* Center Unit Dropdown (+ Conditional [내 언어 골라담기] right next to it ONLY on Classroom Worksheet) */}
        <div className="flex-1 min-w-0 flex items-center gap-1">
          <div className="flex-1 min-w-0">{centerUnitControl}</div>
          {extraAfterCenter && <div className="shrink-0">{extraAfterCenter}</div>}
        </div>

        {/* Right 2 Crisp Rectangular Action Buttons ([단어장], [집중]) */}
        <div className="flex items-center gap-1 shrink-0">
          {/* 1. [단어장] */}
          {wordbookUrl ? (
            <a
              href={wordbookUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playCutePop()}
              className={`${baseBtnClass} ${idleBtnClass} px-4 no-underline`}
              title="네이버 블로그 단어장 포스팅 새 창으로 열기"
            >
              <BookMarked className={`w-4 h-4 shrink-0 ${currentTheme.icon}`} />
              <span>단어장</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={handleEmptyWordbookClick}
              className={`${baseBtnClass} ${idleBtnClass} px-4`}
              title="단어장 블로그 주소 준비 중"
            >
              <BookMarked className={`w-4 h-4 shrink-0 ${currentTheme.icon}`} />
              <span>단어장</span>
            </button>
          )}

          {/* 2. [집중] */}
          <button
            type="button"
            onClick={() => {
              playCutePop();
              onToggleFocusMode?.();
            }}
            className={`${baseBtnClass} ${idleBtnClass} px-4`}
            title="상단 메뉴를 접고 풀스크린 집중 모드로 보기"
          >
            <Maximize2 className={`w-3.5 h-3.5 shrink-0 ${currentTheme.icon}`} />
            <span>집중</span>
          </button>
        </div>

        {/* Non-blocking toast notice when wordbook URL is not configured yet */}
        {wordbookNotice && (
          <div
            role="status"
            className={`absolute right-0 -bottom-11 z-50 px-3 py-1.5 rounded-lg text-white text-xs font-bold shadow-lg border whitespace-nowrap animate-in fade-in slide-in-from-top-1 ${currentTheme.toast}`}
          >
            {wordbookNotice}
          </div>
        )}
      </div>
    </div>
  );
};
