import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, CheckCircle2, ChevronDown, ArrowRight, Sparkles } from 'lucide-react';
import { VocabularyItem, SupportedLanguage, getLanguageMeta } from '../types';
import { UiLanguage, GAMES_UI, SUBTAB_UI, MENU_EXTRAS_UI } from '../i18n/uiTranslations';
import { CONTROL_BAR_UI, GAME_EXTRAS_UI } from '../i18n/extraUiTranslations';
import { CHAPTER_LIST, getChapterCircledTitle } from '../data/vocabulary';
import { getCustomVocabImage } from '../data/customVocabImages';
import {
  speakKorean,
  playCutePop,
  playGentleBoop,
  playMemeSuccessSfx,
  playApplauseFanfare,
  playSuccessChime,
} from '../utils/audio';
import { ManduMascot } from './ManduMascot';
import { VocabVisual } from './VocabVisual';
import {
  GameBadgeAlbumButton,
  GameBadgeAndHallOfFameModal,
  recordMemoryBadgeClear,
} from '../utils/gameBadges';

interface MemoryCardGameSectionProps {
  vocabulary: VocabularyItem[];
  lang: SupportedLanguage;
  uiLang?: UiLanguage;
  selectedChapter?: number;
  onSelectChapter?: (ch: number) => void;
  hideChapterBar?: boolean;
  hideInlineBadgeButton?: boolean;
  hideInlineHud?: boolean;
  externalRestartTrigger?: number;
  onHudChange?: (hud: { current: number; total: number; score: number; progressText?: string }) => void;
}

type CardRole = 'both' | 'image' | 'word';
type MatchMode = 'standard' | 'cross';
const PAIR_COUNT = 4;

interface CardItem {
  instanceId: string;
  item: VocabularyItem;
  cardRole: CardRole;
  hasBonusMandu?: boolean;
  bonusClaimed?: boolean;
  isFlipped: boolean;
  isMatched: boolean;
}

type MedalTier = 'gold' | 'silver' | 'bronze';

function getMedalMeta(tier: MedalTier): {
  emoji: string;
  title: string;
  ringClass: string;
  bgClass: string;
  badgeTextClass: string;
} {
  if (tier === 'gold') {
    return {
      emoji: '👑',
      title: '👑 금메달 왕관 배지 (완벽해요!)',
      ringClass: 'border-amber-400 ring-2 ring-amber-300/70',
      bgClass: 'bg-gradient-to-b from-amber-50 via-yellow-50 to-amber-100',
      badgeTextClass: 'text-amber-900',
    };
  }
  if (tier === 'silver') {
    return {
      emoji: '🥈',
      title: '🥈 은메달 별 배지 (참 잘했어요!)',
      ringClass: 'border-slate-400 ring-2 ring-slate-200',
      bgClass: 'bg-gradient-to-b from-slate-50 via-white to-slate-200',
      badgeTextClass: 'text-slate-800',
    };
  }
  return {
    emoji: '🥉',
    title: '🥉 동메달 새싹 배지 (성공! 한 번 더 도전해 볼까요?)',
    ringClass: 'border-orange-400 ring-2 ring-orange-200',
    bgClass: 'bg-gradient-to-b from-orange-50 via-amber-50 to-orange-100',
    badgeTextClass: 'text-orange-950',
  };
}

function getTierFromTurns(turnsCount: number): MedalTier {
  if (turnsCount <= 6) return 'gold';
  if (turnsCount <= 9) return 'silver';
  return 'bronze';
}

