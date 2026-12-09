/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import {
  SupportedLanguage,
  EmergencyCardData,
  LearningTrack,
  LearningMethod,
} from './types';
import { UiLanguage, HEADER_UI, NAV_UI, SUBTAB_UI } from './i18n/uiTranslations';
import {
  FAMILY_AND_FOOTER_UI,
  PRINT_MENU_UI,
  CONTROL_BAR_UI,
} from './i18n/extraUiTranslations';
import {
  detectInitialUiLanguage,
  saveUiLanguagePreference,
} from './utils/detectBrowserLanguage';
import {
  HeaderAndEmergencyBar,
  DesktopRow2TabItem,
  HeaderPrintMenuMeta,
} from './components/HeaderAndEmergencyBar';
import { EmergencyModal } from './components/EmergencyModal';
import type { StudyMode } from './data/studySheetOptions';
import { StudyTabSection } from './components/StudyTabSection';
import { DEFAULT_HANGEUL_GROUP_ID } from './data/hangeulGroupMeta';
import { VerbUnitType, VERB_UNIT_META } from './data/verbUnitMeta';
import { PARTICLE_UNIT_META, ParticleUnitId } from './data/particleUnitMeta';
import type { ParticleGameUnitId } from './components/GamesSection';
import { RealtimeVoiceModal } from './components/RealtimeVoiceModal';
import { MainLearningNav } from './components/MainLearningNav';
import { HaebolFamilyFooter } from './components/HaebolFamilyFooter';
import { ClassroomUnitAudioModal } from './components/ClassroomUnitAudioModal';
import { VOCABULARY_DATA, CHAPTER_LIST } from './data/vocabulary';
import { playCutePop } from './utils/audio';
import { useAdminCurriculumConfig } from './utils/adminCurriculumConfig';
import {
  ADMIN_TOKEN_STORAGE_KEY,
  clearStoredAdminToken,
  isAdminTabOpen,
  loadStoredAdminSession,
  loadStoredAdminToken,
  saveStoredAdminToken,
  setAdminTabOpen,
  verifyAdminAuthStatus,
} from './utils/adminAuthStorage';
import type { WebPrintRequest } from './utils/printReadiness';

const StudySection = lazy(() =>
  import('./components/StudySection').then((m) => ({ default: m.StudySection }))
);
const GamesSection = lazy(() =>
  import('./components/GamesSection').then((m) => ({ default: m.GamesSection }))
);
const TeacherAdminStudioModal = lazy(() =>
  import('./components/TeacherAdminStudioModal').then((m) => ({
    default: m.TeacherAdminStudioModal,
  }))
);

const LazySectionFallback: React.FC<{ label?: string }> = ({ label = 'Loading...' }) => (
  <div className="w-full py-16 flex flex-col items-center justify-center gap-2.5 text-slate-500">
    <div className="w-7 h-7 rounded-full border-2 border-slate-300 border-t-[#8BC7BB] animate-spin" />
    <span className="text-xs font-bold font-korean-gothic">{label}</span>
  </div>
);

const getDefaultStudyModeForTrack = (
  track: 'hangeul' | 'classroom' | 'verb' | 'particle'
): StudyMode => {
  if (track === 'hangeul') return 'jamo';
  if (track === 'classroom') return 'cards';
  if (track === 'particle') return 'particle';
  return 'words';
};

