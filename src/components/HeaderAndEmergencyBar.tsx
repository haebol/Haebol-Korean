import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Mic,
  Printer,
  Lock,
  FileText,
  Layers,
  ExternalLink,
  Gift,
} from 'lucide-react';
import {
  SupportedLanguage,
  EmergencyCardData,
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
import { CircularFlagIcon, LanguageDropdownMenu } from './LanguageDropdownMenu';
import { HaebolFamilyMenuMobile } from './HaebolFamilyMenuMobile';
import { EMERGENCY_CARDS } from '../data/emergency';
import { ManduMascot } from './ManduMascot';
import { playCutePop, playEmergencyAlert, speakKorean } from '../utils/audio';
import { buildPrintChunks, WebPrintRequest } from '../utils/printReadiness';

export interface DesktopRow2TabItem {
  id: string;
  label: string;
  isActive: boolean;
  locked?: boolean;
  group?: 'worksheet';
  onClick: () => void;
}

export interface HeaderPrintMenuMeta {
  sectionLabel: string;
  currentLabel: string;
  unitSuffix: string;
  totalCount: number;
  supportsTripleSet?: boolean;
}

interface HeaderAndEmergencyBarProps {
  currentLang: SupportedLanguage;
  uiLang?: UiLanguage;
  activeTrack: LearningTrack;
  onSelectTrack: (track: LearningTrack) => void;
  activeMethod?: LearningMethod;
  onSelectMethod?: (method: LearningMethod) => void;
  onLanguageChange: (lang: UiLanguage) => void;
  onSelectEmergencyCard?: (card: EmergencyCardData) => void;
  onOpenVoiceModal?: () => void;
  onOpenStickmanBonus?: () => void;
  onOpenTeacherAdmin?: () => void;
  onGoHome?: () => void;
  onPrint?: () => void;
  onPrintRequest?: (req: Omit<WebPrintRequest, 'id'>) => void;
  printMenuMeta?: HeaderPrintMenuMeta;
  blogBundleUrl?: string;
  desktopRow2Tabs?: DesktopRow2TabItem[];
  isMenuCollapsed?: boolean;
  onToggleMenuCollapse?: () => void;
}

export const HeaderAndEmergencyBar: React.FC<HeaderAndEmergencyBarProps> = ({
  currentLang,
  uiLang = 'ko' as UiLanguage,
  activeTrack,
  onSelectTrack,
  activeMethod = 'flashcard',
  onLanguageChange,
  onSelectEmergencyCard,
  onOpenVoiceModal,
  onOpenStickmanBonus,
  onOpenTeacherAdmin,
  onGoHome,
  onPrint,
  onPrintRequest,
  printMenuMeta,
  blogBundleUrl = '',
  desktopRow2Tabs = [],
  onToggleMenuCollapse,
}) => {
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isPrintMenuOpen, setIsPrintMenuOpen] = useState(false);

  const singleClickTimerRef = useRef<number | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressFiredRef = useRef(false);

  useEffect(() => {
    return () => {
      if (singleClickTimerRef.current) window.clearTimeout(singleClickTimerRef.current);
      if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
    };
  }, []);

  const selectedLangObj = getUiLanguageMeta(uiLang);
  const ui = HEADER_UI[uiLang] || HEADER_UI.ko;
  const navUi = NAV_UI[uiLang] || NAV_UI.ko;
  const stickmanTitle = (MENU_EXTRAS_UI[uiLang] || MENU_EXTRAS_UI.ko).stickman.modalTitle;
  const koNavUi = NAV_UI.ko;

  const emergencyTooltipLabels: Record<string, Record<SupportedLanguage, string>> = {
    toilet: {
      en: 'Toilet (Restroom)',
      vi: 'Đi vệ sinh (Vệ sinh)',
      bn: 'বাথরুম (Toilet)',
      zh: '去洗手间 (卫生间)',
      ru: 'В туалет (Туалет)',
      ja: 'トイレに行きたい (トイレ)',
      mn: 'Бие засах газар (Угаалгын өрөө)'
    },
    water: {
      en: 'Drink Water (Water)',
      vi: 'Uống nước (Nước)',
      bn: 'পানি খাব (পানি)',
      zh: '喝水 (水)',
      ru: 'Пить воду (Вода)',
      ja: 'お水を飲みたい (水)',
      mn: 'Ус уух (Ус)'
    },
    sick: {
      en: 'Sick / Hurt',
      vi: 'Bị đau/Ốm',
      bn: 'অসুস্থ লাগছে',
      zh: '身体不舒服/生病',
      ru: 'Болит / Нездоровится',
      ja: '痛い/具合が悪い',
      mn: 'Өвдөж байна'
    },
    help: {
      en: 'Help me',
      vi: 'Giúp em với',
      bn: 'সাহায্য করুন',
      zh: '请帮帮我',
      ru: 'Помогите, пожалуйста',
      ja: '助けてください',
      mn: 'Туслаарай'
    }
  };

  const trackTabs: {
    id: LearningTrack;
    label: string;
    koLabel: string;
  }[] = [
    { id: 'hangeul', label: navUi.tracks.hangeul, koLabel: koNavUi.tracks.hangeul },
    { id: 'classroom', label: navUi.tracks.classroom, koLabel: koNavUi.tracks.classroom },
    { id: 'verb', label: navUi.tracks.verb, koLabel: koNavUi.tracks.verb },
    { id: 'particle', label: navUi.tracks.particle, koLabel: koNavUi.tracks.particle },
  ];

  const baseTrack: 'hangeul' | 'classroom' | 'verb' | 'particle' =
    activeTrack === 'hangeul' ||
    activeTrack === 'classroom' ||
    activeTrack === 'verb' ||
    activeTrack === 'particle'
      ? activeTrack
      : 'classroom';

  const headerThemeMap = {
    hangeul: {
      isLightHeader: true,
      row1Bg: 'bg-[#FCD34D]',
      row1Text: 'text-[#451A03]',
      mobileHeaderBg: 'bg-[#FCD34D] lg:bg-transparent',
      headerBottomBorder: 'border-[#E5B832]/45',
      desktopCardBorder: 'border-[#FCD34D] shadow-[0_2px_10px_rgba(180,83,9,0.10)]',
      brandText: 'text-[#451A03]',
      brandHoverText: 'group-hover:text-[#78350F]',
      row1Divider: 'bg-[#451A03]/20',
      activeTrackBtn: 'bg-white/85 text-[#451A03] font-black ring-1 ring-[#451A03]/15 shadow-2xs',
      inactiveTrackText: 'text-[#451A03]/80 hover:text-[#451A03] hover:bg-white/45 font-bold',
      emergencyDesktop: 'bg-white/70 hover:bg-white/95 border-[#451A03]/15 hover:border-[#451A03]/30',
      emergencyMobile: 'bg-white/70 hover:bg-white/95 border-[#451A03]/15 hover:border-[#451A03]/30',
      langBtn: 'bg-white/80 hover:bg-white text-[#451A03] border-[#451A03]/20',
      langPill: 'border-[#D97706]/45 bg-[#FFFBEB] text-[#451A03]',
      langChevron: 'text-[#78350F]',
      printBtn: 'bg-white hover:bg-[#FFFBEB] text-[#451A03] border-white',
      printIcon: 'text-[#B45309]',
      printChevron: 'text-[#B45309]/75',
      popoverBorder: 'border-[#FCD34D]',
      popoverDivider: 'border-[#FCD34D]/65',
      popoverTitle: 'text-[#451A03]',
      popoverBadge: 'bg-[#FFFBEB] text-[#78350F] border-[#FCD34D]',
      popoverPrimaryBtn: 'bg-[#FCD34D] hover:bg-[#F5C52F] text-[#451A03]',
      popoverPrimaryIcon: 'text-[#78350F]',
      popoverChunkBtn: 'bg-[#FFFBEB] hover:bg-[#FEF3C7] border-[#FCD34D] text-[#78350F]',
      row2Nav: 'bg-[#FFFBEB] border-[#FCD34D]',
      row2ActiveBtn: 'bg-[#FCD34D] text-[#451A03] font-black shadow-2xs cursor-pointer',
      row2IdleBtn: 'text-[#78350F] hover:text-[#451A03] hover:bg-[#FCD34D]/35 font-bold cursor-pointer',
      row2Divider: 'bg-[#FCD34D]',
      stickmanHover: 'hover:bg-[#FCD34D]/35',
      stickmanStroke: '#B45309',
    },
    classroom: {
      isLightHeader: true,
      row1Bg: 'bg-[#F2AEC4]',
      row1Text: 'text-[#5C1732]',
      mobileHeaderBg: 'bg-[#F2AEC4] lg:bg-transparent',
      headerBottomBorder: 'border-[#E292AE]/45',
      desktopCardBorder: 'border-[#F2AEC4] shadow-[0_2px_10px_rgba(184,74,112,0.10)]',
      brandText: 'text-[#5C1732]',
      brandHoverText: 'group-hover:text-[#7A2949]',
      row1Divider: 'bg-[#5C1732]/20',
      activeTrackBtn: 'bg-white/85 text-[#5C1732] font-black ring-1 ring-[#5C1732]/15 shadow-2xs',
      inactiveTrackText: 'text-[#5C1732]/80 hover:text-[#5C1732] hover:bg-white/45 font-bold',
      emergencyDesktop: 'bg-white/65 hover:bg-white/95 border-[#5C1732]/15 hover:border-[#5C1732]/30',
      emergencyMobile: 'bg-white/65 hover:bg-white/95 border-[#5C1732]/15 hover:border-[#5C1732]/30',
      langBtn: 'bg-white/75 hover:bg-white text-[#5C1732] border-[#5C1732]/20',
      langPill: 'border-[#D97A9A]/50 bg-[#FFF5F8] text-[#5C1732]',
      langChevron: 'text-[#7A2949]',
      printBtn: 'bg-white hover:bg-[#FFF5F8] text-[#5C1732] border-white',
      printIcon: 'text-[#B84A70]',
      printChevron: 'text-[#B84A70]/75',
      popoverBorder: 'border-[#F2AEC4]',
      popoverDivider: 'border-[#F2AEC4]/60',
      popoverTitle: 'text-[#5C1732]',
      popoverBadge: 'bg-[#FFF5F8] text-[#7A2949] border-[#F2AEC4]',
      popoverPrimaryBtn: 'bg-[#F2AEC4] hover:bg-[#E794B0] text-[#5C1732]',
      popoverPrimaryIcon: 'text-[#7A2949]',
      popoverChunkBtn: 'bg-[#FFF5F8] hover:bg-[#FCE4EC] border-[#F2AEC4] text-[#7A2949]',
      row2Nav: 'bg-[#FFF5F8] border-[#F2AEC4]',
      row2ActiveBtn: 'bg-[#F2AEC4] text-[#5C1732] font-black shadow-2xs cursor-pointer',
      row2IdleBtn: 'text-[#7A2949] hover:text-[#5C1732] hover:bg-[#F2AEC4]/35 font-bold cursor-pointer',
      row2Divider: 'bg-[#F2AEC4]',
      stickmanHover: 'hover:bg-[#F2AEC4]/35',
      stickmanStroke: '#B84A70',
    },
    verb: {
      isLightHeader: false,
      row1Bg: 'bg-[#7669A8]',
      row1Text: 'text-white',
      mobileHeaderBg: 'bg-[#7669A8] lg:bg-transparent',
      headerBottomBorder: 'border-white/18',
      desktopCardBorder: 'border-[#7669A8]/50 shadow-[0_2px_10px_rgba(118,105,168,0.12)]',
      brandText: 'text-white',
      brandHoverText: 'group-hover:text-[#F5F3FA]',
      row1Divider: 'bg-white/25',
      activeTrackBtn: 'bg-white/22 text-white font-black ring-1 ring-white/40 shadow-2xs',
      inactiveTrackText: 'text-white/88 hover:text-white hover:bg-white/14 font-bold',
      emergencyDesktop: 'bg-white/16 hover:bg-white/26 border-white/24 hover:border-white/45',
      emergencyMobile: 'bg-white/16 hover:bg-white/26 border-white/24 hover:border-white/45',
      langBtn: 'bg-white/16 hover:bg-white/24 text-white border-white/25',
      langPill: 'border-yellow-200/80 bg-yellow-200/15 text-yellow-50',
      langChevron: 'text-white/90',
      printBtn: 'bg-white hover:bg-[#F5F3FA] text-[#463B74] border-white',
      printIcon: 'text-[#7669A8]',
      printChevron: 'text-[#7669A8]/75',
      popoverBorder: 'border-[#7669A8]/45',
      popoverDivider: 'border-[#7669A8]/25',
      popoverTitle: 'text-[#463B74]',
      popoverBadge: 'bg-[#F5F3FA] text-[#7669A8] border-[#7669A8]/45',
      popoverPrimaryBtn: 'bg-[#7669A8] hover:bg-[#625594] text-white',
      popoverPrimaryIcon: 'text-[#F5F3FA]',
      popoverChunkBtn: 'bg-[#F5F3FA] hover:bg-[#EAE5F5] border-[#7669A8]/45 text-[#463B74]',
      row2Nav: 'bg-[#F5F3FA] border-[#7669A8]/55',
      row2ActiveBtn: 'bg-[#7669A8] text-white font-black shadow-xs cursor-pointer',
      row2IdleBtn: 'text-[#463B74] hover:text-[#7669A8] hover:bg-[#7669A8]/15 font-bold cursor-pointer',
      row2Divider: 'bg-[#7669A8]/45',
      stickmanHover: 'hover:bg-[#7669A8]/18',
      stickmanStroke: '#7669A8',
    },
    particle: {
      isLightHeader: false,
      row1Bg: 'bg-[#3E8E7E]',
      row1Text: 'text-white',
      mobileHeaderBg: 'bg-[#3E8E7E] lg:bg-transparent',
      headerBottomBorder: 'border-white/18',
      desktopCardBorder: 'border-[#3E8E7E]/50 shadow-[0_2px_10px_rgba(62,142,126,0.12)]',
      brandText: 'text-white',
      brandHoverText: 'group-hover:text-[#EFF8F6]',
      row1Divider: 'bg-white/25',
      activeTrackBtn: 'bg-white/22 text-white font-black ring-1 ring-white/40 shadow-2xs',
      inactiveTrackText: 'text-white/88 hover:text-white hover:bg-white/14 font-bold',
      emergencyDesktop: 'bg-white/16 hover:bg-white/26 border-white/24 hover:border-white/45',
      emergencyMobile: 'bg-white/16 hover:bg-white/26 border-white/24 hover:border-white/45',
      langBtn: 'bg-white/16 hover:bg-white/24 text-white border-white/25',
      langPill: 'border-yellow-200/80 bg-yellow-200/15 text-yellow-50',
      langChevron: 'text-white/90',
      printBtn: 'bg-white hover:bg-[#EFF8F6] text-[#1E5449] border-white',
      printIcon: 'text-[#3E8E7E]',
      printChevron: 'text-[#3E8E7E]/75',
      popoverBorder: 'border-[#3E8E7E]/45',
      popoverDivider: 'border-[#3E8E7E]/25',
      popoverTitle: 'text-[#1E5449]',
      popoverBadge: 'bg-[#EFF8F6] text-[#3E8E7E] border-[#3E8E7E]/45',
      popoverPrimaryBtn: 'bg-[#3E8E7E] hover:bg-[#317568] text-white',
      popoverPrimaryIcon: 'text-[#EFF8F6]',
      popoverChunkBtn: 'bg-[#EFF8F6] hover:bg-[#DFF1ED] border-[#3E8E7E]/45 text-[#1E5449]',
      row2Nav: 'bg-[#EFF8F6] border-[#3E8E7E]/55',
      row2ActiveBtn: 'bg-[#3E8E7E] text-white font-black shadow-xs cursor-pointer',
      row2IdleBtn: 'text-[#1E5449] hover:text-[#3E8E7E] hover:bg-[#3E8E7E]/15 font-bold cursor-pointer',
      row2Divider: 'bg-[#3E8E7E]/45',
      stickmanHover: 'hover:bg-[#3E8E7E]/18',
      stickmanStroke: '#3E8E7E',
    },
  } as const;

  const hTheme = headerThemeMap[baseTrack];

  // Hidden teacher-admin trigger: double-click OR long-press (650ms) on brand logo
  const handleBrandPointerDown = () => {
    if (!onOpenTeacherAdmin) return;
    longPressFiredRef.current = false;
    if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = window.setTimeout(() => {
      longPressFiredRef.current = true;
      if (singleClickTimerRef.current) {
        window.clearTimeout(singleClickTimerRef.current);
        singleClickTimerRef.current = null;
      }
      playCutePop();
      onOpenTeacherAdmin();
    }, 650);
  };

  const clearBrandLongPress = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleBrandClick = () => {
    if (longPressFiredRef.current) {
      longPressFiredRef.current = false;
      return;
    }
    if (singleClickTimerRef.current) {
      window.clearTimeout(singleClickTimerRef.current);
      singleClickTimerRef.current = null;
    }
    singleClickTimerRef.current = window.setTimeout(() => {
      singleClickTimerRef.current = null;
      playCutePop();
      onGoHome?.();
    }, 230);
  };

  const handleBrandDoubleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (singleClickTimerRef.current) {
      window.clearTimeout(singleClickTimerRef.current);
      singleClickTimerRef.current = null;
    }
    clearBrandLongPress();
    if (onOpenTeacherAdmin) {
      playCutePop();
      onOpenTeacherAdmin();
    }
  };

  const handleCardClick = (card: EmergencyCardData) => {
    playEmergencyAlert();
    speakKorean(card.mainSentenceKo, 0.85);
    onSelectEmergencyCard?.(card);
  };

  const handleMicClick = () => {
    playCutePop();
    onOpenVoiceModal?.();
  };

  const renderEmergencyButtons = (size: 'mobile' | 'desktop') =>
    EMERGENCY_CARDS.map(card => {
      const tip = emergencyTooltipLabels[card.id]?.[currentLang] || card.titleKo;
      return (
        <button
          key={card.id}
          type="button"
          onClick={() => handleCardClick(card)}
          className={`${
            size === 'desktop'
              ? `w-[34px] h-[34px] text-[15px] rounded-lg ${hTheme.emergencyDesktop}`
              : `w-7 h-7 sm:w-9 sm:h-9 text-sm sm:text-lg rounded-md ${hTheme.emergencyMobile}`
          } active:scale-95 border shadow-2xs flex items-center justify-center transition-all cursor-pointer shrink-0`}
          title={`${card.titleKo} (${tip})`}
          aria-label={card.titleKo}
        >
          <span className="leading-none">{card.icon}</span>
        </button>
      );
    });

  const renderLangDropdownPopover = () =>
    isLangOpen && (
      <LanguageDropdownMenu
        selectedLang={uiLang}
        onSelect={onLanguageChange}
        onClose={() => setIsLangOpen(false)}
        backdropZClass="z-30"
      />
    );

  const printChunks = printMenuMeta
    ? buildPrintChunks(printMenuMeta.totalCount, printMenuMeta.unitSuffix, 10)
    : [];

  const dispatchPrint = (req: Omit<WebPrintRequest, 'id'>) => {
    playCutePop();
    setIsPrintMenuOpen(false);
    if (onPrintRequest) {
      onPrintRequest(req);
    } else {
      onPrint?.();
    }
  };

  const renderPrintMenuPopover = () =>
    isPrintMenuOpen && (
      <>
        <div
          className="fixed inset-0 z-30"
          onClick={() => setIsPrintMenuOpen(false)}
        />
        <div className={`absolute right-0 mt-1.5 w-[270px] sm:w-[296px] bg-white rounded-xl shadow-2xl border-2 ${hTheme.popoverBorder} p-3 z-50 text-slate-800 space-y-2.5 animate-in fade-in slide-in-from-top-1`}>
          {/* Header */}
          <div className={`flex items-center justify-between gap-2 pb-2 border-b ${hTheme.popoverDivider}`}>
            <div className={`text-xs font-black ${hTheme.popoverTitle} truncate`}>
              {printMenuMeta ? `${printMenuMeta.sectionLabel} 인쇄` : '학습지 인쇄'}
            </div>
            <span className={`px-2 py-0.5 rounded-full ${hTheme.popoverBadge} text-[10px] font-black shrink-0 border`}>
              A4 가로
            </span>
          </div>

          {/* 1. 현재 페이지 인쇄 */}
          <button
            type="button"
            onClick={() => dispatchPrint({ type: 'current' })}
            className={`w-full px-3 py-2.5 rounded-lg ${hTheme.popoverPrimaryBtn} active:scale-[0.99] text-left flex items-center gap-2 transition-all cursor-pointer shadow-xs`}
          >
            <FileText className={`w-4 h-4 ${hTheme.popoverPrimaryIcon} shrink-0`} />
            <span className="text-xs font-black leading-none">현재 페이지 인쇄</span>
          </button>

          {/* 1-B. 교실한국어 전용: 현재 단원 3종세트 */}
          {printMenuMeta?.supportsTripleSet && (
            <button
              type="button"
              onClick={() => dispatchPrint({ type: 'triple' })}
              className="w-full px-3 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-950 text-left flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Layers className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="text-xs font-black leading-none">현재 단원 3종세트 인쇄</span>
            </button>
          )}

          {/* 2. 묶음 인쇄 */}
          {printChunks.length > 0 && (
            <div className="space-y-1.5 pt-0.5">
              <div className="flex items-center gap-1 px-0.5 text-[11px] font-black text-slate-700">
                <Layers className={`w-3.5 h-3.5 ${hTheme.printIcon} shrink-0`} />
                <span>묶음 인쇄</span>
              </div>
              <div
                className={`grid gap-1.5 ${
                  printChunks.length >= 3
                    ? 'grid-cols-3'
                    : printChunks.length === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-1'
                }`}
              >
                {printChunks.map((chunk) => (
                  <button
                    key={`${chunk.startIdx}-${chunk.endIdx}`}
                    type="button"
                    onClick={() =>
                      dispatchPrint({
                        type: 'range',
                        startIdx: chunk.startIdx,
                        endIdx: chunk.endIdx,
                      })
                    }
                    className={`px-2 py-2 rounded-lg border text-center transition-colors cursor-pointer ${hTheme.popoverChunkBtn}`}
                  >
                    <span className="text-[11.5px] font-black leading-none whitespace-nowrap">
                      {chunk.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 3. 전체 합본 PDF */}
          <div className={`pt-2 border-t ${hTheme.popoverDivider}`}>
            {blogBundleUrl ? (
              <a
                href={blogBundleUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  playCutePop();
                  setIsPrintMenuOpen(false);
                }}
                className="w-full px-3 py-2 rounded-lg bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border border-amber-200 text-amber-950 flex items-center justify-between gap-2 transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Gift className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span className="text-[11.5px] font-black leading-none truncate">
                    전체 합본 PDF (블로그)
                  </span>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              </a>
            ) : (
              <div className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80 text-slate-600 flex items-center gap-2">
                <Gift className={`w-3.5 h-3.5 ${hTheme.printIcon} shrink-0`} />
                <span className="text-[11px] font-bold text-slate-700 leading-none truncate">
                  전체 합본 PDF · 블로그 무료 배포 예정
                </span>
              </div>
            )}
          </div>
        </div>
      </>
    );

  return (
    <header className={`relative z-40 w-full ${hTheme.mobileHeaderBg} border-b ${hTheme.headerBottomBorder} lg:border-b-0 shadow-2xs lg:shadow-none no-print select-none font-korean-gothic transition-colors duration-200`}>
      {/* ===================================================================== */}
      {/* DESKTOP (lg+): Unified Twin Card (Row 1 + Row 2) with Dynamic Width   */}
      {/* Flashcard/Game: 928px | Worksheet: 1040px                             */}
      {/* ===================================================================== */}
      <div className="hidden lg:block w-full px-4 pt-2">
        <div
          className={`w-full ${
            activeMethod === 'worksheet' ? 'max-w-[1040px]' : 'max-w-[928px]'
          } mx-auto rounded-lg bg-white border ${hTheme.desktopCardBorder} transition-colors duration-200`}
        >
          {/* ROW 1: Dynamic Track Signature Color Top Bar (height h-[56px] preserved) */}
          <div className={`w-full px-4 h-[56px] flex items-center justify-between gap-2.5 ${hTheme.row1Bg} ${hTheme.row1Text} rounded-t-lg transition-colors duration-200`}>
            {/* Left: Mandu Logo + '해볼 한국어' + 4 Main Tracks (한글, 교실한국어, 용언, 조사) */}
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={handleBrandClick}
                onDoubleClick={handleBrandDoubleClick}
                onPointerDown={handleBrandPointerDown}
                onPointerUp={clearBrandLongPress}
                onPointerLeave={clearBrandLongPress}
                onPointerCancel={clearBrandLongPress}
                className="flex items-center gap-2 select-none cursor-pointer group text-left border-0 bg-transparent p-0 transition-transform active:scale-95 shrink-0"
                title={ui.brandTitle}
              >
                <ManduMascot size="xs" interactive={false} />
                <h1 className={`text-[19px] font-black ${hTheme.brandText} font-korean-gothic tracking-tight leading-none whitespace-nowrap ${hTheme.brandHoverText} transition-colors`}>
                  {ui.brandTitle}
                </h1>
              </button>

              <div className={`h-5 w-px ${hTheme.row1Divider} shrink-0 mx-0.5`} aria-hidden="true" />

              <nav aria-label="대분류 영역 선택" className="flex items-center gap-1 shrink-0">
                {trackTabs.map(tab => {
                  const isActive = activeTrack === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        playCutePop();
                        onSelectTrack(tab.id);
                      }}
                      className={`h-[34px] px-3 rounded-md flex items-center justify-center whitespace-nowrap shrink-0 cursor-pointer transition-all text-[14px] tracking-tight ${
                        isActive ? hTheme.activeTrackBtn : hTheme.inactiveTrackText
                      }`}
                      title={uiLang === 'ko' ? tab.label : `${tab.label} (${tab.koLabel})`}
                    >
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Right: 4 Emergency Icons + [KR 한국어 ∨] Language Dropdown + White [인쇄] Button */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1" aria-label="Emergency Quick Cards">
                {renderEmergencyButtons('desktop')}
              </div>

              <div className={`h-5 w-px ${hTheme.row1Divider} shrink-0`} aria-hidden="true" />

              {/* Compact Language Selector matching 해볼 수학 top-right selector */}
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setIsLangOpen(prev => !prev)}
                  className={`h-[36px] px-2.5 rounded-md active:scale-[0.98] flex items-center gap-1.5 transition-all focus:outline-none cursor-pointer border whitespace-nowrap ${hTheme.langBtn}`}
                  aria-label={ui.myLangTitle}
                  aria-expanded={isLangOpen}
                  title={`${ui.myLangTitle} · ${ui.dropdownHeader}`}
                >
                  <span className="text-[14px] leading-none shrink-0" aria-hidden="true">🌐</span>
                  <CircularFlagIcon code={uiLang} size={17} />
                  <span className={`px-1.5 py-[2px] rounded-[4px] border text-[12.5px] font-black leading-tight whitespace-nowrap ${hTheme.langPill}`}>
                    {selectedLangObj.nativeName}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 ${hTheme.langChevron} transition-transform shrink-0 ${
                      isLangOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {renderLangDropdownPopover()}
              </div>

              {/* White Rounded-Rect [인쇄 ∨] Popover Trigger */}
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    playCutePop();
                    setIsLangOpen(false);
                    setIsPrintMenuOpen((prev) => !prev);
                  }}
                  className={`h-[36px] px-3 rounded-md active:scale-95 text-[13.5px] font-black flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-xs transition-all cursor-pointer border ${hTheme.printBtn}`}
                  title="학습지 인쇄 메뉴 (1장 · 10장 묶음)"
                  aria-label="인쇄 메뉴 열기"
                  aria-expanded={isPrintMenuOpen}
                >
                  <Printer className={`w-4 h-4 ${hTheme.printIcon} shrink-0`} />
                  <span>인쇄</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 ${hTheme.printChevron} transition-transform shrink-0 ${
                      isPrintMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {renderPrintMenuPopover()}
              </div>
            </div>
          </div>

          {/* ROW 2: Single-Row Track-Tint Pill Bar — Evenly Distributed Left-to-Right (No Wrapping) */}
          <div className="w-full px-2.5 py-2 bg-white rounded-b-lg">
            <nav
              aria-label="세부 학습 메뉴"
              className={`w-full h-[40px] px-4 rounded-full border flex items-center justify-between flex-nowrap whitespace-nowrap gap-1.5 transition-colors duration-200 ${hTheme.row2Nav}`}
            >
              {(() => {
                const primaryTabs = desktopRow2Tabs.filter((item) => item.group !== 'worksheet');
                const worksheetTabs = desktopRow2Tabs.filter((item) => item.group === 'worksheet');

                const renderWorksheetButton = (item: DesktopRow2TabItem) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={item.locked}
                    onClick={() => {
                      if (item.locked) return;
                      playCutePop();
                      item.onClick();
                    }}
                    title={item.locked ? '준비 중입니다 (곧 공개 예정)' : item.label}
                    className={`h-[30px] px-3 rounded-full text-[13.5px] tracking-tight whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1 transition-all ${
                      item.locked
                        ? 'text-slate-400 font-semibold cursor-not-allowed opacity-75'
                        : item.isActive
                        ? hTheme.row2ActiveBtn
                        : hTheme.row2IdleBtn
                    }`}
                  >
                    {item.locked && <Lock className="w-3 h-3 shrink-0" />}
                    <span>{item.label}</span>
                  </button>
                );

                return (
                  <>
                    {primaryTabs.map((item, idx) => (
                      <React.Fragment key={item.id}>
                        {idx > 0 && (
                          <span
                            className={`w-px h-3.5 ${hTheme.row2Divider} shrink-0`}
                            aria-hidden="true"
                          />
                        )}
                        <button
                          type="button"
                          disabled={item.locked}
                          onClick={() => {
                            if (item.locked) return;
                            playCutePop();
                            item.onClick();
                          }}
                          title={item.locked ? '준비 중입니다 (곧 공개 예정)' : item.label}
                          className={`h-[30px] px-3.5 rounded-full text-[13.5px] tracking-tight whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1 transition-all ${
                            item.locked
                              ? 'text-slate-400 font-semibold cursor-not-allowed opacity-75'
                              : item.isActive
                              ? hTheme.row2ActiveBtn
                              : hTheme.row2IdleBtn
                          }`}
                        >
                          {item.locked && <Lock className="w-3 h-3 shrink-0" />}
                          <span>{item.label}</span>
                        </button>
                      </React.Fragment>
                    ))}

                    {worksheetTabs.length > 0 && (
                      <>
                        <span
                          className={`w-px h-3.5 ${hTheme.row2Divider} shrink-0`}
                          aria-hidden="true"
                        />
                        <span className="inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap">
                          <span
                            className="text-xs text-slate-500 font-bold tracking-tight whitespace-nowrap select-none pointer-events-none shrink-0"
                            aria-hidden="true"
                          >
                            3. 학습지 :
                          </span>
                          {renderWorksheetButton(worksheetTabs[0])}
                        </span>
                        {worksheetTabs.slice(1).map((item) => (
                          <React.Fragment key={item.id}>
                            <span
                              className={`w-px h-3.5 ${hTheme.row2Divider} shrink-0`}
                              aria-hidden="true"
                            />
                            {renderWorksheetButton(item)}
                          </React.Fragment>
                        ))}
                      </>
                    )}

                    {onOpenStickmanBonus && (
                      <>
                        <span
                          className={`w-px h-3.5 ${hTheme.row2Divider} shrink-0`}
                          aria-hidden="true"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            playCutePop();
                            onOpenStickmanBonus();
                          }}
                          className={`w-8 h-8 rounded-full ${hTheme.stickmanHover} border-0 bg-transparent cursor-pointer focus:outline-none transition-transform hover:scale-110 active:scale-95 shrink-0 flex items-center justify-center`}
                          title={stickmanTitle}
                          aria-label={stickmanTitle}
                        >
                          <svg
                            viewBox="-26 -60 52 114"
                            className="w-[17px] h-[28px] block"
                            aria-hidden="true"
                          >
                            <circle cx="0" cy="-38" r="18" fill="#FFFFFF" stroke={hTheme.stickmanStroke} strokeWidth="4" />
                            <circle cx="-6" cy="-41" r="2.6" fill={hTheme.stickmanStroke} />
                            <circle cx="6" cy="-41" r="2.6" fill={hTheme.stickmanStroke} />
                            <path
                              d="M-6 -32 Q0 -26 6 -32"
                              fill="none"
                              stroke={hTheme.stickmanStroke}
                              strokeWidth="2.6"
                              strokeLinecap="round"
                            />
                            <line x1="0" y1="-20" x2="0" y2="16" stroke={hTheme.stickmanStroke} strokeWidth="5.5" strokeLinecap="round" />
                            <line x1="0" y1="-10" x2="-16" y2="6" stroke={hTheme.stickmanStroke} strokeWidth="4.5" strokeLinecap="round" />
                            <g transform="translate(0, -10)">
                              <g className="stickman-arm-wave">
                                <line x1="0" y1="0" x2="0" y2="23" stroke={hTheme.stickmanStroke} strokeWidth="4.5" strokeLinecap="round" />
                              </g>
                            </g>
                            <line x1="0" y1="16" x2="-11" y2="48" stroke={hTheme.stickmanStroke} strokeWidth="5.5" strokeLinecap="round" />
                            <line x1="0" y1="16" x2="11" y2="48" stroke={hTheme.stickmanStroke} strokeWidth="5.5" strokeLinecap="round" />
                          </svg>
                        </button>
                      </>
                    )}
                  </>
                );
              })()}
            </nav>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MOBILE / TABLET (< lg): Compact Single-Row Header (Emergency + Mic + Print) */}
      {/* ===================================================================== */}
      <div className="flex lg:hidden w-full px-2 sm:px-6 py-1 sm:py-1.5 items-center justify-between gap-1.5 sm:gap-2.5">
        <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
          <HaebolFamilyMenuMobile
            currentSiteId="ko"
            lang={uiLang}
            tone={hTheme.isLightHeader ? 'light' : 'dark'}
            onClickSound={playCutePop}
          />
          <button
            type="button"
            onClick={handleBrandClick}
            onDoubleClick={handleBrandDoubleClick}
            onPointerDown={handleBrandPointerDown}
            onPointerUp={clearBrandLongPress}
            onPointerLeave={clearBrandLongPress}
            onPointerCancel={clearBrandLongPress}
            className="flex items-center gap-1 sm:gap-2 select-none cursor-pointer group text-left border-0 bg-transparent p-0 transition-transform active:scale-95 min-w-0"
            title={ui.brandTitle}
          >
            <ManduMascot size="xs" interactive={false} />
            <h1 className={`text-[13.5px] sm:text-lg font-black ${hTheme.brandText} font-korean-gothic tracking-tight leading-none whitespace-nowrap truncate ${hTheme.brandHoverText} transition-colors`}>
              {ui.brandTitle}
            </h1>
          </button>
        </div>

        {/* Right: 4 Emergency Icons + Mic + Print (Far Right End) */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0" aria-label="긴급 알림 · 음성 · 인쇄">
          {renderEmergencyButtons('mobile')}

          <button
            type="button"
            onClick={handleMicClick}
            className="w-7 h-7 sm:w-9 sm:h-9 rounded-md bg-gradient-to-tr from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 active:scale-95 text-white border border-white/25 shadow-2xs flex items-center justify-center transition-all cursor-pointer shrink-0"
            title={ui.aiTeacherTitle}
            aria-label={ui.aiTeacherTitle}
          >
            <Mic className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                playCutePop();
                setIsLangOpen(false);
                setIsPrintMenuOpen((prev) => !prev);
              }}
              className={`w-7 h-7 sm:w-9 sm:h-9 rounded-md active:scale-95 border shadow-2xs flex items-center justify-center transition-all cursor-pointer shrink-0 ${hTheme.printBtn}`}
              title="학습지 인쇄 메뉴 (1장 · 묶음)"
              aria-label="인쇄 메뉴 열기"
              aria-expanded={isPrintMenuOpen}
            >
              <Printer className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${hTheme.printIcon}`} />
            </button>

            {renderPrintMenuPopover()}
          </div>
        </div>
      </div>
    </header>
  );
};