export const MemoryCardGameSection: React.FC<MemoryCardGameSectionProps> = ({
  vocabulary,
  lang,
  uiLang = 'ko',
  selectedChapter,
  onSelectChapter,
  hideChapterBar = false,
  hideInlineBadgeButton = false,
  hideInlineHud = false,
  externalRestartTrigger = 0,
  onHudChange,
}) => {
  const [internalChapter, setInternalChapter] = useState<number>(selectedChapter ?? 1);
  const activeChapter = selectedChapter !== undefined ? selectedChapter : internalChapter;
  const ctrlUi = CONTROL_BAR_UI[uiLang] || CONTROL_BAR_UI.ko;
  const memoryUi = (GAME_EXTRAS_UI[uiLang] || GAME_EXTRAS_UI.ko).memory;

  const handleChapterChange = (newCh: number) => {
    setInternalChapter(newCh);
    onSelectChapter?.(newCh);
  };

  const [matchMode, setMatchMode] = useState<MatchMode>('standard');
  const [cards, setCards] = useState<CardItem[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [collectedPairs, setCollectedPairs] = useState<VocabularyItem[]>([]);
  const [turns, setTurns] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);
  const [bonusNotice, setBonusNotice] = useState<{ key: number; message: string } | null>(null);
  const [levelUpModal, setLevelUpModal] = useState<{
    clearedChapter: number;
    turns: number;
    tier: MedalTier;
    badgeItem: VocabularyItem;
    newlyUnlockedTrophyMilestone: number | null;
  } | null>(null);
  const [isBadgeModalOpen, setIsBadgeModalOpen] = useState(false);
  const suppressModalClearRef = useRef(false);
  const bonusTimerRef = useRef<number | null>(null);

  const pickChapterSvgItem = (chNum: number): VocabularyItem | undefined => {
    const chItems = vocabulary.filter((v) => v.ch === chNum);
    return (
      chItems.find((v) => Boolean(v.imageUrl || getCustomVocabImage(v.ko))) ||
      chItems[0]
    );
  };

  // Pool based on activeChapter
  const pool: VocabularyItem[] = useMemo(() => {
    return vocabulary.filter(v => v.ch === activeChapter);
  }, [vocabulary, activeChapter]);

  const lastBoardSignatureRef = useRef<string | null>(null);

  const shuffleList = <T,>(items: T[]): T[] => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  // Generate game board (always 8 cards = 4 pairs)
  const setupBoard = (targetMatchMode: MatchMode = matchMode) => {
    if (bonusTimerRef.current) {
      window.clearTimeout(bonusTimerRef.current);
      bonusTimerRef.current = null;
    }

    // Deduplicate by Korean word so identical words never appear as two separate pairs
    const uniqueChapterPool: VocabularyItem[] = [];
    const seenKo = new Set<string>();
    for (const item of pool) {
      if (!seenKo.has(item.ko)) {
        seenKo.add(item.ko);
        uniqueChapterPool.push(item);
      }
    }

    let selectedItems = shuffleList(uniqueChapterPool).slice(0, PAIR_COUNT);
    if (uniqueChapterPool.length > PAIR_COUNT && lastBoardSignatureRef.current) {
      for (let attempt = 0; attempt < 10; attempt++) {
        const sig = selectedItems.map((i) => i.ko).sort().join('|');
        if (sig !== lastBoardSignatureRef.current) break;
        selectedItems = shuffleList(uniqueChapterPool).slice(0, PAIR_COUNT);
      }
    }

    // Defensive fallback if a chapter has fewer than 4 items
    if (selectedItems.length < PAIR_COUNT) {
      const usedKo = new Set(selectedItems.map((i) => i.ko));
      const extras = shuffleList<VocabularyItem>(
        vocabulary.filter((v) => !usedKo.has(v.ko))
      ).slice(0, PAIR_COUNT - selectedItems.length);
      selectedItems = [...selectedItems, ...extras];
    }

    if (selectedItems.length === 0) return;

    lastBoardSignatureRef.current = selectedItems.map((i) => i.ko).sort().join('|');

    const stamp = Date.now();
    const cardList: CardItem[] = [];
    selectedItems.forEach((item, idx) => {
      cardList.push({
        instanceId: `${item.ko}-a-${idx}-${stamp}`,
        item,
        cardRole: targetMatchMode === 'cross' ? 'image' : 'both',
        isFlipped: false,
        isMatched: false,
      });
      cardList.push({
        instanceId: `${item.ko}-b-${idx}-${stamp}`,
        item,
        cardRole: targetMatchMode === 'cross' ? 'word' : 'both',
        isFlipped: false,
        isMatched: false,
      });
    });

    // Shuffle cards
    const shuffledCards = shuffleList(cardList);

    // Occasional hidden Bonus Mandu card (~70% of boards) that cuts 1 turn when revealed
    const spawnBonus = Math.random() < 0.7;
    if (spawnBonus && shuffledCards.length > 0) {
      const bonusIdx = Math.floor(Math.random() * shuffledCards.length);
      shuffledCards[bonusIdx] = {
        ...shuffledCards[bonusIdx],
        hasBonusMandu: true,
        bonusClaimed: false,
      };
    }

    setCards(shuffledCards);
    setFlippedIndices([]);
    setIsProcessing(false);
    setMatchedPairs(0);
    setCollectedPairs([]);
    setTurns(0);
    setAttemptCount(0);
    setBonusNotice(null);
  };

  const prevRestartTriggerRef = useRef(externalRestartTrigger);

  useEffect(() => {
    if (suppressModalClearRef.current) {
      suppressModalClearRef.current = false;
    } else {
      setLevelUpModal(null);
    }
    setupBoard(matchMode);
  }, [activeChapter, matchMode]);

  useEffect(() => {
    if (externalRestartTrigger !== prevRestartTriggerRef.current) {
      prevRestartTriggerRef.current = externalRestartTrigger;
      setLevelUpModal(null);
      setupBoard(matchMode);
    }
  }, [externalRestartTrigger]);

  useEffect(() => {
    const efficiencyBonus =
      matchedPairs === PAIR_COUNT ? Math.max(0, (10 - turns) * 20) : 0;
    const computedScore = matchedPairs * 100 + efficiencyBonus;
    onHudChange?.({
      current: attemptCount,
      total: 0,
      score: computedScore,
      progressText: ctrlUi.turnsFmt(attemptCount),
    });
  }, [matchedPairs, turns, attemptCount, onHudChange, ctrlUi]);

  useEffect(() => {
    return () => {
      if (bonusTimerRef.current) {
        window.clearTimeout(bonusTimerRef.current);
      }
    };
  }, []);

  const handleCardClick = (index: number) => {
    if (isProcessing) return;

    const clickedCard = cards[index];
    if (!clickedCard || clickedCard.isFlipped || clickedCard.isMatched) return;

    // Flip sound & reading pedagogy:
    // In standard mode, speak word on flip. In cross mode, only speak when matched (or explicit button on word cards)
    // so the learner genuinely reads the Korean word card!
    playCutePop();
    if (clickedCard.cardRole === 'both') {
      speakKorean(clickedCard.item.ko, 0.85);
    }

    const foundNewBonus = Boolean(clickedCard.hasBonusMandu && !clickedCard.bonusClaimed);
    if (foundNewBonus) {
      playSuccessChime();
      setBonusNotice({
        key: Date.now(),
        message: memoryUi.bonusNotice,
      });
      if (bonusTimerRef.current) {
        window.clearTimeout(bonusTimerRef.current);
      }
      bonusTimerRef.current = window.setTimeout(() => {
        setBonusNotice(null);
      }, 2400);
    }

    const newCards = [...cards];
    newCards[index] = {
      ...clickedCard,
      isFlipped: true,
      bonusClaimed: foundNewBonus ? true : clickedCard.bonusClaimed,
    };
    setCards(newCards);

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 1) {
      if (foundNewBonus) {
        setTurns((prev) => Math.max(0, prev - 1));
      }
      return;
    }

    // If 2 cards flipped, check match
    if (newFlipped.length === 2) {
      setIsProcessing(true);
      setAttemptCount((prev) => prev + 1);
      // Standard turn increments by +1; if the 2nd flipped card also triggered bonus (-1), net delta is 0
      const nextTurns = Math.max(0, turns + (foundNewBonus ? 0 : 1));
      setTurns(nextTurns);

      const [firstIdx, secondIdx] = newFlipped;
      const card1 = newCards[firstIdx];
      const card2 = newCards[secondIdx];

      if (card1.item.ko === card2.item.ko) {
        // MATCH!
        setTimeout(() => {
          // 숏폼 밈 사운드 효과음 (초등학생들에게 친숙한 8비트 아이템 획득 & 팡파레 사운드)
          playMemeSuccessSfx();
          if (matchMode === 'cross') {
            window.setTimeout(() => {
              speakKorean(card1.item.ko, 0.85);
            }, 240);
          }

          newCards[firstIdx] = { ...card1, isMatched: true };
          newCards[secondIdx] = { ...card2, isMatched: true };
          setCards(newCards);
          setFlippedIndices([]);
          setIsProcessing(false);

          const newMatchedCount = matchedPairs + 1;
          setMatchedPairs(newMatchedCount);
          setCollectedPairs((prev) =>
            prev.some((p) => p.ko === card1.item.ko) ? prev : [...prev, card1.item]
          );

          // Check if game complete
          if (newMatchedCount >= PAIR_COUNT) {
            const clearedCh = activeChapter;
            const finalTurns = nextTurns;
            const earnedTier = getTierFromTurns(finalTurns);
            const repItem = pickChapterSvgItem(clearedCh) || card1.item;
            const badgeOutcome = recordMemoryBadgeClear(
              clearedCh,
              earnedTier,
              finalTurns,
              repItem.ko
            );

            setTimeout(() => {
              playApplauseFanfare();
              setLevelUpModal({
                clearedChapter: clearedCh,
                turns: finalTurns,
                tier: earnedTier,
                badgeItem: repItem,
                newlyUnlockedTrophyMilestone: badgeOutcome.newlyUnlockedTrophyMilestone,
              });
            }, 650);
          }
        }, 450);
      } else {
        // NO MATCH - Flip back gently after small pause
        setTimeout(() => {
          playGentleBoop();
          newCards[firstIdx] = { ...card1, isFlipped: false };
          newCards[secondIdx] = { ...card2, isFlipped: false };
          setCards(newCards);
          setFlippedIndices([]);
          setIsProcessing(false);
        }, 950);
      }
    }
  };

  const gameUi = (GAMES_UI[uiLang] || GAMES_UI.ko).memory;
  const subUi = SUBTAB_UI[uiLang] || SUBTAB_UI.ko;

  return (
    <div className="w-full space-y-1 sm:space-y-1.5 max-w-4xl lg:max-w-full mx-auto font-korean-gothic overflow-x-clip">
      {/* Row 5 Sticky Top Bar */}
      {!hideChapterBar && (
        <div className="sticky top-[80px] sm:top-[90px] z-[22] bg-[#F4F5F7]/95 backdrop-blur-md pb-1 w-full">
          <div className="relative w-full max-w-md mx-auto">
            <select
              value={activeChapter}
              onChange={(e) => {
                playCutePop();
                handleChapterChange(Number(e.target.value));
              }}
              className="w-full h-8 sm:h-8.5 pl-3 pr-8 rounded-none bg-white hover:bg-rose-50/80 border border-rose-300 text-rose-950 font-black text-xs sm:text-sm appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-rose-400 font-korean-gothic shadow-none truncate"
              title={subUi.studyControls.unitSelectTitle}
            >
              {CHAPTER_LIST.map((ch) => (
                <option key={ch.ch} value={ch.ch}>
                  {getChapterCircledTitle(ch.ch, lang)}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-rose-600 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      )}

      {/* Main Board Stage - 로즈 파스텔 살롱 카드게임 컨테이너 */}
      <div className="relative bg-gradient-to-b from-[#FFF0F5] via-[#FFF9FB] to-[#FCE9F1] border-2 border-[#F2AEC4] rounded-lg px-2 py-1.5 sm:p-4 shadow-md shadow-[#F2AEC4]/35 flex flex-col font-korean-gothic h-[352px] sm:h-[500px] lg:h-[580px] justify-between gap-1 sm:gap-1.5 overflow-hidden">
        {/* DREAMY STRAWBERRY-CREAM SALON BACKDROP */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none" aria-hidden="true">
          {/* Subtle Pastel Rose Polka & Lace Grid Wallpaper */}
          <svg className="absolute inset-0 w-full h-full opacity-45" preserveAspectRatio="none">
            <defs>
              <pattern id="memoryRoseWallpaper" width="38" height="38" patternUnits="userSpaceOnUse">
                <path d="M 38 0 L 0 0 0 38" fill="none" stroke="#FBCFE8" strokeWidth="0.9" />
                <circle cx="19" cy="19" r="1.5" fill="#F472B6" opacity="0.45" />
              </pattern>
            </defs>
            <rect width="100%" height="80%" fill="url(#memoryRoseWallpaper)" />
          </svg>

          {/* Top Scalloped Strawberry-Pink & Cream Boutique Awning */}
          <svg
            viewBox="0 0 960 42"
            preserveAspectRatio="none"
            className="absolute top-0 inset-x-0 w-full h-5 sm:h-8"
          >
            <defs>
              <linearGradient id="memAwningPink" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F9B8CE" />
                <stop offset="100%" stopColor="#F5C9D9" />
              </linearGradient>
              <linearGradient id="memAwningCream" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFDF9" />
                <stop offset="100%" stopColor="#FFF2F6" />
              </linearGradient>
            </defs>
            {Array.from({ length: 16 }).map((_, i) => {
              const x = i * 60;
              return (
                <path
                  key={i}
                  d={`M ${x} 0 L ${x + 60} 0 L ${x + 60} 21 Q ${x + 30} 40 ${x} 21 Z`}
                  fill={i % 2 === 0 ? 'url(#memAwningPink)' : 'url(#memAwningCream)'}
                  stroke="#F2AEC4"
                  strokeWidth="1.2"
                />
              );
            })}
            <path
              d="M 0 21 Q 30 36 60 21 T 120 21 T 180 21 T 240 21 T 300 21 T 360 21 T 420 21 T 480 21 T 540 21 T 600 21 T 660 21 T 720 21 T 780 21 T 840 21 T 900 21 T 960 21"
              fill="none"
              stroke="#FCD34D"
              strokeWidth="1.6"
              strokeDasharray="3 5"
              opacity="0.8"
            />
          </svg>

          {/* Soft Cream-Rose Card Table Runner at Bottom */}
          <div className="absolute inset-x-0 bottom-0 h-[23%] sm:h-[24%] bg-gradient-to-b from-[#FCE6EE] via-[#F9DCE7] to-[#F5CFE0] border-t-2 border-[#F2AEC4]/80">
            <div className="absolute inset-x-0 top-0 h-2.5 bg-gradient-to-b from-white/75 to-transparent" />
          </div>

          {/* Ambient Twinkling Rose & Gold Sparkles + Side Ribbon Accents */}
          <svg viewBox="0 0 24 24" className="hidden sm:block w-5 h-5 absolute left-[12%] top-[22%] text-pink-300/85" fill="currentColor">
            <path d="M12 2L14.2 9.2L21 12L14.2 14.8L12 22L9.8 14.8L3 12L9.8 9.2L12 2Z" />
          </svg>
          <svg viewBox="0 0 24 24" className="hidden sm:block w-4 h-4 absolute right-[13%] top-[20%] text-amber-300/85" fill="currentColor">
            <path d="M12 2L14.2 9.2L21 12L14.2 14.8L12 22L9.8 14.8L3 12L9.8 9.2L12 2Z" />
          </svg>
          <svg viewBox="0 0 64 64" className="hidden lg:block w-16 h-16 absolute left-7 top-[44%] opacity-75" fill="none">
            <path d="M32 52 C32 52 10 38 10 23 C10 15.5 16 10.5 22.5 10.5 C26.8 10.5 30 13.2 32 16.5 C34 13.2 37.2 10.5 41.5 10.5 C48 10.5 54 15.5 54 23 C54 38 32 52 32 52 Z" fill="#FCE7F3" stroke="#F2AEC4" strokeWidth="2.4" />
            <path d="M32 42 C32 42 18 32.5 18 23.5 C18 19 21.5 16 25.5 16 C28.2 16 30.5 17.8 32 20 C33.5 17.8 35.8 16 38.5 16 C42.5 16 46 19 46 23.5 C46 32.5 32 42 32 42 Z" fill="#FFFFFF" opacity="0.85" />
          </svg>
          <svg viewBox="0 0 64 64" className="hidden lg:block w-16 h-16 absolute right-7 top-[44%] opacity-75" fill="none">
            <path d="M32 52 C32 52 10 38 10 23 C10 15.5 16 10.5 22.5 10.5 C26.8 10.5 30 13.2 32 16.5 C34 13.2 37.2 10.5 41.5 10.5 C48 10.5 54 15.5 54 23 C54 38 32 52 32 52 Z" fill="#FFFBEB" stroke="#FCD34D" strokeWidth="2.4" />
            <path d="M32 18 L35 27 L44 30 L35 33 L32 42 L29 33 L20 30 L29 27 Z" fill="#FDE047" />
          </svg>
        </div>

        <div className="relative z-10 w-full flex-1 lg:flex-none lg:h-[468px] lg:my-auto flex flex-col justify-between gap-1 sm:gap-1.5 pt-2 sm:pt-3 lg:pt-0">
        {/* TOP HEADER: Left instruction, Top-Center Gold Medal Album Icon (No Text), Right instruction */}
        <div className="w-full max-w-[896px] mx-auto grid grid-cols-[1fr_auto_1fr] items-start gap-1.5 sm:gap-4 px-1 pt-0 sm:pt-0.5 shrink-0">
          {/* Left Top: Slightly tilted down-left instruction text */}
          <div className="flex justify-start pt-0.5 sm:pt-1">
            <p className="font-badasseugi text-[11px] sm:text-sm font-bold text-[#5C1732] leading-snug text-left break-keep -rotate-3 origin-center select-none">
              {gameUi.guideLine1}
            </p>
          </div>

          {/* Top Center: Icon-only Gold Medal Badge Album Button */}
          {!hideInlineBadgeButton ? (
            <GameBadgeAlbumButton
              onClick={() => setIsBadgeModalOpen(true)}
              title={gameUi.albumBtn}
            />
          ) : (
            <div />
          )}

          {/* Right Top: Slightly tilted down-right instruction text */}
          <div className="flex justify-end pt-0.5 sm:pt-1">
            <p className="font-badasseugi text-[11px] sm:text-sm font-bold text-[#7A2949] leading-snug text-right break-keep rotate-3 origin-center select-none">
              {gameUi.guideLine2}
            </p>
          </div>
        </div>

        {/* Bonus Mandu Notice (floating text-only so cards never shift vertically) */}
        <AnimatePresence>
          {bonusNotice && (
            <motion.p
              key={bonusNotice.key}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="pointer-events-none absolute top-9 sm:top-14 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap text-center text-xs sm:text-sm font-black text-amber-700 drop-shadow-[0_1px_2px_rgba(255,255,255,0.95)] select-none"
            >
              {bonusNotice.message}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Grid of 8 Cards (4 columns x 2 rows) generously centered */}
        <div className="grid grid-cols-4 gap-1.5 sm:gap-3.5 my-auto justify-center justify-items-center max-w-xl sm:max-w-2xl mx-auto w-full py-0.5">
          {cards.map((card, idx) => {
            const showFace = card.isFlipped || card.isMatched;
            const koLen = card.item.ko.length;
            const nativeText = String((card.item as Record<string, unknown>)[lang] || card.item.en || '');
            const nativeLen = nativeText.length;
            const cardHeightClass = 'max-w-[84px] sm:max-w-[126px] h-[88px] sm:h-[144px]';
            const showSpeakerBtn =
              card.cardRole !== 'image' || card.isMatched;

            return (
              <div
                key={card.instanceId}
                className={`w-full ${cardHeightClass} perspective-[1000px] select-none cursor-pointer group`}
                onClick={() => handleCardClick(idx)}
              >
                <motion.div
                  animate={{ rotateY: showFace ? 180 : 0 }}
                  transition={{ duration: 0.35, ease: 'easeInOut' }}
                  className="relative w-full h-full rounded-xl shadow-[0_4px_10px_rgba(219,112,147,0.22)] transition-transform group-hover:-translate-y-0.5"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* BACK of card (Face Down: Storybook Pastel Rose-Lace Card Frame with Non-Floating Mandu) */}
                  <div
                    className="absolute inset-0 w-full h-full rounded-xl bg-gradient-to-br from-[#FBD4E2] via-[#F2AEC4] to-[#E58FAD] border-2 border-[#E48CA9] flex flex-col items-center justify-center p-1 sm:p-1.5 shadow-inner overflow-hidden"
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(0deg)',
                    }}
                  >
                    {/* Subtle diagonal satin card sheen */}
                    <div className="pointer-events-none absolute -top-6 -left-6 w-20 h-28 rotate-25 bg-white/25 rounded-full" />
                    {/* Inner cream dashed lace frame */}
                    <div className="relative w-full h-full rounded-lg border border-dashed border-white/80 flex flex-col items-center justify-center p-1">
                      <span className="pointer-events-none absolute top-0.5 left-1 text-[7px] sm:text-[9px] text-white/90 leading-none">♥</span>
                      <span className="pointer-events-none absolute top-0.5 right-1 text-[7px] sm:text-[9px] text-amber-100 leading-none">✦</span>
                      <span className="pointer-events-none absolute bottom-0.5 left-1 text-[7px] sm:text-[9px] text-amber-100 leading-none">✦</span>
                      <span className="pointer-events-none absolute bottom-0.5 right-1 text-[7px] sm:text-[9px] text-white/90 leading-none">♥</span>

                      <div className="pointer-events-none w-11 h-11 sm:w-16 sm:h-16 rounded-full bg-white/45 border border-white/75 flex items-center justify-center shadow-2xs">
                        <div className="scale-[0.76] sm:scale-100 flex items-center justify-center">
                          <ManduMascot size="sm" interactive={false} animateFloat={false} />
                        </div>
                      </div>
                      <span className="mt-0.5 sm:mt-1 text-[7.5px] sm:text-[10px] font-black text-white drop-shadow-[0_1px_1px_rgba(122,41,73,0.35)] tracking-wider uppercase">
                        해볼한국어
                      </span>
                    </div>
                  </div>

                  {/* FRONT of card (Face Up: Storybook Cream-White Card with Glossy Trim) */}
                  <div
                    className={`absolute inset-0 w-full h-full rounded-xl p-1 sm:p-1.5 flex flex-col items-center justify-between border-2 sm:border-3 overflow-hidden transition-colors ${
                      card.isMatched
                        ? 'bg-gradient-to-b from-[#FFFDF2] via-[#FFF9EC] to-[#FFF2F6] border-[#FBBF24] shadow-[0_4px_12px_rgba(251,191,36,0.28)]'
                        : card.cardRole === 'word'
                        ? 'bg-gradient-to-b from-white to-[#FFFBEB]/75 border-[#FCD34D] shadow-sm'
                        : 'bg-gradient-to-b from-white to-[#FFF7FA] border-[#F2AEC4] shadow-sm'
                    }`}
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                  >
                    {/* Subtle glossy top edge highlight */}
                    <div className="pointer-events-none absolute inset-x-2 top-0.5 h-1.5 rounded-full bg-white/80" />

                    {/* Top Mini Header */}
                    <div className="relative z-10 w-full flex items-center justify-between shrink-0 gap-0.5">
                      <div className="flex items-center gap-0.5">
                        {card.isMatched ? (
                          <CheckCircle2 className="w-3 h-3 sm:w-4 sm:h-4 text-emerald-500 fill-emerald-100" />
                        ) : card.cardRole === 'image' ? (
                          <span className="px-1 py-0.2 rounded-md bg-rose-100 text-rose-700 text-[7.5px] sm:text-[9px] font-black">
                            {memoryUi.picTag}
                          </span>
                        ) : card.cardRole === 'word' ? (
                          <span className="px-1 py-0.2 rounded-md bg-amber-100 text-amber-800 text-[7.5px] sm:text-[9px] font-black">
                            {memoryUi.hangulTag}
                          </span>
                        ) : (
                          <span className="text-[9px] sm:text-[10px] text-pink-400 font-bold">♥</span>
                        )}
                        {card.hasBonusMandu && card.bonusClaimed && (
                          <span
                            className="px-1 rounded bg-amber-300/90 text-amber-950 text-[7.5px] sm:text-[9px] font-black leading-tight"
                            title={memoryUi.bonusNotice}
                          >
                            🥟-1
                          </span>
                        )}
                      </div>

                      {showSpeakerBtn ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakKorean(card.item.ko, 0.85);
                          }}
                          className="p-0.5 text-rose-500 hover:text-rose-700"
                          title={ctrlUi.replayAudio}
                        >
                          <Volume2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        </button>
                      ) : (
                        <span className="w-3 h-3" />
                      )}
                    </div>

                    {/* Body by cardRole */}
                    {card.cardRole === 'image' ? (
                      <>
                        <div className="my-auto flex items-center justify-center shrink-0 h-7 sm:h-11">
                          <div className="scale-[0.58] sm:scale-[0.92] flex items-center justify-center">
                            <VocabVisual item={card.item} size="md" />
                          </div>
                        </div>
                        <p
                          className={`${
                            nativeLen >= 26
                              ? 'text-[6.5px] sm:text-[9px]'
                              : nativeLen >= 15
                              ? 'text-[7.5px] sm:text-[9.5px]'
                              : nativeLen >= 9
                              ? 'text-[8px] sm:text-[10.5px]'
                              : 'text-[9px] sm:text-[11px]'
                          } text-slate-700 w-full font-bold leading-[1.1] whitespace-normal break-words [overflow-wrap:anywhere] text-center shrink-0 pb-0.5 px-0.5`}
                        >
                          <span className="mr-0.5 inline-block">{getLanguageMeta(lang).flag}</span>
                          <span>{nativeText}</span>
                        </p>
                      </>
                    ) : card.cardRole === 'word' ? (
                      <div className="my-auto text-center w-full min-w-0 px-0.5 flex flex-col items-center justify-center">
                        <p
                          className={`${
                            koLen >= 6
                              ? 'text-[11px] sm:text-base'
                              : koLen >= 4
                              ? 'text-xs sm:text-lg'
                              : 'text-sm sm:text-xl'
                          } font-black text-slate-900 leading-tight break-keep`}
                        >
                          {card.item.ko}
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="my-auto flex items-center justify-center shrink-0 h-6 sm:h-10">
                          <div className="scale-[0.52] sm:scale-[0.86] flex items-center justify-center">
                            <VocabVisual item={card.item} size="md" />
                          </div>
                        </div>
                        <div className="text-center w-full min-w-0 shrink-0 px-0.5">
                          <p
                            className={`${
                              koLen >= 6
                                ? 'text-[9.5px] sm:text-sm'
                                : koLen >= 4
                                ? 'text-[10.5px] sm:text-base'
                                : 'text-[11.5px] sm:text-base'
                            } font-black text-slate-900 leading-[1.1] break-keep`}
                          >
                            {card.item.ko}
                          </p>
                          <p
                            className={`${
                              nativeLen >= 26
                                ? 'text-[6.5px] sm:text-[9px]'
                                : nativeLen >= 15
                                ? 'text-[7.5px] sm:text-[9.5px]'
                                : nativeLen >= 9
                                ? 'text-[8px] sm:text-[10px]'
                                : 'text-[9px] sm:text-[11px]'
                            } text-slate-600 w-full font-bold leading-[1.1] whitespace-normal break-words [overflow-wrap:anywhere] text-center mt-0.5`}
                          >
                            <span className="mr-0.5 inline-block">{getLanguageMeta(lang).flag}</span>
                            <span>{nativeText}</span>
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>

        {/* BOTTOM ROW: Pastel Sticker Album Binder + Glossy Hard / Easy Charm Button */}
        <div className="w-full max-w-2xl mx-auto mt-auto flex items-stretch gap-1.5 sm:gap-2.5 shrink-0 pb-0.5">
          <div className="flex-1 min-w-0 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-white/95 border-2 border-[#F2AEC4] shadow-[0_3px_10px_rgba(219,112,147,0.14)]">
            <div className="flex items-center justify-between gap-2 mb-0.5 sm:mb-1">
              <span className="text-[10px] sm:text-xs font-black text-[#7A2949] flex items-center gap-1">
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-500" />
                <span>{memoryUi.collectedStickers}</span>
              </span>
              {!hideInlineHud && (
                <span className="text-[10px] sm:text-xs font-black text-[#B84A70] tabular-nums">
                  {collectedPairs.length} / {PAIR_COUNT}
                </span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-1 sm:gap-2">
              {Array.from({ length: PAIR_COUNT }, (_, slotIdx) => {
                const collectedItem = collectedPairs[slotIdx];
                if (!collectedItem) {
                  return (
                    <div
                      key={`empty-slot-${slotIdx}`}
                      className="h-6.5 sm:h-9 rounded-lg border-2 border-dashed border-[#F2AEC4] bg-[#FFF5F8]/80 flex items-center justify-center text-xs sm:text-sm font-black text-[#D97A9A] select-none"
                    >
                      ?
                    </div>
                  );
                }
                return (
                  <motion.button
                    key={`collected-${collectedItem.ko}`}
                    type="button"
                    initial={{ scale: 0.45, opacity: 0, y: 12 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                    onClick={() => speakKorean(collectedItem.ko, 0.85)}
                    className="h-6.5 sm:h-9 px-1 rounded-lg border-2 border-[#FBBF24] bg-gradient-to-b from-[#FFFDF2] to-[#FFF2F6] shadow-xs flex items-center justify-center gap-1 cursor-pointer hover:scale-105 active:scale-95 transition-transform overflow-hidden"
                    title={`${collectedItem.ko} (${ctrlUi.replayAudio})`}
                  >
                    <div className="shrink-0 scale-[0.46] sm:scale-[0.62] -mx-2">
                      <VocabVisual item={collectedItem} size="sm" />
                    </div>
                    <span className="text-[9px] sm:text-xs font-black text-slate-800 truncate leading-none">
                      {collectedItem.ko}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playCutePop();
              setMatchMode((prev) => (prev === 'standard' ? 'cross' : 'standard'));
            }}
            className={`shrink-0 w-[62px] sm:w-[90px] rounded-xl border-2 font-black text-xs sm:text-sm flex flex-col items-center justify-center gap-0.5 px-1.5 py-1 cursor-pointer active:translate-y-0.5 transition-all select-none ${
              matchMode === 'standard'
                ? 'bg-gradient-to-b from-[#FAD0DF] to-[#EE9EB9] hover:from-[#F7C2D5] hover:to-[#E78CAA] border-[#D97A9A] text-[#5C1732] shadow-[0_3px_0_#D97A9A]'
                : 'bg-gradient-to-b from-[#FEF08A] to-[#FCD34D] hover:from-[#FDE047] hover:to-[#F5C52F] border-[#D97706] text-[#451A03] shadow-[0_3px_0_#D97706]'
            }`}
            title={matchMode === 'standard' ? memoryUi.hardSub : memoryUi.easySub}
          >
            <span className="leading-none tracking-tight text-sm sm:text-base">
              {matchMode === 'standard' ? 'Hard' : 'Easy'}
            </span>
            <span className="text-[8.5px] sm:text-[10px] font-bold opacity-90 leading-none whitespace-nowrap">
              {matchMode === 'standard' ? memoryUi.hardSub : memoryUi.easySub}
            </span>
          </button>
        </div>
        </div>
      </div>

      {/* CLEAR MEDAL REWARD MODAL */}
      <AnimatePresence>
        {levelUpModal && (() => {
          const medalMeta = getMedalMeta(levelUpModal.tier);
          const curIdx = CHAPTER_LIST.findIndex((c) => c.ch === levelUpModal.clearedChapter);
          const nextCh = CHAPTER_LIST[(curIdx + 1) % CHAPTER_LIST.length];
          const tierLabel =
            levelUpModal.tier === 'gold'
              ? gameUi.goldBadge
              : levelUpModal.tier === 'silver'
              ? gameUi.silverBadge
              : gameUi.bronzeBadge;

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[120] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.85, opacity: 0, y: 18 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="w-full max-w-sm bg-[#FFF5F8] border-3 border-[#F2AEC4] rounded-xl shadow-2xl p-6 text-center space-y-4"
              >
                {/* Circular Medal Frame with Existing Chapter Illustration SVG */}
                <div className="flex flex-col items-center gap-2">
                  <div className="relative">
                    <div
                      className={`w-24 h-24 rounded-full border-4 ${medalMeta.ringClass} ${medalMeta.bgClass} shadow-lg flex items-center justify-center p-2`}
                    >
                      <VocabVisual item={levelUpModal.badgeItem} size="lg" />
                    </div>
                    <span className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-white border border-[#F2AEC4] shadow-sm flex items-center justify-center text-lg">
                      {medalMeta.emoji}
                    </span>
                  </div>

                  <p className={`text-lg sm:text-xl font-black leading-snug break-keep ${medalMeta.badgeTextClass}`}>
                    {medalMeta.emoji} {tierLabel} · {gameUi.earnedAllClear}
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums">
                    {getChapterCircledTitle(levelUpModal.clearedChapter, lang)} · {gameUi.turnsPrefix} {levelUpModal.turns}{gameUi.turnsSuffix}
                  </p>
                  {levelUpModal.newlyUnlockedTrophyMilestone && (() => {
                    const hallUi = (MENU_EXTRAS_UI[uiLang] || MENU_EXTRAS_UI.ko).hallOfFame;
                    return (
                      <p className="text-xs font-black text-amber-800 bg-amber-100 border border-amber-300 px-3 py-1 rounded-md">
                        {hallUi.trophyUnlockedPrefix} ({levelUpModal.newlyUnlockedTrophyMilestone} {hallUi.badgeLabel})
                      </p>
                    );
                  })()}
                </div>

                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      playCutePop();
                      setLevelUpModal(null);
                      handleChapterChange(nextCh.ch);
                    }}
                    className="w-full py-3 bg-[#F2AEC4] hover:bg-[#E794B0] active:scale-95 text-[#5C1732] font-black text-base rounded-none shadow-md cursor-pointer transition-all flex items-center justify-center gap-2"
                  >
                    <span>{gameUi.nextUnitBtn}</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playCutePop();
                      setLevelUpModal(null);
                      setupBoard(matchMode);
                    }}
                    className="w-full py-2.5 bg-white hover:bg-[#FCE4EC] active:scale-95 text-[#7A2949] font-black text-sm rounded-none border border-[#F2AEC4] cursor-pointer transition-all"
                  >
                    {gameUi.retryGoldBtn}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* 🏆 SHARED BADGE COLLECTION & HALL OF FAME MODAL */}
      <GameBadgeAndHallOfFameModal
        isOpen={isBadgeModalOpen}
        onClose={() => setIsBadgeModalOpen(false)}
        initialGame="memory"
        vocabulary={vocabulary}
        uiLang={uiLang}
      />
    </div>
  );
};