export default function App() {
  const [adminConfig] = useAdminCurriculumConfig();
  const [initialDetectedLang] = useState<UiLanguage>(() => detectInitialUiLanguage());
  const [uiLang, setUiLang] = useState<UiLanguage>(initialDetectedLang);
  const [translationLang, setTranslationLang] = useState<SupportedLanguage>(
    initialDetectedLang !== 'ko' ? initialDetectedLang : 'en'
  );
  const currentLang = translationLang;

  useEffect(() => {
    document.documentElement.lang = uiLang;
  }, [uiLang]);

  const handleUiLanguageChange = (nextLang: UiLanguage) => {
    setUiLang(nextLang);
    saveUiLanguagePreference(nextLang);
    if (nextLang !== 'ko') {
      setTranslationLang(nextLang);
    }
  };
  const [initialQrAudioCh] = useState<number | null>(() => {
    if (typeof window === 'undefined') return null;
    const param = new URLSearchParams(window.location.search).get('a')?.trim().toLowerCase();
    const match = param?.match(/^c(\d{1,2})$/);
    if (match) {
      const chNum = Number(match[1]);
      if (chNum >= 1 && chNum <= 30) return chNum;
    }
    return null;
  });
  const [qrAudioChapter, setQrAudioChapter] = useState<number | null>(initialQrAudioCh);

  // 홈페이지 최초 진입 시: [용언 > 플래시카드 > 용언활용 10단원] (단, ?a=c1~c30 QR 스캔 시 해당 교실한국어 단원 그림카드 + 음성 모달)
  const [activeTrack, setActiveTrack] = useState<LearningTrack>(
    initialQrAudioCh ? 'classroom' : 'verb'
  );
  const [activeMethod, setActiveMethod] = useState<LearningMethod>(
    initialQrAudioCh ? 'worksheet' : 'flashcard'
  );
  const [activeStudyMode, setActiveStudyMode] = useState<StudyMode>(
    initialQrAudioCh ? 'cards' : 'words'
  );
  const [activeParticleSubMode, setActiveParticleSubMode] = useState<'combination' | 'sentence'>('combination');

  // PC Twin Header & Control Bar states (PC lg+ only; mobile untouched)
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [worksheetViewMode, setWorksheetViewMode] = useState<'single' | 'continuous'>('single');
  const [coverTocTrigger, setCoverTocTrigger] = useState(0);

  const [selectedHangeulGroupId, setSelectedHangeulGroupId] = useState<string>(
    DEFAULT_HANGEUL_GROUP_ID
  );
  const [selectedVerbUnit, setSelectedVerbUnit] = useState<VerbUnitType>('unit10');
  const [selectedParticleUnit, setSelectedParticleUnit] = useState<ParticleUnitId>('unit1');
  const [selectedParticleGameUnit, setSelectedParticleGameUnit] = useState<ParticleGameUnitId>('unit1');
  const [selectedChapter, setSelectedChapter] = useState<number>(initialQrAudioCh ?? 1);
  const [activeEmergencyCard, setActiveEmergencyCard] = useState<EmergencyCardData | null>(null);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isTeacherAdminOpen, setIsTeacherAdminOpen] = useState<boolean>(() =>
    Boolean(isAdminTabOpen() && loadStoredAdminToken())
  );
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const handleAdminTokenChange = (nextToken: string | null) => {
    if (nextToken) {
      saveStoredAdminToken(nextToken);
      setAdminToken(nextToken);
    } else {
      clearStoredAdminToken();
      setAdminTabOpen(false);
      setAdminToken(null);
    }
  };

  const handleOpenTeacherAdmin = () => {
    setIsTeacherAdminOpen(true);
    if (adminToken || loadStoredAdminToken()) {
      setAdminTabOpen(true);
    }
  };

  const handleCloseTeacherAdmin = () => {
    setAdminTabOpen(false);
    setIsTeacherAdminOpen(false);
  };

  // Verify any saved 12-hour admin token with the server on mount & sync across tabs
  useEffect(() => {
    let cancelled = false;

    const syncFromStorage = async () => {
      const session = loadStoredAdminSession();
      if (!session) {
        if (!cancelled) {
          setAdminToken(null);
          setAdminTabOpen(false);
        }
        return;
      }

      try {
        const status = await verifyAdminAuthStatus(session.token);
        if (cancelled) return;
        if (status.authenticated) {
          setAdminToken(session.token);
        } else {
          clearStoredAdminToken();
          setAdminTabOpen(false);
          setAdminToken(null);
        }
      } catch {
        // Keep stored token intact on transient network failure; modal will re-check on open
      }
    };

    void syncFromStorage();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key !== ADMIN_TOKEN_STORAGE_KEY) return;
      if (!e.newValue) {
        setAdminToken(null);
        setAdminTabOpen(false);
      } else {
        void syncFromStorage();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      cancelled = true;
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Keep current-tab reload marker synced with open & authenticated state
  useEffect(() => {
    if (isTeacherAdminOpen && adminToken) {
      setAdminTabOpen(true);
    }
  }, [isTeacherAdminOpen, adminToken]);

  // Automatically clear admin session once 12-hour TTL elapses
  useEffect(() => {
    if (!adminToken) return;
    const session = loadStoredAdminSession();
    if (!session) {
      setAdminToken(null);
      setAdminTabOpen(false);
      return;
    }
    const remainingMs = Math.max(0, session.expiresAt - Date.now());
    const timer = window.setTimeout(() => {
      clearStoredAdminToken();
      setAdminTabOpen(false);
      setAdminToken(null);
    }, remainingMs);
    return () => window.clearTimeout(timer);
  }, [adminToken]);

  const [headerPrintTrigger, setHeaderPrintTrigger] = useState(0);
  const [webPrintRequest, setWebPrintRequest] = useState<WebPrintRequest | null>(null);
  const [worksheetFocusTrigger, setWorksheetFocusTrigger] = useState(0);
  const [lastMainTrack, setLastMainTrack] = useState<'hangeul' | 'classroom' | 'verb' | 'particle'>('verb');

  // Escape key exits PC focus mode
  useEffect(() => {
    if (!isFocusMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFocusMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFocusMode]);

  const handleSelectTrack = (track: LearningTrack) => {
    if (track === 'exam' || track === 'play') {
      return;
    }
    setLastMainTrack(track);
    setActiveTrack(track);
    setActiveStudyMode(getDefaultStudyModeForTrack(track));
    if (track === 'particle') {
      setActiveParticleSubMode('combination');
    }
  };

  const handleSelectMethod = (method: LearningMethod) => {
    if (method === 'worksheet') {
      setWorksheetFocusTrigger((prev) => prev + 1);
    } else if (activeTrack === 'exam' || activeTrack === 'play') {
      setActiveTrack(lastMainTrack);
    }
    setActiveMethod(method);
  };

  const selectDesktopWorksheetSubMode = (
    mode: StudyMode,
    particleSub?: 'combination' | 'sentence'
  ) => {
    if (activeTrack === 'exam' || activeTrack === 'play') {
      setActiveTrack(lastMainTrack);
    }
    setActiveMethod('worksheet');
    setActiveStudyMode(mode);
    if (particleSub) {
      setActiveParticleSubMode(particleSub);
    }
    setWorksheetFocusTrigger((prev) => prev + 1);
  };

  const handleToggleContinuousView = () => {
    if (activeMethod !== 'worksheet') {
      if (activeTrack === 'exam' || activeTrack === 'play') {
        setActiveTrack(lastMainTrack);
      }
      setActiveMethod('worksheet');
      setWorksheetViewMode('continuous');
      return;
    }
    setWorksheetViewMode((prev) => {
      const next = prev === 'single' ? 'continuous' : 'single';
      if (next === 'single') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return next;
    });
  };

  const handleJumpCoverToc = () => {
    if (activeMethod !== 'worksheet') {
      if (activeTrack === 'exam' || activeTrack === 'play') {
        setActiveTrack(lastMainTrack);
      }
      setActiveMethod('worksheet');
      window.setTimeout(() => {
        setCoverTocTrigger((prev) => prev + 1);
      }, 160);
      return;
    }
    setCoverTocTrigger((prev) => prev + 1);
  };

  const baseMainTrack: 'hangeul' | 'classroom' | 'verb' | 'particle' =
    activeTrack === 'exam' || activeTrack === 'play' ? lastMainTrack : activeTrack;

  const navUi = NAV_UI[uiLang] || NAV_UI.ko;
  const headerUi = HEADER_UI[uiLang] || HEADER_UI.ko;
  const subTabUi = SUBTAB_UI[uiLang] || SUBTAB_UI.ko;
  const familyUi = FAMILY_AND_FOOTER_UI[uiLang] || FAMILY_AND_FOOTER_UI.ko;
  const printUi = PRINT_MENU_UI[uiLang] || PRINT_MENU_UI.ko;
  const ctrlUi = CONTROL_BAR_UI[uiLang] || CONTROL_BAR_UI.ko;

  const desktopRow2Tabs = useMemo<DesktopRow2TabItem[]>(() => {
    return [
      {
        id: `${baseMainTrack}-flashcard`,
        label: navUi.methods.flashcard,
        isActive: activeMethod === 'flashcard',
        onClick: () => handleSelectMethod('flashcard'),
      },
      {
        id: `${baseMainTrack}-game`,
        label: navUi.methods.games,
        isActive: activeMethod === 'game',
        onClick: () => handleSelectMethod('game'),
      },
      {
        id: `${baseMainTrack}-worksheet`,
        label: navUi.methods.study,
        isActive: activeMethod === 'worksheet',
        onClick: () => handleSelectMethod('worksheet'),
      },
    ];
  }, [baseMainTrack, activeMethod, navUi.methods.flashcard, navUi.methods.games, navUi.methods.study]);

  const [savedWords, setSavedWords] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('haebol_saved_words');
      return stored ? JSON.parse(stored) : ['화장실', '물', '도와주세요', '선생님'];
    } catch {
      return ['화장실', '물', '도와주세요', '선생님'];
    }
  });

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('haebol_saved_words', JSON.stringify(savedWords));
    } catch {
      // Ignore localStorage quota errors
    }
  }, [savedWords]);

  const dispatchWebPrintRequest = (req: Omit<WebPrintRequest, 'id'>) => {
    const nextReq: WebPrintRequest = {
      ...req,
      id: Date.now() + Math.floor(Math.random() * 1000),
    };
    if (activeMethod === 'worksheet') {
      setWebPrintRequest(nextReq);
    } else {
      handleSelectMethod('worksheet');
      window.setTimeout(() => {
        setWebPrintRequest(nextReq);
      }, 280);
    }
  };

  const handleHeaderPrint = () => {
    dispatchWebPrintRequest({ type: 'current' });
  };

  const printMenuMeta = useMemo<HeaderPrintMenuMeta>(() => {
    if (baseMainTrack === 'hangeul') {
      if (activeStudyMode === 'basic') {
        return {
          sectionLabel: `${printUi.sectionHangeul} · ${subTabUi.studyTabs.basic}`,
          currentLabel: printUi.currentPageFmt(1),
          unitSuffix: printUi.unitPage,
          totalCount: 21,
        };
      }
      if (activeStudyMode === 'batchim') {
        return {
          sectionLabel: `${printUi.sectionHangeul} · ${subTabUi.studyTabs.batchim}`,
          currentLabel: printUi.currentPageFmt(1),
          unitSuffix: printUi.unitPage,
          totalCount: 15,
        };
      }
      if (activeStudyMode === 'hangeulExam') {
        return {
          sectionLabel: `${printUi.sectionHangeul} · ${ctrlUi.examTab}`,
          currentLabel: printUi.currentLectureFmt(1),
          unitSuffix: printUi.unitLecture,
          totalCount: 20,
        };
      }
      if (activeStudyMode === 'jollaPlay') {
        return {
          sectionLabel: `${printUi.sectionHangeul} · ${ctrlUi.playTab}`,
          currentLabel: printUi.currentItemFmt(1),
          unitSuffix: printUi.unitItem,
          totalCount: 10,
        };
      }
      return {
        sectionLabel: `${printUi.sectionHangeul} · ${subTabUi.studyTabs.jamo}`,
        currentLabel: printUi.currentPageFmt(1),
        unitSuffix: printUi.unitPage,
        totalCount: 15,
      };
    }

    if (baseMainTrack === 'classroom') {
      if (activeStudyMode === 'classroomExam') {
        return {
          sectionLabel: `${printUi.sectionClassroom} · ${ctrlUi.examTab}`,
          currentLabel: printUi.currentLectureFmt(1),
          unitSuffix: printUi.unitLecture,
          totalCount: 6,
        };
      }
      if (activeStudyMode === 'classroomPlay') {
        return {
          sectionLabel: `${printUi.sectionClassroom} · ${ctrlUi.playTab}`,
          currentLabel: printUi.currentItemFmt(1),
          unitSuffix: printUi.unitItem,
          totalCount: 5,
        };
      }
      const modeName =
        activeStudyMode === 'writing'
          ? subTabUi.studyTabs.writing
          : activeStudyMode === 'quiz'
          ? subTabUi.studyTabs.quiz
          : subTabUi.studyTabs.flashcards;
      return {
        sectionLabel: `${printUi.sectionClassroom} · ${modeName}`,
        currentLabel: `${printUi.currentUnitFmt(selectedChapter)} ${modeName}`,
        unitSuffix: printUi.unitUnit,
        totalCount: 30,
        supportsTripleSet: true,
      };
    }

    if (baseMainTrack === 'particle') {
      if (activeStudyMode === 'particleExam') {
        return {
          sectionLabel: `${printUi.sectionParticle} · ${ctrlUi.examTab}`,
          currentLabel: printUi.currentLectureFmt(1),
          unitSuffix: printUi.unitLecture,
          totalCount: 6,
        };
      }
      if (activeStudyMode === 'particlePlay') {
        return {
          sectionLabel: `${printUi.sectionParticle} · ${ctrlUi.playTab}`,
          currentLabel: printUi.currentItemFmt(1),
          unitSuffix: printUi.unitItem,
          totalCount: 5,
        };
      }
      if (activeParticleSubMode === 'sentence') {
        return {
          sectionLabel: `${printUi.sectionParticle} · ${ctrlUi.particleSentence}`,
          currentLabel: printUi.currentUnitFmt(1),
          unitSuffix: printUi.unitUnit,
          totalCount: 8,
        };
      }
      return {
        sectionLabel: `${printUi.sectionParticle} · ${ctrlUi.particleCombo}`,
        currentLabel: printUi.currentUnitFmt(1),
        unitSuffix: printUi.unitUnit,
        totalCount: PARTICLE_UNIT_META.length,
      };
    }

    // verb
    if (activeStudyMode === 'verbExam') {
      return {
        sectionLabel: `${printUi.sectionVerb} · ${ctrlUi.examTab}`,
        currentLabel: printUi.currentLectureFmt(1),
        unitSuffix: printUi.unitLecture,
        totalCount: 6,
      };
    }
    if (activeStudyMode === 'verbPlay') {
      return {
        sectionLabel: `${printUi.sectionVerb} · ${ctrlUi.playTab}`,
        currentLabel: printUi.currentItemFmt(1),
        unitSuffix: printUi.unitItem,
        totalCount: 5,
      };
    }
    return {
      sectionLabel: `${printUi.sectionVerb} · ${subTabUi.studyTabs.verb}`,
      currentLabel: printUi.currentUnitFmt(1),
      unitSuffix: printUi.unitUnit,
      totalCount: VERB_UNIT_META.length,
    };
  }, [baseMainTrack, activeStudyMode, activeParticleSubMode, selectedChapter, printUi, subTabUi, ctrlUi]);

  const handleToggleSave = (ko: string) => {
    setSavedWords(prev =>
      prev.includes(ko) ? prev.filter(w => w !== ko) : [...prev, ko]
    );
  };

  const [showLegacyDomainBanner, setShowLegacyDomainBanner] = useState(false);

  // Redirect legacy hbkorean.ai.studio visitors (including iframe-wrapped views) to ko.haebol.com
  useEffect(() => {
    try {
      const host = window.location.hostname.toLowerCase();
      const isDirectLegacy = host === 'hbkorean.ai.studio' || host === 'www.hbkorean.ai.studio';
      let isFramedLegacy = false;
      if (window.top !== window.self) {
        try {
          const refHost = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : '';
          if (refHost === 'hbkorean.ai.studio' || refHost === 'www.hbkorean.ai.studio') {
            isFramedLegacy = true;
          }
        } catch {
          // Ignore invalid referrer
        }
        const origins = window.location.ancestorOrigins;
        if (!isFramedLegacy && origins && origins.length > 0) {
          for (let i = 0; i < origins.length; i += 1) {
            try {
              const oHost = new URL(origins[i]).hostname.toLowerCase();
              if (oHost === 'hbkorean.ai.studio' || oHost === 'www.hbkorean.ai.studio') {
                isFramedLegacy = true;
                break;
              }
            } catch {
              // Ignore invalid origin
            }
          }
        }
      }

      if (isDirectLegacy || isFramedLegacy) {
        const target = `https://ko.haebol.com${window.location.pathname}${window.location.search}${window.location.hash}`;
        setShowLegacyDomainBanner(true);
        try {
          if (window.top && window.top !== window.self) {
            window.top.location.replace(target);
          } else {
            window.location.replace(target);
          }
        } catch {
          // Cross-origin iframe prevented top navigation; keep fallback banner visible
        }
      }
    } catch {
      // Ignore navigation errors
    }
  }, []);

  const selectedVerbUnitIndex = VERB_UNIT_META.findIndex(u => u.id === selectedVerbUnit);
  const selectedParticleUnitIndex = PARTICLE_UNIT_META.findIndex(u => u.id === selectedParticleUnit);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-slate-800 font-sans">
      {showLegacyDomainBanner && (
        <div className="no-print bg-rose-600 text-white px-3 py-2 text-center text-xs sm:text-sm font-bold flex flex-wrap items-center justify-center gap-2">
          <span>해볼한국어 주소가 새 도메인(ko.haebol.com)으로 이사했습니다.</span>
          <a
            href="https://ko.haebol.com"
            target="_top"
            rel="noopener noreferrer"
            className="underline font-black bg-white text-rose-700 px-2.5 py-0.5 rounded-md hover:bg-rose-50 transition-colors"
          >
            ko.haebol.com 바로가기 →
          </a>
        </div>
      )}

      {/* PC Full-Screen Focus Mode Floating Restore Button */}
      {isFocusMode && (
        <button
          type="button"
          onClick={() => {
            playCutePop();
            setIsFocusMode(false);
          }}
          className="hidden lg:flex fixed top-3 right-4 z-[60] no-print items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-800/90 hover:bg-slate-900 backdrop-blur-md text-white border border-white/25 shadow-lg text-xs font-extrabold cursor-pointer transition-all font-korean-gothic"
          title={ctrlUi.exitFocusTitle}
        >
          <X className="w-3.5 h-3.5 shrink-0" />
          <span>{ctrlUi.exitFocus}</span>
        </button>
      )}

      {/* Row 1 (Sticky Top Bar) + Row 2 (Desktop Rounded Pill Sub-Menu Bar) */}
      <HeaderAndEmergencyBar
        currentLang={currentLang}
        uiLang={uiLang}
        activeTrack={activeTrack}
        onSelectTrack={handleSelectTrack}
        activeMethod={activeMethod}
        onSelectMethod={handleSelectMethod}
        onLanguageChange={handleUiLanguageChange}
        onSelectEmergencyCard={setActiveEmergencyCard}
        onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
        onOpenTeacherAdmin={handleOpenTeacherAdmin}
        onGoHome={() => {
          setLastMainTrack('verb');
          setActiveTrack('verb');
          setActiveMethod('flashcard');
          setActiveStudyMode('words');
          setSelectedVerbUnit('unit10');
          setSelectedParticleUnit('unit1');
          setSelectedParticleGameUnit('unit1');
          setSelectedChapter(1);
        }}
        onPrint={handleHeaderPrint}
        onPrintRequest={dispatchWebPrintRequest}
        printMenuMeta={printMenuMeta}
        blogBundleUrl={adminConfig.blogBundleUrl}
        desktopRow2Tabs={desktopRow2Tabs}
        isFocusMode={isFocusMode}
      />

      {/* Main Content Workspace */}
      <main className={`flex-1 w-full flex flex-col pb-4 sm:pb-10 ${isFocusMode ? 'lg:pt-3 pt-0' : 'pt-0'}`}>
        <div className="w-full flex flex-col gap-0">
          {/* Mobile Track & Mode Nav (< lg only) */}
          <MainLearningNav
            activeTrack={activeTrack}
            onSelectTrack={handleSelectTrack}
            activeMethod={activeMethod}
            onSelectMethod={handleSelectMethod}
            currentLang={uiLang}
            onLanguageChange={handleUiLanguageChange}
          />

          {/* Method 1: 플래시카드 (한글 / 교실한국어 / 용언 / 조사) */}
          {activeMethod === 'flashcard' && (
            <StudyTabSection
              activeTrack={baseMainTrack}
              lang={currentLang}
              uiLang={uiLang}
              savedWords={savedWords}
              onToggleSave={handleToggleSave}
              selectedChapter={selectedChapter}
              onSelectChapter={setSelectedChapter}
              selectedHangeulGroupId={selectedHangeulGroupId}
              onSelectHangeulGroupId={setSelectedHangeulGroupId}
              selectedVerbUnit={selectedVerbUnit}
              onSelectVerbUnit={setSelectedVerbUnit}
              selectedParticleUnit={selectedParticleUnit}
              onSelectParticleUnit={setSelectedParticleUnit}
              onLanguageChange={handleUiLanguageChange}
              activeMethod={activeMethod}
              onSelectMethod={handleSelectMethod}
              onToggleContinuous={handleToggleContinuousView}
              onJumpCoverToc={handleJumpCoverToc}
              isFocusMode={isFocusMode}
              onToggleFocusMode={() => setIsFocusMode((prev) => !prev)}
            />
          )}

          {/* Method 2: 학습지 & 부록 시험/놀이 (한글 / 교실한국어 / 용언 / 조사 + 시험 / 놀이) */}
          {activeMethod === 'worksheet' && (
            <Suspense fallback={<LazySectionFallback label={ctrlUi.loading} />}>
              <StudySection
                sectionType={activeTrack}
                lang={currentLang}
                uiLang={uiLang}
                selectedChapter={selectedChapter}
                onSelectChapter={setSelectedChapter}
                selectedHangeulGroupId={selectedHangeulGroupId}
                selectedVerbUnitIndex={selectedVerbUnitIndex >= 0 ? selectedVerbUnitIndex : 0}
                selectedParticleUnitIndex={selectedParticleUnitIndex >= 0 ? selectedParticleUnitIndex : 0}
                activeMethod={activeMethod}
                onSelectMethod={handleSelectMethod}
                isTeacherAuthed={false}
                headerPrintTrigger={headerPrintTrigger}
                webPrintRequest={webPrintRequest}
                coverTocTrigger={coverTocTrigger}
                worksheetFocusTrigger={worksheetFocusTrigger}
                controlledStudyMode={activeStudyMode}
                onStudyModeChange={setActiveStudyMode}
                controlledParticleSubMode={activeParticleSubMode}
                onParticleSubModeChange={setActiveParticleSubMode}
                worksheetViewMode={worksheetViewMode}
                onSetWorksheetViewMode={setWorksheetViewMode}
                onToggleContinuous={handleToggleContinuousView}
                isFocusMode={isFocusMode}
                onToggleFocusMode={() => setIsFocusMode((prev) => !prev)}
                blogBundleUrl={adminConfig.blogBundleUrl}
              />
            </Suspense>
          )}

          {/* Method 3: 게임 (한글 / 교실한국어 / 용언 / 조사) */}
          {activeMethod === 'game' && (
            <Suspense fallback={<LazySectionFallback label={ctrlUi.loading} />}>
              <GamesSection
                track={baseMainTrack}
                lang={currentLang}
                uiLang={uiLang}
                selectedChapter={selectedChapter}
                onSelectChapter={setSelectedChapter}
                selectedHangeulGroupId={selectedHangeulGroupId}
                onSelectHangeulGroupId={setSelectedHangeulGroupId}
                selectedVerbUnit={selectedVerbUnit}
                onSelectVerbUnit={setSelectedVerbUnit}
                selectedParticleUnit={selectedParticleGameUnit}
                onSelectParticleUnit={setSelectedParticleGameUnit}
                onSwitchTrackMethod={(t, m) => {
                  handleSelectTrack(t);
                  handleSelectMethod(m);
                }}
                activeMethod={activeMethod}
                onSelectMethod={handleSelectMethod}
                onToggleContinuous={handleToggleContinuousView}
                onJumpCoverToc={handleJumpCoverToc}
                isFocusMode={isFocusMode}
                onToggleFocusMode={() => setIsFocusMode((prev) => !prev)}
              />
            </Suspense>
          )}
        </div>
      </main>

      {/* Footer */}
      <div className={isFocusMode ? 'lg:hidden' : ''}>
        <HaebolFamilyFooter
          currentSiteId="ko"
          lang={uiLang}
          tagline={familyUi.tagline}
          homeLabel={familyUi.homeLabel}
          mobileContent={
            <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 font-body font-normal text-slate-500">
              <span>{headerUi.brandTitle}</span>
              <span>ko.haebol.com</span>
              <span className="text-slate-400">|</span>
              <span>{familyUi.tagline}</span>
            </div>
          }
        />
      </div>

      {/* Emergency Full-Screen Polite Modal */}
      <AnimatePresence>
        {activeEmergencyCard && (
          <EmergencyModal
            card={activeEmergencyCard}
            onClose={() => setActiveEmergencyCard(null)}
            lang={currentLang}
          />
        )}
      </AnimatePresence>

      {/* Real-time Voice Two-Way Communication Modal */}
      <RealtimeVoiceModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        lang={currentLang}
      />

      {/* Teacher-Only Admin Studio Modal (Opened secretly via double-click or long-press on '해볼 한국어' logo) */}
      {isTeacherAdminOpen && (
        <Suspense fallback={null}>
          <TeacherAdminStudioModal
            isOpen={isTeacherAdminOpen}
            onClose={handleCloseTeacherAdmin}
            adminToken={adminToken}
            onTokenChange={handleAdminTokenChange}
          />
        </Suspense>
      )}

      {/* QR Scan Deep-Link Audio Player Modal (e.g., ?a=c1) */}
      {qrAudioChapter !== null && (() => {
        const chObj = CHAPTER_LIST.find((c) => c.ch === qrAudioChapter) || CHAPTER_LIST[0];
        const chItems = VOCABULARY_DATA.filter((v) => v.ch === chObj.ch);
        return (
          <ClassroomUnitAudioModal
            isOpen={true}
            onClose={() => {
              setQrAudioChapter(null);
              try {
                const url = new URL(window.location.href);
                if (url.searchParams.has('a')) {
                  url.searchParams.delete('a');
                  window.history.replaceState({}, '', url.pathname + url.search + url.hash);
                }
              } catch {
                // Ignore history errors
              }
            }}
            chapter={chObj}
            items={chItems}
            selectedLangs={[currentLang]}
            uiLang={uiLang}
          />
        );
      })()}
    </div>
  );
}
