import React, { useState } from 'react';
import { Layers, FileText, Gamepad2 } from 'lucide-react';
import {
  LearningTrack,
  LearningMethod,
} from '../types';
import {
  UiLanguage,
  getUiLanguageMeta,
  HEADER_UI,
  NAV_UI,
  MENU_EXTRAS_UI,
} from '../i18n/uiTranslations';
import { playCutePop } from '../utils/audio';
import { CircularFlagIcon, LanguageDropdownMenu } from './LanguageDropdownMenu';

interface MainLearningNavProps {
  activeTrack: LearningTrack;
  onSelectTrack: (track: LearningTrack) => void;
  activeMethod: LearningMethod;
  onSelectMethod: (method: LearningMethod) => void;
  currentLang: UiLanguage;
  onLanguageChange?: (lang: UiLanguage) => void;
  onOpenStickmanBonus?: () => void;
}

export const MainLearningNav: React.FC<MainLearningNavProps> = ({
  activeTrack,
  onSelectTrack,
  activeMethod,
  onSelectMethod,
  currentLang,
  onLanguageChange,
  onOpenStickmanBonus,
}) => {
  const [isLangOpen, setIsLangOpen] = useState(false);
  const isKo = currentLang === 'ko';
  const activeUi = NAV_UI[currentLang] || NAV_UI.ko;
  const headerUi = HEADER_UI[currentLang] || HEADER_UI.ko;
  const selectedLangObj = getUiLanguageMeta(currentLang);
  const stickmanTitle = (MENU_EXTRAS_UI[currentLang] || MENU_EXTRAS_UI.ko).stickman.modalTitle;
  const koUi = NAV_UI.ko;
  const enUi = NAV_UI.en;

  const trackPrimary = activeUi.tracks;
  const methodPrimary = activeUi.methods;
  const methodSub = isKo ? enUi.methods : koUi.methods;

  const mainTrackItems: {
    id: LearningTrack;
    ko: string;
    koDesc: string;
    activeClass: string;
    inactiveClass: string;
    underlineClass: string;
  }[] = [
    {
      id: 'hangeul',
      ko: trackPrimary.hangeul,
      koDesc: koUi.tracks.hangeul,
      activeClass: 'text-[#78350F] font-black bg-amber-50/55',
      inactiveClass: 'text-slate-700 hover:text-[#78350F] hover:bg-amber-50/25 font-bold',
      underlineClass: 'bg-[#FCD34D]',
    },
    {
      id: 'classroom',
      ko: trackPrimary.classroom,
      koDesc: koUi.tracks.classroom,
      activeClass: 'text-[#8F1D45] font-black bg-rose-50/55',
      inactiveClass: 'text-slate-700 hover:text-[#8F1D45] hover:bg-rose-50/25 font-bold',
      underlineClass: 'bg-[#E25B88]',
    },
    {
      id: 'verb',
      ko: trackPrimary.verb,
      koDesc: koUi.tracks.verb,
      activeClass: 'text-[#4C1D95] font-black bg-purple-50/55',
      inactiveClass: 'text-slate-700 hover:text-[#4C1D95] hover:bg-purple-50/25 font-bold',
      underlineClass: 'bg-[#9366E8]',
    },
    {
      id: 'particle',
      ko: trackPrimary.particle,
      koDesc: koUi.tracks.particle,
      activeClass: 'text-[#1B5E43] font-black bg-[#F0F8F4]',
      inactiveClass: 'text-slate-700 hover:text-[#237A57] hover:bg-[#F0F8F4]/70 font-bold',
      underlineClass: 'bg-[#4BB485]',
    },
  ];

  const baseTrack: 'hangeul' | 'classroom' | 'verb' | 'particle' =
    activeTrack === 'hangeul' ||
    activeTrack === 'classroom' ||
    activeTrack === 'verb' ||
    activeTrack === 'particle'
      ? activeTrack
      : 'classroom';

  const row2ThemeMap = {
    hangeul: {
      nav: 'border-b border-[#E5B832]/55 bg-[#FCD34D]',
      activeBtn: 'bg-white text-[#78350F] font-black shadow-2xs',
      inactiveBtn: 'bg-transparent text-[#78350F] hover:bg-white/35 font-bold',
      activeIcon: 'text-[#78350F]',
      inactiveIcon: 'text-[#92400E]',
      divider: 'border-[#B45309]/25',
      langBtn: 'bg-[#B45309] hover:bg-[#92400E] text-white border-white/40',
    },
    classroom: {
      nav: 'border-b border-[#C94471]/45 bg-[#E25B88]',
      activeBtn: 'bg-white text-[#8F1D45] font-black shadow-2xs',
      inactiveBtn: 'bg-transparent text-white/95 hover:bg-white/15 hover:text-white font-bold',
      activeIcon: 'text-[#8F1D45]',
      inactiveIcon: 'text-white/95',
      divider: 'border-white/30',
      langBtn: 'bg-[#C2255C] hover:bg-[#8F1D45] text-white border-white/35',
    },
    verb: {
      nav: 'border-b border-[#7B4CD4]/45 bg-[#9366E8]',
      activeBtn: 'bg-white text-[#4C1D95] font-black shadow-2xs',
      inactiveBtn: 'bg-transparent text-white/95 hover:bg-white/15 hover:text-white font-bold',
      activeIcon: 'text-[#4C1D95]',
      inactiveIcon: 'text-white/95',
      divider: 'border-white/30',
      langBtn: 'bg-[#6D28D9] hover:bg-[#4C1D95] text-white border-white/35',
    },
    particle: {
      nav: 'border-b border-[#3A9D71]/45 bg-[#4BB485]',
      activeBtn: 'bg-white text-[#1B5E43] font-black shadow-2xs',
      inactiveBtn: 'bg-transparent text-white/95 hover:bg-white/15 hover:text-white font-bold',
      activeIcon: 'text-[#1B5E43]',
      inactiveIcon: 'text-white/95',
      divider: 'border-white/30',
      langBtn: 'bg-[#237A57] hover:bg-[#1B5E43] text-white border-white/35',
    },
  } as const;

  const row2Theme = row2ThemeMap[baseTrack];

  const methodItems: {
    id: LearningMethod;
    ko: string;
    sub: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'flashcard', ko: methodPrimary.flashcard, sub: methodSub.flashcard, Icon: Layers },
    { id: 'worksheet', ko: methodPrimary.study, sub: methodSub.study, Icon: FileText },
    { id: 'game', ko: methodPrimary.games, sub: methodSub.games, Icon: Gamepad2 },
  ];

  return (
    <div className={`lg:hidden sticky top-0 ${isLangOpen ? 'z-50' : 'z-30'} w-full bg-[#F4F5F7]/95 backdrop-blur-md no-print select-none font-korean-gothic`}>
      {/* Mobile Row 2 (Top-Level Mode Switcher): [플래시카드 | 학습지 | 게임] + [🌐 Flag] */}
      <nav aria-label="학습 방법 선택" className={`${row2Theme.nav} transition-colors duration-200`}>
        <div className="flex items-center w-full h-[32px] sm:h-[36px] gap-1 sm:gap-2 px-1.5 sm:px-3 py-1">
          <div className="flex-1 grid grid-cols-3 h-full gap-1 sm:gap-1.5 min-w-0">
            {methodItems.map(({ id, ko, sub, Icon }) => {
              const isActive = activeMethod === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    playCutePop();
                    onSelectMethod(id);
                  }}
                  className={`h-full px-1 sm:px-2.5 rounded-sm transition-colors cursor-pointer text-center flex items-center justify-center gap-1 leading-none min-w-0 overflow-hidden ${
                    isActive ? row2Theme.activeBtn : row2Theme.inactiveBtn
                  }`}
                  title={`${ko} (${sub})`}
                >
                  <Icon className={`w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 ${isActive ? row2Theme.activeIcon : row2Theme.inactiveIcon}`} />
                  <span className="text-[11px] xs:text-[11.5px] sm:text-[13.5px] leading-none truncate">
                    {ko}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Ultra-Compact Language Selector (Globe + Flag only) right of Game tab */}
          {onLanguageChange && (
            <div className={`relative h-full shrink-0 pl-1 border-l ${row2Theme.divider}`}>
              <button
                type="button"
                onClick={() => {
                  playCutePop();
                  setIsLangOpen((prev) => !prev);
                }}
                className={`h-full px-1.5 sm:px-2 rounded-sm active:scale-[0.98] border flex items-center justify-center gap-1 transition-all focus:outline-none cursor-pointer whitespace-nowrap ${row2Theme.langBtn}`}
                aria-label={`${headerUi.myLangTitle} (${selectedLangObj.nativeName})`}
                aria-expanded={isLangOpen}
                title={`${headerUi.myLangTitle} · ${selectedLangObj.nativeName}`}
              >
                <span className="text-[12px] sm:text-[13px] leading-none shrink-0" role="img" aria-label="Globe">🌐</span>
                <CircularFlagIcon code={currentLang} size={15} />
              </button>

              {isLangOpen && (
                <LanguageDropdownMenu
                  selectedLang={currentLang}
                  onSelect={onLanguageChange}
                  onClose={() => setIsLangOpen(false)}
                  backdropZClass="z-40"
                />
              )}
            </div>
          )}
        </div>
      </nav>

      {/* Mobile Row 2: 4 Main Tracks (+ compact 시험/놀이 appendix ONLY in 학습지 mode) */}
      <nav aria-label="학습 영역 선택" className="border-b border-slate-200 bg-white relative">
        <div className="flex items-stretch w-full h-[34px] sm:h-[38px] px-1 sm:px-3 pr-6 sm:pr-8 gap-1">
          <div className="flex-1 grid grid-cols-4 min-w-0">
            {mainTrackItems.map(item => {
              const isActive = activeTrack === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playCutePop();
                    onSelectTrack(item.id);
                  }}
                  className={`relative py-0.5 px-0.5 sm:px-1.5 rounded-none transition-colors cursor-pointer text-center flex items-center justify-center leading-none min-w-0 overflow-hidden ${
                    isActive ? item.activeClass : item.inactiveClass
                  }`}
                  title={`${item.ko} · ${item.koDesc}`}
                >
                  <span className="text-[11px] xs:text-[12px] sm:text-[14px] leading-none truncate w-full tracking-tight">
                    {item.ko}
                  </span>
                  {isActive && (
                    <span
                      className={`absolute bottom-0 left-1 right-1 sm:left-3 sm:right-3 h-[2.5px] ${item.underlineClass}`}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stationary Waving Stickman at the far right */}
        {onOpenStickmanBonus && (
          <button
            type="button"
            onClick={() => {
              playCutePop();
              onOpenStickmanBonus();
            }}
            className="absolute right-0.5 sm:right-2.5 bottom-0 z-20 p-0 m-0 bg-transparent border-0 cursor-pointer focus:outline-none transition-transform hover:scale-110 active:scale-95"
            title={stickmanTitle}
            aria-label={stickmanTitle}
          >
            <svg
              viewBox="-26 -60 52 114"
              className="w-[16px] h-[27px] sm:w-[19px] sm:h-[31px] block"
              aria-hidden="true"
            >
              <circle cx="0" cy="-38" r="18" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
              <circle cx="-6" cy="-41" r="2.5" fill="#0F172A" />
              <circle cx="6" cy="-41" r="2.5" fill="#0F172A" />
              <path
                d="M-6 -32 Q0 -26 6 -32"
                fill="none"
                stroke="#0F172A"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <line x1="0" y1="-20" x2="0" y2="16" stroke="#0F172A" strokeWidth="5.5" strokeLinecap="round" />
              <line x1="0" y1="-10" x2="-16" y2="6" stroke="#0F172A" strokeWidth="4.5" strokeLinecap="round" />
              <g transform="translate(0, -10)">
                <g className="stickman-arm-wave">
                  <line x1="0" y1="0" x2="0" y2="23" stroke="#0F172A" strokeWidth="4.5" strokeLinecap="round" />
                </g>
              </g>
              <line x1="0" y1="16" x2="-11" y2="48" stroke="#0F172A" strokeWidth="5.5" strokeLinecap="round" />
              <line x1="0" y1="16" x2="11" y2="48" stroke="#0F172A" strokeWidth="5.5" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </nav>
    </div>
  );
};
