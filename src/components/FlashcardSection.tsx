import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Globe,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
} from 'lucide-react';
import { VocabularyItem, SupportedLanguage, getLanguageMeta } from '../types';
import { UiLanguage, UI_LANGUAGES, FLASHCARD_COMMON_UI, HEADER_UI, NAV_UI, SUBTAB_UI } from '../i18n/uiTranslations';
import { VOCABULARY_DATA, getChapterCircledTitle } from '../data/vocabulary';
import { speakKorean, playCutePop, playSuccessChime } from '../utils/audio';
import { VocabVisual } from './VocabVisual';
import { CompactUnitSelectButton } from './CompactUnitSelectButton';
import {
  useAdminCurriculumConfig,
  getOrderedChapterMeta,
  isUnitLocked,
} from '../utils/adminCurriculumConfig';

const MAX_AUTOPLAY_CHAPTERS = 5;

interface FlashcardSectionProps {
  vocabulary?: VocabularyItem[];
  lang: SupportedLanguage;
  uiLang?: UiLanguage;
  savedWords: string[];
  onToggleSave: (ko: string) => void;
  initialChapter?: number;
  selectedChapter?: number;
  onSelectChapter?: (ch: number) => void;
  onLanguageChange?: (lang: UiLanguage) => void;
  onOpenOverview?: () => void;
  hideDesktopUnitBar?: boolean;
  hideMobileUnitBar?: boolean;
  hideCardTopControls?: boolean;
  externalMeaningTrigger?: number;
  externalAutoPlayTrigger?: number;
  onActionStateChange?: (state: { isExpanded: boolean; isAutoPlaying: boolean }) => void;
  isMenuCollapsed?: boolean;
}

