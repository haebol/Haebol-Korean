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
}

export const MainLearningNav: React.FC<MainLearningNavProps> = ({
  activeTrack,
  onSelectTrack,
  activeMethod,
  onSelectMethod,
  currentLang,
  onLanguageChange,
}) => {
  const [isLangOpen, setIsLangOpen] = useState(false);
  const isKo = currentLang === 'ko';
  const activeUi = NAV_UI[currentLang] || NAV_UI.ko;
  const headerUi = HEADER_UI[currentLang] || HEADER_UI.ko;
  const selectedLangObj = getUiLanguageMeta(currentLang);
  const jmanLang = ['ko', 'en', 'vi', 'bn'].includes(currentLang) ? currentLang : 'en';
  const jmanHref = `https://jk.haebol.com?lang=${encodeURIComponent(jmanLang)}`;
  const jmanTitle = isKo ? 'J-man한글 (새 창)' : 'J-man Hangul (New Tab)';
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
      activeClass: 'text-[#7A2949] font-black bg-[#FFF5F8]',
      inactiveClass: 'text-slate-700 hover:text-[#7A2949] hover:bg-[#FFF5F8]/70 font-bold',
      underlineClass: 'bg-[#F2AEC4]',
    },
    {
      id: 'verb',
      ko: trackPrimary.verb,
      koDesc: koUi.tracks.verb,
      activeClass: 'text-[#463B74] font-black bg-[#F5F3FA]',
      inactiveClass: 'text-slate-700 hover:text-[#7669A8] hover:bg-[#F5F3FA]/70 font-bold',
      underlineClass: 'bg-[#B3ABD4]',
    },
    {
      id: 'particle',
      ko: trackPrimary.particle,
      koDesc: koUi.tracks.particle,
      activeClass: 'text-[#1E5449] font-black bg-[#EFF8F6]',
      inactiveClass: 'text-slate-700 hover:text-[#3E8E7E] hover:bg-[#EFF8F6]/70 font-bold',
      underlineClass: 'bg-[#8BC7BB]',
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
      nav: 'border-b border-[#FCD34D] bg-[#FEF3C7]',
      activeBtn: 'bg-white text-[#451A03] font-black shadow-2xs',
      inactiveBtn: 'bg-transparent text-[#78350F] hover:bg-white/55 font-bold',
      activeIcon: 'text-[#78350F]',
      inactiveIcon: 'text-[#92400E]',
      divider: 'border-[#D97706]/25',
      langBtn: 'bg-[#FCD34D] hover:bg-[#F5C52F] text-[#451A03] border-[#D97706]/35',
    },
    classroom: {
      nav: 'border-b border-[#F2AEC4] bg-[#FCE4EC]',
      activeBtn: 'bg-white text-[#5C1732] font-black shadow-2xs',
      inactiveBtn: 'bg-transparent text-[#7A2949] hover:bg-white/55 font-bold',
      activeIcon: 'text-[#B84A70]',
      inactiveIcon: 'text-[#7A2949]',
      divider: 'border-[#D97A9A]/30',
      langBtn: 'bg-[#F2AEC4] hover:bg-[#E794B0] text-[#5C1732] border-[#D97A9A]/45',
    },
    verb: {
      nav: 'border-b border-[#B3ABD4] bg-[#EAE5F5]',
      activeBtn: 'bg-white text-[#463B74] font-black shadow-2xs',
      inactiveBtn: 'bg-transparent text-[#463B74] hover:bg-white/55 font-bold',
      activeIcon: 'text-[#7669A8]',
      inactiveIcon: 'text-[#463B74]',
      divider: 'border-[#9B91C2]/40',
      langBtn: 'bg-[#B3ABD4] hover:bg-[#9B91C2] text-[#2E2552] border-[#9B91C2]/55',
    },
    particle: {
      nav: 'border-b border-[#8BC7BB] bg-[#DFF1ED]',
      activeBtn: 'bg-white text-[#1E5449] font-black shadow-2xs',
      inactiveBtn: 'bg-transparent text-[#1E5449] hover:bg-white/55 font-bold',
      activeIcon: 'text-[#3E8E7E]',
      inactiveIcon: 'text-[#1E5449]',
      divider: 'border-[#6FB5A7]/40',
      langBtn: 'bg-[#8BC7BB] hover:bg-[#6FB5A7] text-[#143D35] border-[#6FB5A7]/55',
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
    <div className={`lg:hidden relative ${isLangOpen ? 'z-50' : 'z-30'} w-full bg-[#F4F5F7]/95 backdrop-blur-md no-print select-none font-korean-gothic`}>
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

        {/* J-man Hangul external link at the far right */}
        <a
          href={jmanHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => playCutePop()}
          className="absolute right-1 sm:right-2.5 bottom-0.5 z-20 p-0 m-0 bg-transparent border-0 cursor-pointer focus:outline-none transition-transform hover:scale-110 active:scale-95 flex items-center justify-center"
          title={jmanTitle}
          aria-label={jmanTitle}
        >
          <img
            src="/assets/jman-icon.png"
            alt="J-man한글"
            className="w-[19px] h-[27px] sm:w-[22px] sm:h-[31px] object-contain block select-none pointer-events-none"
          />
        </a>
      </nav>
    </div>
  );
};