export const FlashcardSection: React.FC<FlashcardSectionProps> = ({
  vocabulary = VOCABULARY_DATA,
  lang,
  uiLang = 'ko',
  savedWords,
  onToggleSave,
  initialChapter = 1,
  selectedChapter: propSelectedChapter,
  onSelectChapter,
  onLanguageChange,
  onOpenOverview,
  hideDesktopUnitBar = false,
  hideMobileUnitBar = false,
  hideCardTopControls = false,
  externalMeaningTrigger = 0,
  externalAutoPlayTrigger = 0,
  onActionStateChange,
  isMenuCollapsed = false,
}) => {
  const [adminConfig] = useAdminCurriculumConfig();
  const orderedChapters = useMemo(() => getOrderedChapterMeta(adminConfig), [adminConfig]);
  const [internalChapter, setInternalChapter] = useState<number>(initialChapter);
  const selectedChapter = propSelectedChapter !== undefined ? propSelectedChapter : internalChapter;

  const [searchQuery, setSearchQuery] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [isLangModalOpen, setIsLangModalOpen] = useState(false);
  const prevMeaningTriggerRef = useRef<number>(externalMeaningTrigger);
  const prevAutoPlayTriggerRef = useRef<number>(externalAutoPlayTrigger);

  // Continuous auto-play session refs
  const isAutoPlayingRef = useRef(false);
  const autoPlaySessionRef = useRef(0);
  const autoPlayTimersRef = useRef<number[]>([]);
  const isAutoAdvancingChapterRef = useRef(false);

  // Mobile horizontal swipe tracking
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipeHandledRef = useRef(false);

  const stopSpeechSafely = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const stopAutoPlay = () => {
    autoPlaySessionRef.current += 1;
    isAutoPlayingRef.current = false;
    setIsAutoPlaying(false);
    autoPlayTimersRef.current.forEach((id) => window.clearTimeout(id));
    autoPlayTimersRef.current = [];
    stopSpeechSafely();
  };

  useEffect(() => {
    return () => {
      autoPlaySessionRef.current += 1;
      isAutoPlayingRef.current = false;
      autoPlayTimersRef.current.forEach((id) => window.clearTimeout(id));
      autoPlayTimersRef.current = [];
      stopSpeechSafely();
    };
  }, []);

  const waitWithSession = (ms: number, sessionId: number): Promise<boolean> =>
    new Promise((resolve) => {
      if (autoPlaySessionRef.current !== sessionId) {
        resolve(false);
        return;
      }
      const id = window.setTimeout(() => {
        autoPlayTimersRef.current = autoPlayTimersRef.current.filter((t) => t !== id);
        resolve(autoPlaySessionRef.current === sessionId);
      }, ms);
      autoPlayTimersRef.current.push(id);
    });

  const speakWithSession = (text: string, sessionId: number): Promise<boolean> =>
    new Promise((resolve) => {
      if (autoPlaySessionRef.current !== sessionId) {
        resolve(false);
        return;
      }
      let settled = false;
      let fallbackTimer: number | null = null;
      const done = () => {
        if (settled) return;
        settled = true;
        if (fallbackTimer !== null) {
          window.clearTimeout(fallbackTimer);
          autoPlayTimersRef.current = autoPlayTimersRef.current.filter((t) => t !== fallbackTimer);
        }
        resolve(autoPlaySessionRef.current === sessionId);
      };
      const estimatedMs = Math.max(1150, Math.min(3400, 750 + text.length * 240));
      fallbackTimer = window.setTimeout(done, estimatedMs);
      autoPlayTimersRef.current.push(fallbackTimer);

      const started = speakKorean(text, 0.85, 1.0, done);
      if (!started) {
        // Let fallback timer pace silently if speechSynthesis is unavailable
      }
    });

  const handleSelectChapter = (ch: number) => {
    stopAutoPlay();
    setInternalChapter(ch);
    onSelectChapter?.(ch);
    setSearchQuery('');
    setCurrentIndex(0);
    setIsExpanded(false);
  };

  // Filter items based on selected chapter or search
  const filteredList = useMemo(() => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return vocabulary.filter(
        item =>
          item.ko.includes(q) ||
          item.en.toLowerCase().includes(q) ||
          item.vi.toLowerCase().includes(q) ||
          item.bn.toLowerCase().includes(q) ||
          (item.zh && item.zh.includes(q)) ||
          (item.ru && item.ru.toLowerCase().includes(q)) ||
          (item.ja && item.ja.includes(q)) ||
          (item.mn && item.mn.toLowerCase().includes(q))
      );
    }
    return vocabulary.filter(item => item.ch === selectedChapter);
  }, [vocabulary, selectedChapter, searchQuery]);

  const currentItem = filteredList[currentIndex] || filteredList[0];

  // Immediately play current word sound when entering '공부하기' or switching chapters
  useEffect(() => {
    if (isAutoAdvancingChapterRef.current) {
      isAutoAdvancingChapterRef.current = false;
      return;
    }
    if (isAutoPlayingRef.current) {
      stopAutoPlay();
    }
    setCurrentIndex(0);
    setIsExpanded(false);
    setSearchQuery('');
    const firstOfChapter = vocabulary.find(item => item.ch === selectedChapter);
    if (firstOfChapter?.ko) {
      const timer = setTimeout(() => {
        speakKorean(firstOfChapter.ko, 0.85);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [selectedChapter]);

  const startAutoPlay = async () => {
    stopAutoPlay();
    const sessionId = autoPlaySessionRef.current;
    isAutoPlayingRef.current = true;
    setIsAutoPlaying(true);

    // Build queue of up to MAX_AUTOPLAY_CHAPTERS (5) consecutive unlocked chapters
    const unlockedChapters = orderedChapters.filter(
      (c) => !isUnitLocked(adminConfig, 'classroom', c.ch)
    );
    const startChIdx = Math.max(
      0,
      unlockedChapters.findIndex((c) => c.ch === selectedChapter)
    );
    const targetChapters = unlockedChapters.slice(
      startChIdx,
      startChIdx + MAX_AUTOPLAY_CHAPTERS
    );

    if (targetChapters.length === 0) {
      stopAutoPlay();
      return;
    }

    for (let chOffset = 0; chOffset < targetChapters.length; chOffset++) {
      if (autoPlaySessionRef.current !== sessionId) return;
      const chNum = targetChapters[chOffset].ch;
      const chapterCards = vocabulary.filter((item) => item.ch === chNum);
      if (chapterCards.length === 0) continue;

      if (chOffset > 0) {
        isAutoAdvancingChapterRef.current = true;
        setInternalChapter(chNum);
        onSelectChapter?.(chNum);
        setSearchQuery('');
        setCurrentIndex(0);
        setIsExpanded(false);
        const okGap = await waitWithSession(380, sessionId);
        if (!okGap) return;
      }

      const startCardIdx = chOffset === 0 ? Math.min(currentIndex, chapterCards.length - 1) : 0;

      for (let i = startCardIdx; i < chapterCards.length; i++) {
        if (autoPlaySessionRef.current !== sessionId) return;
        const card = chapterCards[i];
        setCurrentIndex(i);
        setIsExpanded(false);

        const okBeforeSpeak = await waitWithSession(220, sessionId);
        if (!okBeforeSpeak) return;

        const okSpoke = await speakWithSession(card.ko, sessionId);
        if (!okSpoke) return;

        const okBeforeMeaning = await waitWithSession(520, sessionId);
        if (!okBeforeMeaning) return;

        setIsExpanded(true);

        const okReadingMeaning = await waitWithSession(1450, sessionId);
        if (!okReadingMeaning) return;
      }
    }

    if (autoPlaySessionRef.current === sessionId) {
      setIsExpanded(false);
      isAutoPlayingRef.current = false;
      setIsAutoPlaying(false);
      playSuccessChime();
    }
  };

  const handleToggleAutoPlay = () => {
    if (isAutoPlayingRef.current) {
      stopAutoPlay();
    } else {
      void startAutoPlay();
    }
  };

  const handleNext = () => {
    stopAutoPlay();
    playCutePop();
    setIsExpanded(false);
    const nextIdx = currentIndex < filteredList.length - 1 ? currentIndex + 1 : 0;
    setCurrentIndex(nextIdx);
    if (filteredList[nextIdx]) {
      setTimeout(() => {
        speakKorean(filteredList[nextIdx].ko, 0.85);
      }, 150);
    }
  };

  const handlePrev = () => {
    stopAutoPlay();
    playCutePop();
    setIsExpanded(false);
    const prevIdx = currentIndex > 0 ? currentIndex - 1 : filteredList.length - 1;
    setCurrentIndex(prevIdx);
    if (filteredList[prevIdx]) {
      setTimeout(() => {
        speakKorean(filteredList[prevIdx].ko, 0.85);
      }, 150);
    }
  };

  const handleToggleExpand = () => {
    if (isAutoPlayingRef.current) {
      stopAutoPlay();
    }
    playCutePop();
    if (isExpanded) {
      speakKorean(currentItem.ko, 0.85);
      setIsExpanded(false);
    } else {
      setIsExpanded(true);
    }
  };

  const handleCardClick = () => {
    if (swipeHandledRef.current) {
      swipeHandledRef.current = false;
      return;
    }
    if (isExpanded) {
      handleNext();
      return;
    }
    if (isAutoPlayingRef.current) {
      stopAutoPlay();
    }
    playCutePop();
    setIsExpanded(true);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    swipeHandledRef.current = false;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      swipeHandledRef.current = true;
      if (dx < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  useEffect(() => {
    if (externalMeaningTrigger !== prevMeaningTriggerRef.current) {
      prevMeaningTriggerRef.current = externalMeaningTrigger;
      handleToggleExpand();
    }
  }, [externalMeaningTrigger]);

  useEffect(() => {
    if (externalAutoPlayTrigger !== prevAutoPlayTriggerRef.current) {
      prevAutoPlayTriggerRef.current = externalAutoPlayTrigger;
      handleToggleAutoPlay();
    }
  }, [externalAutoPlayTrigger]);

  useEffect(() => {
    onActionStateChange?.({ isExpanded, isAutoPlaying });
  }, [isExpanded, isAutoPlaying, onActionStateChange]);

  const isCurrentSaved = currentItem ? savedWords.includes(currentItem.ko) : false;

  const currentMeaning = currentItem ? (currentItem as any)[lang] || currentItem.en : '';

  const labelsDict: Record<SupportedLanguage | 'ko', {
    chapterSelect: string;
    searchPlaceholder: string;
    flipHint: string;
    normalAudio: string;
    example: string;
    save: string;
    saved: string;
    gameTitle: string;
    cardHint: string;
    pageLabel: string;
  }> = {
    ko: {
      chapterSelect: '단원 선택',
      searchPlaceholder: '단어 검색...',
      flipHint: '카드를 클릭하면 뜻이 보여요',
      normalAudio: '듣기',
      example: '학교 생활 예문',
      save: '단어장에 저장',
      saved: '저장됨',
      gameTitle: '🎴 낱말 카드 공부하기',
      cardHint: '카드를 클릭하면 뜻이 보여요 💡',
      pageLabel: '카드',
    },
    en: {
      chapterSelect: 'Choose Chapter',
      searchPlaceholder: 'Search words in any language...',
      flipHint: 'Tap card to flip meaning',
      normalAudio: 'Listen',
      example: 'School Example',
      save: 'Save to My Wordbook',
      saved: 'Saved',
      gameTitle: '🎴 Korean Flashcard Study',
      cardHint: 'Click or tap the card to see its meaning 💡',
      pageLabel: 'Cards',
    },
    vi: {
      chapterSelect: 'Chọn Bài Học',
      searchPlaceholder: 'Tìm kiếm từ vựng (tiếng Hàn hoặc tiếng mẹ đẻ)...',
      flipHint: 'Chạm thẻ để lật xem nghĩa',
      normalAudio: 'Nghe phát âm',
      example: 'Ví dụ trong lớp học',
      save: 'Lưu vào sổ từ',
      saved: 'Đã lưu',
      gameTitle: '🎴 Thẻ Học Từ Vựng',
      cardHint: 'Chạm vào thẻ để xem nghĩa nhé 💡',
      pageLabel: 'Thẻ',
    },
    bn: {
      chapterSelect: 'অধ্যায় নির্বাচন করুন',
      searchPlaceholder: 'কোরিয়ান বা মাতৃভাষায় শব্দ খুঁজুন...',
      flipHint: 'অর্থ দেখতে কার্ডটি স্পর্শ করুন',
      normalAudio: 'উচ্চারণ শুনুন',
      example: 'বিদ্যালয়ের উদাহরণ',
      save: 'শব্দকোষে রাখুন',
      saved: 'সংরক্ষিত',
      gameTitle: '🎴 শব্দ শেখার ফ্ল্যাশকার্ড',
      cardHint: 'অর্থ দেখতে কার্ডে ক্লিক করুন 💡',
      pageLabel: 'কার্ড',
    },
    zh: {
      chapterSelect: '选择课程',
      searchPlaceholder: '搜索韩语或母语词汇...',
      flipHint: '点击卡片翻转查看释义',
      normalAudio: '听发音',
      example: '学校生活例句',
      save: '加入我的生词本',
      saved: '已保存',
      gameTitle: '🎴 单词卡片自主学习',
      cardHint: '点击卡片即可查看中文释义 💡',
      pageLabel: '张',
    },
    ru: {
      chapterSelect: 'Выбрать главу',
      searchPlaceholder: 'Поиск слов на корейском или родном языке...',
      flipHint: 'Нажмите, чтобы перевернуть карточку',
      normalAudio: 'Слушать',
      example: 'Пример в школе',
      save: 'В мой словарик',
      saved: 'Сохранено',
      gameTitle: '🎴 Карточки со словами',
      cardHint: 'Нажмите на карточку, чтобы увидеть значение 💡',
      pageLabel: 'карт',
    },
    ja: {
      chapterSelect: 'チャプター選択',
      searchPlaceholder: '韓国語または母国語で単語検索...',
      flipHint: 'タップして意味を表示',
      normalAudio: '発音を聞く',
      example: '学校での例文',
      save: '単語帳に保存',
      saved: '保存済み',
      gameTitle: '🎴 単語フラッシュカード学習',
      cardHint: 'カードをクリックすると意味が表示されます 💡',
      pageLabel: '枚',
    },
    mn: {
      chapterSelect: 'Хичээл сонгох',
      searchPlaceholder: 'Солонгос эсвэл төрөлх хэлээр хайх...',
      flipHint: 'Картыг дарж утгыг харах',
      normalAudio: 'Сонсох',
      example: 'Сургуулийн жишээ өгүүлбэр',
      save: 'Үгийн дэвтэрт хадгалах',
      saved: 'Хадгалсан',
      gameTitle: '🎴 Үгийн флаш карт сурах',
      cardHint: 'Карт дээр дарж утгыг нь хараарай 💡',
      pageLabel: 'карт',
    }
  };

  const labels = labelsDict[uiLang] || labelsDict.ko;
  const commonUi = FLASHCARD_COMMON_UI[uiLang] || FLASHCARD_COMMON_UI.ko;
  const headerUi = HEADER_UI[uiLang] || HEADER_UI.ko;
  const navUi = NAV_UI[uiLang] || NAV_UI.ko;
  const subUi = SUBTAB_UI[uiLang] || SUBTAB_UI.ko;

  return (
    <>
      <div className="w-full max-w-[1312px] lg:max-w-full mx-auto px-1 sm:px-4 lg:px-0 space-y-1 sm:space-y-1.5 font-korean-gothic no-print">
        {/* Row 5 Top Bar (Mobile Only when not unified in StudyTabSection) */}
        {!isMenuCollapsed && !hideMobileUnitBar && (
          <div className={`${hideDesktopUnitBar ? 'lg:hidden' : ''} relative z-[28] bg-[#F4F5F7]/95 backdrop-blur-md pb-1 mb-1.5 border-b border-[#F2AEC4]/75 no-print -mx-2 w-[calc(100%+1rem)] sm:mx-auto sm:w-full max-w-3xl px-3 sm:px-4 select-none`}>
          <div className="flex items-center justify-between gap-2 h-[38px] sm:h-[42px]">
            <div className="flex items-center gap-3.5 sm:gap-6 min-w-0 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => playCutePop()}
                className="relative py-1.5 px-1 bg-transparent border-0 cursor-pointer flex items-center gap-1 whitespace-nowrap text-[13px] sm:text-[14.5px] text-[#7A2949] font-black after:content-[''] after:absolute after:bottom-0 after:left-0.5 after:right-0.5 after:h-[2.5px] after:bg-[#F2AEC4]"
                title={subUi.flashcardTabs.classroomVocab}
              >
                <span>{subUi.flashcardTabs.classroomVocab}</span>
              </button>
            </div>

            <div className="flex items-center gap-1 shrink-0 min-w-0">
              <CompactUnitSelectButton
                value={selectedChapter}
                onChange={(val) => handleSelectChapter(Number(val))}
                options={orderedChapters.map((ch) => ({
                  value: ch.ch,
                  label: getChapterCircledTitle(ch.ch, lang),
                  disabled: isUnitLocked(adminConfig, 'classroom', ch.ch),
                  lockedLabel: '준비중',
                }))}
                theme="rose"
                title={subUi.studyControls.unitSelectTitle}
                ariaLabel={subUi.studyControls.unitSelectTitle}
                align="right"
                className="w-[155px] xs:w-[175px] sm:w-[225px]"
              />
            </div>
          </div>
          </div>
        )}

      {/* Main Flashcard Display Area */}
      {filteredList.length === 0 ? (
        <div className="bg-white rounded-lg p-8 text-center border-2 border-dashed border-[#F2AEC4]">
          <p className="text-4xl mb-2">🔍</p>
          <p className="text-base font-bold text-slate-700">검색 결과가 없습니다.</p>
        </div>
      ) : (
        /* Main Flashcard Container: 조사·용언 플래시카드와 동일 규격 */
        <div className="w-full max-w-full sm:max-w-3xl lg:max-w-full flex justify-center px-1 sm:px-4 lg:px-0 font-korean-gothic mx-auto">
          <div className="w-full">
            <div
              onClick={handleCardClick}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative min-h-[400px] sm:min-h-[460px] lg:min-h-[580px] w-full rounded-lg pt-3 sm:pt-5 px-3 sm:px-6 lg:px-20 pb-2 sm:pb-5 shadow-lg border-2 sm:border-4 border-[#F2AEC4] flex flex-col justify-between transition-shadow hover:shadow-xl bg-[#FFF6F9] select-none cursor-pointer overflow-hidden touch-pan-y"
            >
              {/* Top-Left Meaning Badge */}
              <div className="absolute top-4 sm:top-5 left-4 sm:left-5 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-white/90 border border-[#F2AEC4]/70 text-[#7A2949] text-[11px] sm:text-xs font-black pointer-events-none shadow-xs">
                <span>{commonUi.meaningHint}</span>
              </div>

              {/* Top-Right: Globe Language Selector Button (3행 승격 시 중복 숨김) */}
              {!hideCardTopControls && (
              <div className="absolute top-4 sm:top-5 right-4 sm:right-5 z-20">
                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    playCutePop();
                    setIsLangModalOpen(true);
                  }}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-md bg-white/90 hover:bg-[#FCE4EC] text-[#7A2949] border border-[#F2AEC4]/75 flex items-center justify-center transition-all cursor-pointer shadow-2xs hover:scale-105 active:scale-95"
                  aria-label={headerUi.myLangTitle}
                  title={headerUi.myLangTitle}
                >
                  <Globe className="w-5 h-5 text-[#B84A70]" />
                </button>
              </div>
              )}

              {/* Card Center Content: 일러스트 · 단어 · 로마자 · 예문 크기·상하위치 조사 플카와 일치 */}
              <div className="flex flex-col items-center justify-start sm:justify-center flex-1 text-center pt-14 sm:pt-4 sm:my-auto w-full relative z-10 lg:scale-[1.2] lg:origin-center">
                {/* 1. Illustration */}
                <div className="mb-3 sm:mb-4 flex items-center justify-center">
                  <div className="w-22 h-22 sm:w-26 sm:h-26 flex items-center justify-center drop-shadow-xs">
                    <VocabVisual item={currentItem} size="card" />
                  </div>
                </div>

                {/* 2. Word Slot */}
                <div className="w-full flex items-center justify-center min-h-[68px] sm:min-h-[92px] mt-1 mb-0.5 sm:my-3 px-12 sm:px-16">
                  <h3
                    style={{
                      fontFamily: "'Hakgyoansim Badasseugi', '학교안심 받아쓰기', '학교안심받아쓰기', 'HakgyoansimBadasseugiTTF-L', 'Hakgyoansim Badasseugi TTF L', '학교알림받아쓰기', 'KyoboHand', cursive, sans-serif",
                      fontWeight: 900,
                      WebkitTextStroke: '0.6px currentColor'
                    }}
                    className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-normal leading-tight font-badasseugi"
                  >
                    {currentItem.ko}
                  </h3>
                </div>

                {/* 탭 전: 로마자 + 예문 표시 / 탭 후: 고정 높이 슬롯 안에서 흔들림 없이 모국어 뜻으로 전환 */}
                <div className="relative w-full max-w-md lg:max-w-xl h-[104px] sm:h-[138px] lg:h-[150px] mt-1 sm:mt-3 flex items-center justify-center">
                  <AnimatePresence initial={false}>
                    {isExpanded ? (
                      <motion.div
                        key="meaning-box"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.16 }}
                        className="absolute inset-0 flex items-start sm:items-center justify-center pt-1 sm:pt-0"
                      >
                        <div className="w-full bg-white/98 rounded-md px-4 py-3 sm:py-4 border-2 border-[#F2AEC4] shadow-lg min-h-[80px] sm:min-h-[96px] flex items-center justify-center text-center">
                          <h4
                            style={{
                              fontFamily: "'Hakgyoansim Badasseugi', '학교안심 받아쓰기', '학교알림받아쓰기', sans-serif !important",
                              fontWeight: 800
                            }}
                            className={`text-2xl sm:text-3xl font-extrabold text-[#7A2949] leading-tight font-badasseugi text-center w-full ${getLanguageMeta(lang).fontClass || ''}`}
                          >
                            {(currentItem as any)[lang] || currentMeaning}
                          </h4>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="romaja-example-box"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.16 }}
                        className="absolute inset-0 flex flex-col items-center justify-start sm:justify-center pt-0.5 sm:pt-0 gap-2.5 sm:gap-3 w-full"
                      >
                        {currentItem.romaja && (
                          <div className="px-3.5 py-0.5 bg-white/90 text-[#7A2949] text-sm sm:text-base font-bold rounded-sm border border-[#F2AEC4]/70 shadow-xs tracking-wide">
                            [{currentItem.romaja}]
                          </div>
                        )}

                        {currentItem.samplePhrase && (
                          <div className="px-4 py-2 bg-white/95 rounded-md border border-[#F2AEC4]/75 shadow-sm w-full relative z-10 text-center">
                            <p
                              style={{
                                fontFamily: "'Hakgyoansim Badasseugi', '학교안심 받아쓰기', '학교안심받아쓰기', 'HakgyoansimBadasseugiTTF-L', 'Hakgyoansim Badasseugi TTF L', '학교알림받아쓰기', 'KyoboHand', cursive, sans-serif",
                                fontWeight: 600
                              }}
                              className="text-sm sm:text-base font-bold text-slate-800 leading-snug font-badasseugi"
                            >
                              "{currentItem.samplePhrase}"
                            </p>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* 왼쪽 이전 (<) 버튼 (모바일 컴팩트 · PC 대형) */}
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  handlePrev();
                }}
                className="flex absolute left-1.5 sm:left-3 lg:left-5 top-1/2 -translate-y-1/2 z-[25] w-9 h-12 sm:w-10 sm:h-14 lg:w-14 lg:h-28 rounded-xl lg:rounded-2xl bg-white/80 hover:bg-white active:scale-95 border lg:border-2 border-[#F2AEC4] hover:border-[#D97A9A] shadow-sm hover:shadow-md items-center justify-center cursor-pointer transition-all hover:scale-105"
                title={commonUi.prevCard}
                aria-label={commonUi.prevCard}
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 lg:w-10 lg:h-10 stroke-[2.5] text-[#B84A70]" />
              </button>

              {/* 오른쪽 다음 (>) 버튼 (모바일 컴팩트 · PC 대형) */}
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  handleNext();
                }}
                className="flex absolute right-1.5 sm:right-3 lg:right-5 top-1/2 -translate-y-1/2 z-[25] w-9 h-12 sm:w-10 sm:h-14 lg:w-14 lg:h-28 rounded-xl lg:rounded-2xl bg-white/80 hover:bg-white active:scale-95 border lg:border-2 border-[#F2AEC4] hover:border-[#D97A9A] shadow-sm hover:shadow-md items-center justify-center cursor-pointer transition-all hover:scale-105"
                title={commonUi.nextCard}
                aria-label={commonUi.nextCard}
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 lg:w-10 lg:h-10 stroke-[2.5] text-[#B84A70]" />
              </button>
            </div>
          </div>
        </div>
      )}
      </div>

      {/* Language Selection Modal Dialog ('내 언어로 이용하기') */}
      <AnimatePresence>
        {isLangModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-korean-gothic"
            onClick={() => setIsLangModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 10 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-lg shadow-2xl border-2 border-[#F2AEC4] w-full max-w-sm overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="bg-[#F2AEC4] px-5 py-4 text-[#5C1732] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-[#7A2949]" />
                  <h3 className="font-black text-base sm:text-lg">{headerUi.myLangTitle}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsLangModalOpen(false)}
                  className="w-8 h-8 rounded-md bg-white/50 hover:bg-white/75 text-[#5C1732] flex items-center justify-center transition-colors cursor-pointer"
                  title={commonUi.closeBtn}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3.5 space-y-1 max-h-[360px] overflow-y-auto">
                <div className="px-2 py-1 text-[11px] font-bold text-slate-500 mb-1 flex items-center justify-between">
                  <span>{headerUi.dropdownHeader}</span>
                  <span className="text-[#B84A70] font-semibold">{headerUi.langCountBadge}</span>
                </div>
                {UI_LANGUAGES.map(item => {
                  const isSelected = item.code === uiLang;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        playCutePop();
                        onLanguageChange?.(item.code);
                        setIsLangModalOpen(false);
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-md flex items-center justify-between transition-all cursor-pointer text-left ${
                        isSelected
                          ? 'bg-[#FFF5F8] text-[#5C1732] font-black border border-[#F2AEC4] shadow-xs'
                          : 'hover:bg-[#FFF5F8]/80 text-slate-700 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl leading-none">{item.flag}</span>
                        <div>
                          <div className="text-sm font-black leading-tight">{item.fullName}</div>
                          <div className="text-[11px] text-slate-500 font-medium">{item.nativeName}</div>
                        </div>
                      </div>
                      {isSelected && (
                        <div className="w-6 h-6 rounded-sm bg-[#F2AEC4] text-[#5C1732] flex items-center justify-center">
                          <Check className="w-4 h-4 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="px-5 py-3 bg-[#FFF5F8] border-t border-[#F2AEC4]/50 text-center">
                <p className="text-[11px] font-bold text-[#7A2949]">
                  {headerUi.subtitle}
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
