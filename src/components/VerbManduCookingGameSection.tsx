import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  RefreshCw,
  ArrowRight,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { SupportedLanguage } from '../types';
import { UiLanguage, GAMES_UI, MENU_EXTRAS_UI } from '../i18n/uiTranslations';
import { CONTROL_BAR_UI, GAME_EXTRAS_UI, translateVerbCueBadge } from '../i18n/extraUiTranslations';
import {
  VERB_UNIT_META,
  VERB_CARDS_BY_UNIT,
  VerbUnitType,
  VerbCardItem,
} from './VerbConjugationSection';
import { buildVerbEndingQuestion, VerbEndingQuestion } from '../utils/verbConjugationUtils';
import {
  speakKorean,
  playCutePop,
  playSuccessChime,
  playApplauseFanfare,
  playBeethovenFateMemeSound,
} from '../utils/audio';
import {
  ManduBadgeTier,
  ManduBadgeGraphic,
  GameBadgeAlbumButton,
  GameBadgeAndHallOfFameModal,
  recordManduBadgeClear,
} from '../utils/gameBadges';

interface VerbManduCookingGameSectionProps {
  lang: SupportedLanguage;
  uiLang?: UiLanguage;
  selectedUnit?: VerbUnitType;
  onSelectUnit?: (unit: VerbUnitType) => void;
  hideUnitBar?: boolean;
  hideInlineBadgeButton?: boolean;
  hideInlineHud?: boolean;
  externalRestartTrigger?: number;
  onHudChange?: (hud: { current: number; total: number; score: number }) => void;
}

type ManduExpression = 'idle' | 'happy' | 'fever' | 'wince' | 'burnt';

interface DragState {
  option: string;
  paletteIdx: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  isDragging: boolean;
  isOverTarget: boolean;
}

interface FloatingSlot {
  id: string;
  posClass: string;
  baseRotate: number;
  bobY: number[];
  bobX: number[];
  duration: number;
}

const BEST_SCORE_STORAGE_KEY = 'haebol_mandu_best_score';
const COMPLETED_MANDU_STORAGE_KEY = 'haebol_mandu_completed_count';

const FLOATING_SLOTS: FloatingSlot[] = [
  {
    id: 'sky-1',
    posClass: '-translate-y-0.5 sm:-translate-y-1.5',
    baseRotate: -7,
    bobY: [0, -4, 0, 3, 0],
    bobX: [0, 3, 0, -2, 0],
    duration: 3.6,
  },
  {
    id: 'sky-2',
    posClass: 'translate-y-0.5 sm:translate-y-1.5',
    baseRotate: 5,
    bobY: [0, 4, 0, -3, 0],
    bobX: [0, -3, 0, 2, 0],
    duration: 3.9,
  },
  {
    id: 'sky-3',
    posClass: '-translate-y-0.5 sm:-translate-y-1.5',
    baseRotate: -4,
    bobY: [0, -3, 0, 3, 0],
    bobX: [0, 2, 0, -3, 0],
    duration: 3.8,
  },
  {
    id: 'sky-4',
    posClass: 'translate-y-0.5 sm:translate-y-1.5',
    baseRotate: 7,
    bobY: [0, 3, 0, -4, 0],
    bobX: [0, -2, 0, 3, 0],
    duration: 4.0,
  },
];

const SHAKER_PALETTES = [
  {
    glassTop: '#FFFDF7',
    glassMid: '#FEF3C7',
    glassBot: '#FDE68A',
    stroke: '#A78BFA',
    capTop: '#FDF4FF',
    capBot: '#E9D5FF',
    ribbon: '#F472B6',
    ribbonDark: '#DB2777',
    gem: '#FBBF24',
    labelBg: '#FFFFFF',
    labelBorder: '#E9D5FF',
    accent: '#6B21A8',
  },
  {
    glassTop: '#FFFFFF',
    glassMid: '#F3E8FF',
    glassBot: '#DDD6FE',
    stroke: '#7C3AED',
    capTop: '#F5F3FF',
    capBot: '#C4B5FD',
    ribbon: '#A855F7',
    ribbonDark: '#7E22CE',
    gem: '#F472B6',
    labelBg: '#FFFFFF',
    labelBorder: '#D8B4FE',
    accent: '#581C87',
  },
  {
    glassTop: '#FFFBFD',
    glassMid: '#FCE7F3',
    glassBot: '#FBCFE8',
    stroke: '#DB2777',
    capTop: '#FFF1F2',
    capBot: '#FDA4AF',
    ribbon: '#EC4899',
    ribbonDark: '#BE185D',
    gem: '#FDE047',
    labelBg: '#FFFFFF',
    labelBorder: '#FBCFE8',
    accent: '#9D174D',
  },
  {
    glassTop: '#F8FDFF',
    glassMid: '#E0F2FE',
    glassBot: '#BAE6FD',
    stroke: '#6366F1',
    capTop: '#EFF6FF',
    capBot: '#BFDBFE',
    ribbon: '#818CF8',
    ribbonDark: '#4F46E5',
    gem: '#F9A8D4',
    labelBg: '#FFFFFF',
    labelBorder: '#C7D2FE',
    accent: '#3730A3',
  },
];

const MAX_COOK_STEPS = 5;
const MAX_BURN_STEPS = 3;

function fisherYatesShuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function limitToThreeOptions(q: VerbEndingQuestion): VerbEndingQuestion {
  const distractors = q.options.filter((o) => o !== q.correctOption).slice(0, 2);
  const options = fisherYatesShuffle([q.correctOption, ...distractors]);
  return { ...q, options };
}

function readStoredNumber(key: string): number {
  try {
    if (typeof window === 'undefined') return 0;
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeStoredNumber(key: string, value: number) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(key, String(value));
    }
  } catch {
    // ignore storage errors
  }
}

const ShakerBottleGraphic: React.FC<{
  label: string;
  paletteIdx: number;
  disabled?: boolean;
  isPouring?: boolean;
}> = ({ label, paletteIdx, disabled = false, isPouring = false }) => {
  const pal = SHAKER_PALETTES[paletteIdx % SHAKER_PALETTES.length];
  const gid = `shaker_${paletteIdx}_${label.length}`;
  const isLongLabel = label.length >= 5;
  return (
    <div
      className={`relative flex flex-col items-center select-none ${
        disabled ? 'grayscale opacity-50' : ''
      }`}
    >
      {/* Unified Sculpted Pastel Patisserie Magic-Spice Jar Silhouette */}
      <div className="relative w-[106px] h-[86px] sm:w-[152px] sm:h-[120px] lg:w-[172px] lg:h-[136px] flex items-center justify-center">
        <svg
          viewBox="0 0 132 104"
          className="w-full h-full overflow-visible drop-shadow-[0_6px_12px_rgba(118,105,168,0.22)]"
          fill="none"
        >
          <defs>
            <linearGradient id={`${gid}_cap`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor={pal.capTop} />
              <stop offset="100%" stopColor={pal.capBot} />
            </linearGradient>
            <linearGradient id={`${gid}_glass`} x1="0" y1="0" x2="0.15" y2="1">
              <stop offset="0%" stopColor={pal.glassTop} />
              <stop offset="48%" stopColor={pal.glassMid} />
              <stop offset="100%" stopColor={pal.glassBot} />
            </linearGradient>
            <linearGradient id={`${gid}_powder`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={pal.capBot} stopOpacity="0.45" />
              <stop offset="100%" stopColor={pal.ribbon} stopOpacity="0.32" />
            </linearGradient>
          </defs>

          {/* Soft Ground Reflection Shadow under Jar Feet */}
          <ellipse cx="66" cy="99" rx="38" ry="4" fill={pal.stroke} opacity="0.14" />

          {/* Tiny Gold Princess Crown Collar under Heart Gem */}
          <path
            d="M58 15 L60 10 L66 13 L72 10 L74 15 Z"
            fill="#FDE047"
            stroke="#D97706"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Faceted Crystal Heart Topper */}
          <path
            d="M66 13.5 C66 13.5 58 8.8 58 5.1 C58 2.8 59.9 1.2 62.2 1.2 C63.9 1.2 65.2 2.2 66 3.5 C66.8 2.2 68.1 1.2 69.8 1.2 C72.1 1.2 74 2.8 74 5.1 C74 8.8 66 13.5 66 13.5 Z"
            fill={pal.gem}
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <path d="M61.2 4.8 Q62.8 3.2 64.5 4.4" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" opacity="0.9" />

          {/* Sculpted Fluted Domed Shaker Cap */}
          <path
            d="M42 29 C42 18.5 51.5 13.5 66 13.5 C80.5 13.5 90 18.5 90 29 Z"
            fill={`url(#${gid}_cap)`}
            stroke={pal.stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Glossy curved highlight on dome cap */}
          <path d="M49 22 C51.5 18 55.5 16.5 60 16.2" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
          {/* Cute arched shaker holes */}
          <circle cx="57" cy="22.5" r="1.6" fill={pal.stroke} opacity="0.85" />
          <circle cx="66" cy="20.8" r="1.8" fill={pal.stroke} opacity="0.85" />
          <circle cx="75" cy="22.5" r="1.6" fill={pal.stroke} opacity="0.85" />

          {/* Curved Amphora / Bell-Shaped Glass Bottle Silhouette with Cute Rounded Feet */}
          <path
            d="M41 33 C41 37 37 41 26 46 C14 52 10 64 13 77 C15.5 88 24 95 36 96 C41 96.5 44 98.5 49 98.5 C54 98.5 56 96.5 66 96.5 C76 96.5 78 98.5 83 98.5 C88 98.5 91 96.5 96 96 C108 95 116.5 88 119 77 C122 64 118 52 106 46 C95 41 91 37 91 33 Z"
            fill={`url(#${gid}_glass)`}
            stroke={pal.stroke}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          {/* Sparkling Inner Magic-Seasoning Wave Fill inside Bottom of Glass */}
          <path
            d="M17 75 C32 69 48 79 66 75 C84 71 100 79 115 74 C114 86 105 93 94 94 C78 95 54 95 38 94 C26 93 18 86 17 75 Z"
            fill={`url(#${gid}_powder)`}
          />
          {/* Tiny floating pastel sugar pearls & star sprinkles inside bottom glass */}
          <circle cx="34" cy="87" r="2" fill="#FFFFFF" opacity="0.9" />
          <circle cx="48" cy="90" r="1.6" fill={pal.ribbon} opacity="0.8" />
          <circle cx="66" cy="88.5" r="2.2" fill={pal.gem} opacity="0.9" />
          <circle cx="84" cy="90" r="1.6" fill={pal.ribbon} opacity="0.8" />
          <circle cx="98" cy="87" r="2" fill="#FFFFFF" opacity="0.9" />

          {/* Curved Specular Glass Reflections Hugging Bottle Curve */}
          <path
            d="M27 52 C20 60 19 72 24 82"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinecap="round"
            opacity="0.85"
          />
          <circle cx="29" cy="87" r="2.2" fill="#FFFFFF" opacity="0.8" />
          <path
            d="M107 53 C112 59 113 67 111 74"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.6"
          />

          {/* Pleated Satin Ribbon Neck Collar */}
          <rect
            x="38"
            y="28"
            width="56"
            height="8.5"
            rx="4.25"
            fill={pal.ribbon}
            stroke={pal.stroke}
            strokeWidth="2"
          />
          {/* Flowing Ribbon Bow Tails */}
          <path d="M62 35 L54 45 L60 44 L65 37 Z" fill={pal.ribbonDark} opacity="0.9" />
          <path d="M70 35 L78 45 L72 44 L67 37 Z" fill={pal.ribbonDark} opacity="0.9" />
          {/* Double-Loop Satin Ribbon Bow at Collar */}
          <path
            d="M65 32.5 C56 25.5 47 28 49.5 34 C51.5 38.5 59.5 36 65 33.5 Z"
            fill={pal.ribbon}
            stroke="#FFFFFF"
            strokeWidth="1.4"
          />
          <path
            d="M67 32.5 C76 25.5 85 28 82.5 34 C80.5 38.5 72.5 36 67 33.5 Z"
            fill={pal.ribbon}
            stroke="#FFFFFF"
            strokeWidth="1.4"
          />
          <circle cx="66" cy="33" r="3.6" fill={pal.ribbonDark} stroke="#FFFFFF" strokeWidth="1.4" />

          {/* Scalloped Cream Lace Label Frame Centered on Belly */}
          <rect
            x="23"
            y="49"
            width="86"
            height="33"
            rx="14"
            fill={pal.labelBg}
            stroke={pal.labelBorder}
            strokeWidth="2.4"
          />
          <rect
            x="26.5"
            y="52.5"
            width="79"
            height="26"
            rx="11"
            fill="none"
            stroke={pal.ribbon}
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.45"
          />
        </svg>

        {/* Razor-Sharp High-Contrast Ending Text Centered on Label Plaque */}
        <span
          className={`pointer-events-none absolute inset-x-0 top-[53%] flex items-center justify-center font-black whitespace-nowrap leading-none tracking-tight ${
            isLongLabel
              ? 'text-[13px] sm:text-[17px] lg:text-[19px]'
              : 'text-[15px] sm:text-[20px] lg:text-[22px]'
          } ${disabled ? 'line-through text-slate-400' : ''}`}
          style={{
            color: disabled ? undefined : pal.accent,
          }}
        >
          {label}
        </span>
      </div>

      {isPouring && (
        <div className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 flex items-center gap-1 font-black text-sm animate-bounce">
          <span className="text-pink-400">♥</span>
          <span className="text-amber-400">✦</span>
          <span className="text-purple-400">♥</span>
        </div>
      )}
    </div>
  );
};

export const VerbManduCookingGameSection: React.FC<VerbManduCookingGameSectionProps> = ({
  lang,
  uiLang = 'ko',
  selectedUnit: propUnit,
  onSelectUnit,
  hideInlineBadgeButton = false,
  externalRestartTrigger = 0,
  onHudChange,
}) => {
  const [internalUnit, setInternalUnit] = useState<VerbUnitType>(propUnit || 'unit1');
  const activeUnit = propUnit ?? internalUnit;
  const gameUi = (GAMES_UI[uiLang] || GAMES_UI.ko).mandu;
  const ctrlUi = CONTROL_BAR_UI[uiLang] || CONTROL_BAR_UI.ko;
  const manduUi = (GAME_EXTRAS_UI[uiLang] || GAME_EXTRAS_UI.ko).mandu;

  const currentUnitMeta = useMemo(
    () => VERB_UNIT_META.find((u) => u.id === activeUnit) || VERB_UNIT_META[0],
    [activeUnit]
  );

  const [queue, setQueue] = useState<VerbCardItem[]>([]);
  const [queueIdx, setQueueIdx] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<VerbEndingQuestion | null>(null);
  const [assignedSlots, setAssignedSlots] = useState<FloatingSlot[]>([]);

  const [cookedCount, setCookedCount] = useState(0); // 0..5 total correct answers (does NOT reset on wrong answer)
  const [burnCount, setBurnCount] = useState(0); // 0..3 mistakes
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => readStoredNumber(BEST_SCORE_STORAGE_KEY));
  const [completedMandus, setCompletedMandus] = useState<number>(() =>
    readStoredNumber(COMPLETED_MANDU_STORAGE_KEY)
  );

  const [sessionCookedItems, setSessionCookedItems] = useState<VerbCardItem[]>([]);
  const [wrongAttempts, setWrongAttempts] = useState<string[]>([]);
  const [isAnswered, setIsAnswered] = useState(false);
  const [feedbackState, setFeedbackState] = useState<{
    type: 'correct' | 'wrong';
    text: string;
    points?: number;
    sampleSentence?: string;
    meaning?: string;
    reasonText?: string;
  } | null>(null);

  const [manduStatus, setManduStatus] = useState<'none' | 'cooked' | 'burnt'>('none');
  const [wincePulse, setWincePulse] = useState(false);
  const [happyPulse, setHappyPulse] = useState(false);
  const [dragState, setDragState] = useState<DragState | null>(null);

  const potStageRef = useRef<HTMLDivElement | null>(null);
  const audioTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const winceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const happyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const uidSuffix = useMemo(() => Math.random().toString(36).slice(2, 8), []);

  const [levelUpModal, setLevelUpModal] = useState<{
    clearedUnitId: VerbUnitType;
    cookedItems: VerbCardItem[];
    tier: ManduBadgeTier;
    mistakes: number;
    newlyUnlockedTrophyMilestone: number | null;
  } | null>(null);
  const [isBadgeModalOpen, setIsBadgeModalOpen] = useState(false);

  const isFever = streak >= 2 && manduStatus === 'none';

  const clearAllTimers = useCallback(() => {
    if (audioTimerRef.current) clearTimeout(audioTimerRef.current);
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    if (winceTimerRef.current) clearTimeout(winceTimerRef.current);
    if (happyTimerRef.current) clearTimeout(happyTimerRef.current);
  }, []);

  const lastCardKeyRef = useRef<string | null>(null);

  const pickRandomSlots = useCallback((count: number): FloatingSlot[] => {
    const cornerPool = FLOATING_SLOTS.slice(0, 4);
    if (count <= 4) {
      return fisherYatesShuffle(cornerPool).slice(0, count);
    }
    return fisherYatesShuffle(FLOATING_SLOTS).slice(0, count);
  }, []);

  const buildShuffledDeck = useCallback(
    (unitId: VerbUnitType, excludeFirstKey?: string | null): VerbCardItem[] => {
      const cards = VERB_CARDS_BY_UNIT[unitId] || VERB_CARDS_BY_UNIT.unit1;
      if (cards.length <= 1) return [...cards];

      const deck: VerbCardItem[] = [];
      let prevKey = excludeFirstKey ?? null;
      const targetLength = Math.max(15, cards.length);

      while (deck.length < targetLength) {
        let batch = fisherYatesShuffle(cards);
        if (prevKey && batch[0] && `${batch[0].id}:${batch[0].baseWord}` === prevKey) {
          const swapIdx = batch.findIndex(
            (c) => `${c.id}:${c.baseWord}` !== prevKey
          );
          if (swapIdx > 0) {
            [batch[0], batch[swapIdx]] = [batch[swapIdx], batch[0]];
          }
        }
        deck.push(...batch);
        const last = batch[batch.length - 1];
        prevKey = last ? `${last.id}:${last.baseWord}` : prevKey;
      }

      return deck;
    },
    []
  );

  const startNewMandu = useCallback(
    (unitId: VerbUnitType, resetScoreAndStreak = false) => {
      clearAllTimers();
      const deck = buildShuffledDeck(unitId, lastCardKeyRef.current);

      setQueue(deck);
      setQueueIdx(0);
      setCookedCount(0);
      setBurnCount(0);
      setManduStatus('none');
      setSessionCookedItems([]);
      setWrongAttempts([]);
      setIsAnswered(false);
      setFeedbackState(null);
      setWincePulse(false);
      setHappyPulse(false);
      setDragState(null);
      setLevelUpModal(null);

      if (resetScoreAndStreak) {
        setStreak(0);
        setScore(0);
      }

      if (deck[0]) {
        lastCardKeyRef.current = `${deck[0].id}:${deck[0].baseWord}`;
        const q = limitToThreeOptions(buildVerbEndingQuestion(unitId, deck[0]));
        setCurrentQuestion(q);
        setAssignedSlots(pickRandomSlots(q.options.length));
        audioTimerRef.current = setTimeout(() => {
          speakKorean(deck[0].baseWord, 0.88);
        }, 240);
      } else {
        setCurrentQuestion(null);
      }
    },
    [buildShuffledDeck, clearAllTimers, pickRandomSlots]
  );

  const prevRestartTriggerRef = useRef(externalRestartTrigger);

  useEffect(() => {
    startNewMandu(activeUnit, false);
    return () => {
      clearAllTimers();
    };
  }, [activeUnit, clearAllTimers, startNewMandu]);

  useEffect(() => {
    if (externalRestartTrigger !== prevRestartTriggerRef.current) {
      prevRestartTriggerRef.current = externalRestartTrigger;
      startNewMandu(activeUnit, true);
    }
  }, [externalRestartTrigger, activeUnit, startNewMandu]);

  useEffect(() => {
    onHudChange?.({ current: cookedCount, total: 5, score });
  }, [cookedCount, score, onHudChange]);

  const loadNextQuestion = useCallback(
    (nextIndex: number, currentQueue: VerbCardItem[]) => {
      let workingQueue = currentQueue;
      let idx = nextIndex;
      if (idx >= workingQueue.length) {
        workingQueue = buildShuffledDeck(activeUnit, lastCardKeyRef.current);
        setQueue(workingQueue);
        idx = 0;
      }
      setQueueIdx(idx);
      const nextCard = workingQueue[idx];
      if (nextCard) {
        lastCardKeyRef.current = `${nextCard.id}:${nextCard.baseWord}`;
        const q = limitToThreeOptions(buildVerbEndingQuestion(activeUnit, nextCard));
        setCurrentQuestion(q);
        setAssignedSlots(pickRandomSlots(q.options.length));
        setWrongAttempts([]);
        setIsAnswered(false);
        setFeedbackState(null);
        audioTimerRef.current = setTimeout(() => {
          speakKorean(nextCard.baseWord, 0.88);
        }, 180);
      }
    },
    [activeUnit, buildShuffledDeck, pickRandomSlots]
  );

  const handleSelectOption = useCallback(
    (option: string) => {
      if (!currentQuestion || isAnswered || manduStatus !== 'none') return;
      if (wrongAttempts.includes(option)) return;

      const currentMeaning =
        currentQuestion.card.meanings[lang] || currentQuestion.card.meanings.en || '';

      if (option === currentQuestion.correctOption) {
        playSuccessChime();
        setIsAnswered(true);

        const nextStreak = streak + 1;
        const pointsEarned = nextStreak >= 3 ? 200 : nextStreak === 2 ? 150 : 100;
        const nextScore = score + pointsEarned;
        const nextCooked = cookedCount + 1;
        const nextSessionItems = [...sessionCookedItems, currentQuestion.card];

        setStreak(nextStreak);
        setScore(nextScore);
        if (nextScore > bestScore) {
          setBestScore(nextScore);
          writeStoredNumber(BEST_SCORE_STORAGE_KEY, nextScore);
        }

        setCookedCount(nextCooked);
        setSessionCookedItems(nextSessionItems);
        setHappyPulse(true);
        if (happyTimerRef.current) clearTimeout(happyTimerRef.current);
        happyTimerRef.current = setTimeout(() => setHappyPulse(false), 1100);

        setFeedbackState({
          type: 'correct',
          text: currentQuestion.card.conjugatedWord,
          points: pointsEarned,
          sampleSentence: currentQuestion.card.sampleSentence,
          meaning: currentMeaning,
        });

        speakKorean(currentQuestion.card.conjugatedWord, 0.88);

        if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
        if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);

        feedbackTimerRef.current = setTimeout(() => {
          setFeedbackState(null);
        }, 1150);

        if (nextCooked >= MAX_COOK_STEPS) {
          advanceTimerRef.current = setTimeout(() => {
            playApplauseFanfare();
            const nextCompleted = completedMandus + 1;
            setCompletedMandus(nextCompleted);
            writeStoredNumber(COMPLETED_MANDU_STORAGE_KEY, nextCompleted);
            const badgeOutcome = recordManduBadgeClear(activeUnit, burnCount);
            setManduStatus('cooked');
            setLevelUpModal({
              clearedUnitId: activeUnit,
              cookedItems: nextSessionItems,
              tier: badgeOutcome.tier,
              mistakes: burnCount,
              newlyUnlockedTrophyMilestone: badgeOutcome.newlyUnlockedTrophyMilestone,
            });
          }, 1400);
        } else {
          advanceTimerRef.current = setTimeout(() => {
            loadNextQuestion(queueIdx + 1, queue);
          }, 1400);
        }
      } else {
        // 틀려도 cookedCount(맞힌 횟수)는 유지! 총 5번 맞히면 완성 (3번 틀리면 타버림)
        playBeethovenFateMemeSound();
        const nextBurn = burnCount + 1;
        setWrongAttempts((prev) => [...prev, option]);
        setStreak(0);
        setBurnCount(nextBurn);
        setWincePulse(true);
        if (winceTimerRef.current) clearTimeout(winceTimerRef.current);
        winceTimerRef.current = setTimeout(() => setWincePulse(false), 820);

        const reasonText =
          uiLang === 'ko'
            ? currentQuestion.optionHints?.[option] ||
              `${gameUi.wrongMsg} (${manduUi.checkRuleFmt(currentUnitMeta.grammar)})`
            : manduUi.checkRuleFmt(currentUnitMeta.grammar);

        setFeedbackState({
          type: 'wrong',
          text: gameUi.wrongMsg,
          reasonText,
        });

        if (nextBurn >= MAX_BURN_STEPS) {
          setIsAnswered(true);
          advanceTimerRef.current = setTimeout(() => {
            setManduStatus('burnt');
          }, 600);
        }
      }
    },
    [
      currentQuestion,
      isAnswered,
      manduStatus,
      wrongAttempts,
      lang,
      uiLang,
      manduUi,
      streak,
      score,
      cookedCount,
      sessionCookedItems,
      bestScore,
      completedMandus,
      activeUnit,
      loadNextQuestion,
      queueIdx,
      queue,
      burnCount,
      gameUi.wrongMsg,
      currentUnitMeta.grammar,
    ]
  );

  // Pointer-based Drag-and-Drop (Works seamlessly on Mobile Touch & Desktop Mouse)
  const checkIsOverPotTarget = (clientX: number, clientY: number): boolean => {
    const el = potStageRef.current;
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    const pad = 26;
    return (
      clientX >= rect.left - pad &&
      clientX <= rect.right + pad &&
      clientY >= rect.top - pad &&
      clientY <= rect.bottom + pad
    );
  };

  useEffect(() => {
    if (!dragState) return;

    const handlePointerMove = (e: PointerEvent) => {
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      const dist = Math.hypot(dx, dy);
      const nowDragging = dragState.isDragging || dist >= 8;
      const overTarget = nowDragging ? checkIsOverPotTarget(e.clientX, e.clientY) : false;

      setDragState((prev) =>
        prev
          ? {
              ...prev,
              x: e.clientX,
              y: e.clientY,
              isDragging: nowDragging,
              isOverTarget: overTarget,
            }
          : null
      );
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      const dist = Math.hypot(dx, dy);
      const isTap = dist < 8;
      const droppedOnTarget = checkIsOverPotTarget(e.clientX, e.clientY);

      const optionToSubmit = dragState.option;
      setDragState(null);

      if (isTap || droppedOnTarget) {
        handleSelectOption(optionToSubmit);
      }
    };

    const handlePointerCancel = () => {
      setDragState(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
    };
  }, [dragState, handleSelectOption]);

  const handleGoToNextUnit = () => {
    playCutePop();
    setLevelUpModal(null);
    const curIdx = VERB_UNIT_META.findIndex((u) => u.id === activeUnit);
    const nextMeta = VERB_UNIT_META[(curIdx + 1) % VERB_UNIT_META.length];
    if (onSelectUnit) onSelectUnit(nextMeta.id);
    else setInternalUnit(nextMeta.id);
  };

  const manduExpression: ManduExpression =
    manduStatus === 'burnt' || burnCount >= MAX_BURN_STEPS
      ? 'burnt'
      : wincePulse
      ? 'wince'
      : isFever
      ? 'fever'
      : happyPulse || manduStatus === 'cooked'
      ? 'happy'
      : 'idle';

  const currentMeaning =
    currentQuestion?.card.meanings[lang] || currentQuestion?.card.meanings.en || '';

  const isManduBurnt = manduStatus === 'burnt' || burnCount >= MAX_BURN_STEPS;
  const burnOpacity =
    burnCount >= MAX_BURN_STEPS ? 1 : burnCount === 2 ? 0.78 : burnCount === 1 ? 0.42 : 0;
  const manduScale =
    manduExpression === 'burnt'
      ? 0.88
      : 0.82 + cookedCount * 0.085 + (isFever ? 0.04 : 0);

  const multiplierLabel = streak >= 3 ? '×2 FEVER' : streak === 2 ? '×1.5 COMBO' : null;

  return (
    <div className="w-full max-w-4xl lg:max-w-full mx-auto font-korean-gothic select-none">
      {/* MAIN LAVENDER PATISSERIE STEAMER KITCHEN STAGE */}
      <div
        className={`relative h-[396px] sm:h-[520px] lg:h-[580px] rounded-lg bg-gradient-to-b from-[#F4EEFF] via-[#FBF7FF] to-[#EFE6FF] ${
          isFever
            ? 'border-pink-400 shadow-[0_10px_28px_rgba(236,72,153,0.18)]'
            : 'border-[#B3ABD4] shadow-md'
        } border-2 px-2 py-1.5 sm:p-3 overflow-hidden flex flex-col items-center justify-between gap-0.5 sm:gap-1 transition-colors duration-300`}
      >
        {/* DREAMY LAVENDER PATISSERIE KITCHEN BACKDROP */}
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden select-none" aria-hidden="true">
          {/* Subtle pastel diamond/tile kitchen wallpaper texture */}
          <svg className="absolute inset-0 w-full h-full opacity-40" preserveAspectRatio="none">
            <defs>
              <pattern id={`kitchenTiles_${uidSuffix}`} width="36" height="36" patternUnits="userSpaceOnUse">
                <path d="M 36 0 L 0 0 0 36" fill="none" stroke="#DDD6FE" strokeWidth="1" />
                <circle cx="18" cy="18" r="1.4" fill="#F5D0FE" />
              </pattern>
            </defs>
            <rect width="100%" height="74%" fill={`url(#kitchenTiles_${uidSuffix})`} />
          </svg>

          {/* Top Scalloped Lavender & Cream Patisserie Awning Canopy */}
          <svg
            viewBox="0 0 960 44"
            preserveAspectRatio="none"
            className="absolute top-0 inset-x-0 w-full h-6 sm:h-9"
          >
            <defs>
              <linearGradient id={`awningA_${uidSuffix}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D8B4FE" />
                <stop offset="100%" stopColor="#C4B5FD" />
              </linearGradient>
              <linearGradient id={`awningB_${uidSuffix}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFDF9" />
                <stop offset="100%" stopColor="#F5EEFF" />
              </linearGradient>
            </defs>
            {Array.from({ length: 16 }).map((_, i) => {
              const x = i * 60;
              const isLilac = i % 2 === 0;
              return (
                <path
                  key={i}
                  d={`M ${x} 0 L ${x + 60} 0 L ${x + 60} 22 Q ${x + 30} 42 ${x} 22 Z`}
                  fill={isLilac ? `url(#awningA_${uidSuffix})` : `url(#awningB_${uidSuffix})`}
                  stroke="#B3ABD4"
                  strokeWidth="1.2"
                />
              );
            })}
            {/* Delicate scalloped pearl garland line */}
            <path
              d="M 0 22 Q 30 38 60 22 T 120 22 T 180 22 T 240 22 T 300 22 T 360 22 T 420 22 T 480 22 T 540 22 T 600 22 T 660 22 T 720 22 T 780 22 T 840 22 T 900 22 T 960 22"
              fill="none"
              stroke="#F9A8D4"
              strokeWidth="1.6"
              strokeDasharray="3 5"
              opacity="0.7"
            />
          </svg>

          {/* Soft Pastel Countertop & Scalloped Lace Counter Edge at Bottom */}
          <div className="absolute inset-x-0 bottom-0 h-[28%] sm:h-[30%] bg-gradient-to-b from-[#EDE4FF] via-[#E5D9FA] to-[#DDD0F7] border-t-2 border-[#C4B5FD]/85">
            {/* Soft countertop shine band */}
            <div className="absolute inset-x-0 top-0 h-3 bg-gradient-to-b from-white/75 to-transparent" />
            {/* Subtle scalloped cream doily arch centered under steamer */}
            <div className="absolute left-1/2 -translate-x-1/2 -top-1 w-[260px] sm:w-[370px] h-6 rounded-b-full bg-white/55 border-b border-x border-[#D8B4FE]/60" />
          </div>

          {/* Ambient Twinkling Kitchen Sparkles (Soft Lavender & Blush) */}
          <svg viewBox="0 0 24 24" className="hidden sm:block w-5 h-5 absolute left-[17%] top-[24%] text-pink-300/80" fill="currentColor">
            <path d="M12 2L14.2 9.2L21 12L14.2 14.8L12 22L9.8 14.8L3 12L9.8 9.2L12 2Z" />
          </svg>
          <svg viewBox="0 0 24 24" className="hidden sm:block w-4 h-4 absolute right-[18%] top-[22%] text-purple-300/85" fill="currentColor">
            <path d="M12 2L14.2 9.2L21 12L14.2 14.8L12 22L9.8 14.8L3 12L9.8 9.2L12 2Z" />
          </svg>
          <svg viewBox="0 0 24 24" className="hidden lg:block w-4 h-4 absolute left-[24%] bottom-[34%] text-amber-300/80" fill="currentColor">
            <path d="M12 2L14.2 9.2L21 12L14.2 14.8L12 22L9.8 14.8L3 12L9.8 9.2L12 2Z" />
          </svg>
          <svg viewBox="0 0 24 24" className="hidden lg:block w-5 h-5 absolute right-[23%] bottom-[35%] text-pink-300/75" fill="currentColor">
            <path d="M12 2L14.2 9.2L21 12L14.2 14.8L12 22L9.8 14.8L3 12L9.8 9.2L12 2Z" />
          </svg>

          {/* LEFT KITCHEN PROP: Pastel Ribbon Whisk & Mini Lavender Teapot Shelf */}
          <svg
            viewBox="0 0 92 128"
            className="w-12 h-18 sm:w-20 sm:h-28 lg:w-24 lg:h-34 absolute left-1 sm:left-5 lg:left-10 top-[39%] drop-shadow-[0_4px_8px_rgba(124,58,237,0.12)] opacity-90"
            fill="none"
          >
            {/* Scalloped wall shelf */}
            <rect x="6" y="54" width="76" height="8" rx="4" fill="#FFFFFF" stroke="#C4B5FD" strokeWidth="2" />
            <path d="M14 62 Q24 70 34 62 T54 62 T74 62" fill="#F5EEFF" stroke="#C4B5FD" strokeWidth="1.6" />
            {/* Cute Pastel Lavender Teapot on shelf */}
            <path d="M56 36 C65 36 67 45 60 49" stroke="#A78BFA" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M27 42 C21 40 20 35 24 33" stroke="#A78BFA" strokeWidth="3.2" strokeLinecap="round" />
            <ellipse cx="42" cy="43" rx="15" ry="11.5" fill="#F3E8FF" stroke="#8B5CF6" strokeWidth="2" />
            <path d="M32 34 Q42 29 52 34" fill="#DDD6FE" stroke="#8B5CF6" strokeWidth="1.8" />
            <circle cx="42" cy="29" r="3.2" fill="#F9A8D4" stroke="#8B5CF6" strokeWidth="1.6" />
            {/* Tiny heart on teapot */}
            <path d="M42 47 C42 47 37 43.8 37 41.5 C37 40 38.2 39 39.6 39 C40.7 39 41.5 39.6 42 40.5 C42.5 39.6 43.3 39 44.4 39 C45.8 39 47 40 47 41.5 C47 43.8 42 47 42 47 Z" fill="#F472B6" />

            {/* Hanging Pastel Ribbon Whisk below shelf */}
            <g transform="translate(20, 68) rotate(-8)">
              <rect x="13" y="2" width="8" height="22" rx="4" fill="#FCE7F3" stroke="#A78BFA" strokeWidth="2" />
              <circle cx="17" cy="6" r="1.8" fill="#A78BFA" />
              {/* Mini ribbon on handle */}
              <path d="M16 22 C11 19 8 22 10 25 C12 26.5 15 25 16 23.5 Z" fill="#F472B6" />
              <path d="M18 22 C23 19 26 22 24 25 C22 26.5 19 25 18 23.5 Z" fill="#F472B6" />
              <ellipse cx="17" cy="39" rx="10" ry="15" stroke="#A78BFA" strokeWidth="2" fill="#FFFFFF" fillOpacity="0.65" />
              <ellipse cx="17" cy="39" rx="5.5" ry="15" stroke="#C4B5FD" strokeWidth="1.8" />
              <line x1="17" y1="24" x2="17" y2="54" stroke="#C4B5FD" strokeWidth="1.8" />
            </g>
          </svg>

          {/* RIGHT KITCHEN PROP: Pastel Heart Spatula & Sprinkle Sugar Jar */}
          <svg
            viewBox="0 0 92 128"
            className="w-12 h-18 sm:w-20 sm:h-28 lg:w-24 lg:h-34 absolute right-1 sm:right-5 lg:right-10 top-[38%] drop-shadow-[0_4px_8px_rgba(124,58,237,0.12)] opacity-90"
            fill="none"
          >
            {/* Scalloped wall shelf */}
            <rect x="10" y="54" width="76" height="8" rx="4" fill="#FFFFFF" stroke="#C4B5FD" strokeWidth="2" />
            <path d="M18 62 Q28 70 38 62 T58 62 T78 62" fill="#F5EEFF" stroke="#C4B5FD" strokeWidth="1.6" />
            {/* Cute Pastel Glass Sugar/Sprinkle Jar */}
            <rect x="31" y="30" width="28" height="24" rx="8" fill="#FFFDF9" stroke="#A78BFA" strokeWidth="2" />
            <rect x="33" y="25" width="24" height="6" rx="3" fill="#FBCFE8" stroke="#A78BFA" strokeWidth="1.8" />
            <circle cx="45" cy="23" r="2.6" fill="#FDE047" stroke="#A78BFA" strokeWidth="1.5" />
            <circle cx="38" cy="46" r="2" fill="#F472B6" />
            <circle cx="45" cy="48" r="2" fill="#C084FC" />
            <circle cx="52" cy="45" r="2" fill="#FBBF24" />
            <circle cx="41" cy="41" r="1.6" fill="#93C5FD" />
            <circle cx="49" cy="40" r="1.6" fill="#F9A8D4" />

            {/* Hanging Heart Spatula */}
            <g transform="translate(36, 66) rotate(10)">
              <rect x="13" y="2" width="7.5" height="24" rx="3.75" fill="#F3E8FF" stroke="#A78BFA" strokeWidth="2" />
              <circle cx="16.8" cy="6.5" r="1.7" fill="#A78BFA" />
              <path
                d="M6 28 C6 25.5 8 24 10.5 24 H23 C25.5 24 27.5 25.5 27.5 28 L29.5 48 C29.7 51 27.5 53 24.5 53 H9 C6 53 3.8 51 4 48 Z"
                fill="#FFFFFF"
                stroke="#A78BFA"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Heart cutout on spatula */}
              <path d="M16.8 43.5 C16.8 43.5 11.5 40 11.5 37.2 C11.5 35.4 13 34.2 14.5 34.2 C15.6 34.2 16.3 34.9 16.8 35.8 C17.3 34.9 18 34.2 19.1 34.2 C20.6 34.2 22.1 35.4 22.1 37.2 C22.1 40 16.8 43.5 16.8 43.5 Z" fill="#FBCFE8" stroke="#F472B6" strokeWidth="1.2" />
            </g>
          </svg>

          {/* LOWER LEFT CUTE PASTEL LADLE */}
          <svg
            viewBox="0 0 64 96"
            className="hidden sm:block w-11 h-16 lg:w-14 lg:h-20 absolute left-7 lg:left-20 bottom-[16%] -rotate-12 drop-shadow-[0_3px_6px_rgba(124,58,237,0.12)] opacity-90"
            fill="none"
          >
            <rect x="28.5" y="7" width="7" height="52" rx="3.5" fill="#FFFDF9" stroke="#A78BFA" strokeWidth="2" />
            <circle cx="32" cy="12" r="2.2" fill="#F472B6" />
            <ellipse cx="32" cy="69" rx="17" ry="14" fill="#F3E8FF" stroke="#A78BFA" strokeWidth="2.2" />
            <path d="M22 66 C24 72 30 74 38 72" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </div>

        {/* Fever Background Sparkles */}
        {isFever && !isManduBurnt && (
          <div className="pointer-events-none absolute inset-x-0 top-7 sm:top-9 z-20 flex justify-between px-6 text-pink-400/80">
            <Sparkles className="w-5 h-5 animate-pulse" />
            <Sparkles className="w-6 h-6 text-amber-400 animate-bounce" />
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
        )}

        <div className="relative z-20 w-full flex-1 lg:flex-none lg:h-[536px] lg:my-auto flex flex-col items-center justify-between gap-0.5 sm:gap-1 pt-1.5 sm:pt-3 lg:pt-1">
        {/* TOP SYMMETRIC CORNER INSTRUCTIONS + TOP-CENTER BADGE ALBUM BUTTON + RECIPE WORD CUE */}
        <div className="relative z-20 w-full max-w-[896px] mx-auto flex flex-col gap-0.5 sm:gap-1 shrink-0">
          <div className="w-full grid grid-cols-[1fr_auto_1fr] items-start gap-1.5 sm:gap-4 px-1 pt-0 sm:pt-0.5 pb-0">
            <div className="flex justify-start pt-0.5 sm:pt-1">
              <p className="font-badasseugi text-[11px] sm:text-sm font-bold text-[#463B74] leading-snug text-left break-keep -rotate-3 origin-center select-none">
                {gameUi.guideLine1}
                {gameUi.guideLine2 && (
                  <>
                    <br />
                    {gameUi.guideLine2}
                  </>
                )}
              </p>
            </div>

            {!hideInlineBadgeButton ? (
              <GameBadgeAlbumButton
                onClick={() => setIsBadgeModalOpen(true)}
                title={ctrlUi.myAlbum}
              />
            ) : (
              <div />
            )}

            <div className="flex justify-end pt-0.5 sm:pt-1">
              <p className="font-badasseugi text-[11px] sm:text-sm font-bold text-[#5B4B8A] leading-snug text-right break-keep rotate-3 origin-center select-none">
                {gameUi.dragHint}
              </p>
            </div>
          </div>

          {currentQuestion && manduStatus === 'none' ? (
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  playCutePop();
                  speakKorean(currentQuestion.card.baseWord, 0.88);
                }}
                className="bg-white/95 hover:bg-[#FAF5FF] border-2 border-[#C4B5FD] text-[#3B2667] px-2.5 sm:px-3 py-0.5 sm:py-1 text-[11px] sm:text-sm font-black rounded-xl shadow-[0_3px_10px_rgba(124,58,237,0.12)] flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
                title={manduUi.listenBaseTitle}
              >
                <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#F3E8FF] text-[#7C3AED] flex items-center justify-center shrink-0">
                  <Volume2 className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                </span>
                <span>
                  {currentQuestion.card.baseWord} ({currentMeaning})
                </span>
              </button>

              {currentQuestion.cueBadge && (
                <span className="bg-gradient-to-r from-[#F3E8FF] to-[#FCE7F3] border border-[#D8B4FE] text-[#581C87] px-2 sm:px-2.5 py-0.5 sm:py-1 text-[11px] sm:text-xs font-black rounded-xl shadow-2xs">
                  {translateVerbCueBadge(currentQuestion.cueBadge, uiLang)}
                </span>
              )}
            </div>
          ) : (
            <div className="h-2 sm:h-5" />
          )}
        </div>

        {/* FLOATING MAGIC SEASONING SHAKERS ZONE */}
        {currentQuestion && manduStatus === 'none' ? (
          <div className="relative z-20 w-full min-h-[82px] sm:min-h-[118px] lg:min-h-[138px] flex items-center justify-center gap-1 sm:gap-6 lg:gap-8 flex-wrap py-0 px-1">
            {currentQuestion.options.map((opt, idx) => {
              const slot = assignedSlots[idx] || FLOATING_SLOTS[idx % FLOATING_SLOTS.length];
              const isWrong = wrongAttempts.includes(opt);
              const isThisDragging = dragState?.isDragging && dragState.option === opt;

              return (
                <motion.div
                  key={`${currentQuestion.unitId}-${currentQuestion.card.id}-${opt}-${idx}`}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{
                    opacity: isThisDragging ? 0.35 : 1,
                    scale: isThisDragging ? 0.9 : 1,
                    y: isWrong ? 0 : slot.bobY,
                    x: isWrong ? 0 : slot.bobX,
                    rotate: isWrong
                      ? slot.baseRotate
                      : [slot.baseRotate - 3, slot.baseRotate + 3, slot.baseRotate - 3],
                  }}
                  transition={{
                    opacity: { duration: 0.2 },
                    scale: { duration: 0.25 },
                    y: { duration: slot.duration, repeat: Infinity, ease: 'easeInOut' },
                    x: { duration: slot.duration * 1.15, repeat: Infinity, ease: 'easeInOut' },
                    rotate: { duration: slot.duration * 1.3, repeat: Infinity, ease: 'easeInOut' },
                  }}
                  className={slot.posClass}
                >
                  <button
                    type="button"
                    disabled={isWrong || isAnswered}
                    onPointerDown={(e) => {
                      if (isWrong || isAnswered) return;
                      e.preventDefault();
                      setDragState({
                        option: opt,
                        paletteIdx: idx,
                        startX: e.clientX,
                        startY: e.clientY,
                        x: e.clientX,
                        y: e.clientY,
                        isDragging: false,
                        isOverTarget: false,
                      });
                    }}
                    style={{ touchAction: 'none' }}
                    className={`bg-transparent border-0 p-0 focus:outline-none transition-transform ${
                      isWrong
                        ? 'cursor-not-allowed'
                        : 'cursor-grab active:cursor-grabbing hover:scale-110 active:scale-95'
                    }`}
                    title={isWrong ? manduUi.wrongShakerTitle : manduUi.shakerDragFmt(opt)}
                  >
                    <ShakerBottleGraphic
                      label={opt}
                      paletteIdx={idx}
                      disabled={isWrong}
                    />
                  </button>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="h-6 sm:h-12" />
        )}

        {/* CENTER DROP ZONE: Chef-Hat Haebol Mandu + Sculpted Lavender Enamel Cocotte Steamer Pot + Magic Flames */}
        <div className="relative z-20 w-full flex items-end justify-center gap-3 sm:gap-5">
          <div
            ref={potStageRef}
            className={`relative z-20 w-[258px] sm:w-[356px] flex flex-col items-center pt-0 pb-0 transition-transform ${
              dragState?.isDragging && dragState.isOverTarget ? 'scale-[1.03]' : ''
            }`}
          >
            {/* Silky Curling Pastel Steam Ribbons & Heart Puffs (or Burnt Dark Smoke) */}
            <div className="relative h-3.5 sm:h-5.5 w-48 flex justify-around items-end pointer-events-none">
              {isManduBurnt ? (
                [0, 1, 2].map((sIdx) => (
                  <motion.svg
                    key={sIdx}
                    viewBox="0 0 28 28"
                    animate={{ y: [2, -14, -22], opacity: [0.35, 0.85, 0], scale: [0.8, 1.15, 1.3] }}
                    transition={{ duration: 1.4, repeat: Infinity, delay: sIdx * 0.35 }}
                    className="w-5 h-5 sm:w-6 sm:h-6"
                    fill="none"
                  >
                    <circle cx="11" cy="16" r="5.5" fill="#52525B" />
                    <circle cx="17" cy="14" r="6" fill="#3F3F46" />
                    <circle cx="14" cy="11" r="4.5" fill="#71717A" />
                  </motion.svg>
                ))
              ) : burnCount >= 1 && burnCount < MAX_BURN_STEPS ? (
                [0, 1, 2].map((sIdx) => (
                  <motion.svg
                    key={sIdx}
                    viewBox="0 0 24 32"
                    animate={{ y: [4, -12, -20], opacity: [0.25, 0.8, 0] }}
                    transition={{ duration: 1.35, repeat: Infinity, delay: sIdx * 0.32 }}
                    className="w-4 h-6 sm:w-5 sm:h-7"
                    fill="none"
                  >
                    <path
                      d="M12 28 C6 22, 18 16, 11 10 C8 7, 13 4, 14 2"
                      stroke="#A8A29E"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  </motion.svg>
                ))
              ) : (
                <>
                  <motion.svg
                    viewBox="0 0 24 34"
                    animate={{ y: [4, -10, -18], opacity: [0, 0.85, 0] }}
                    transition={{ duration: isFever ? 1.15 : 2.0, repeat: Infinity, delay: 0 }}
                    className="w-4 h-6 sm:w-5 sm:h-7"
                    fill="none"
                  >
                    <path
                      d="M12 30 C6 24, 18 17, 11 10 C8 7, 12 4, 13 2"
                      stroke="#DDD6FE"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </motion.svg>
                  <motion.svg
                    viewBox="0 0 24 24"
                    animate={{ y: [6, -12, -22], opacity: [0, 0.9, 0], scale: [0.7, 1.15, 0.85] }}
                    transition={{ duration: isFever ? 1.0 : 1.85, repeat: Infinity, delay: 0.45 }}
                    className="w-4 h-4 sm:w-5 sm:h-5"
                    fill="none"
                  >
                    <path
                      d="M12 20 C12 20 4 14.5 4 9.5 C4 6.5 6.4 4.5 9 4.5 C10.6 4.5 11.5 5.4 12 6.6 C12.5 5.4 13.4 4.5 15 4.5 C17.6 4.5 20 6.5 20 9.5 C20 14.5 12 20 12 20 Z"
                      fill="#F9A8D4"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                  </motion.svg>
                  <motion.svg
                    viewBox="0 0 24 34"
                    animate={{ y: [4, -10, -18], opacity: [0, 0.85, 0] }}
                    transition={{ duration: isFever ? 1.15 : 2.0, repeat: Infinity, delay: 0.9 }}
                    className="w-4 h-6 sm:w-5 sm:h-7"
                    fill="none"
                  >
                    <path
                      d="M12 30 C18 24, 6 17, 13 10 C16 7, 12 4, 11 2"
                      stroke="#FBCFE8"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </motion.svg>
                </>
              )}
            </div>

            {/* GROWING CHEF-HAT HAEBOL MANDU CHARACTER */}
            <motion.div
              animate={{
                scale: manduScale,
                y:
                  manduExpression === 'burnt'
                    ? 4
                    : manduExpression === 'wince'
                    ? [0, -2, 2, -2, 0]
                    : isFever
                    ? [0, -6, 0]
                    : [0, -3, 0],
                rotate:
                  manduExpression === 'wince'
                    ? [-5, 5, -4, 4, 0]
                    : isFever
                    ? [-2, 2, -2]
                    : 0,
              }}
              transition={{
                scale: { type: 'spring', stiffness: 250, damping: 17 },
                y:
                  manduExpression === 'wince'
                    ? { duration: 0.45 }
                    : { duration: isFever ? 0.9 : 2.4, repeat: Infinity, ease: 'easeInOut' },
                rotate: { duration: isFever ? 0.8 : 0.45, repeat: isFever ? Infinity : 0 },
              }}
              className="relative z-20 -mb-6 sm:-mb-8 lg:-mb-9 origin-bottom"
            >
              {/* Soft magical lavender-pink glow behind growing Mandu */}
              {!isManduBurnt && (
                <div
                  className={`pointer-events-none absolute inset-0 -m-2 rounded-full blur-md transition-opacity ${
                    isFever
                      ? 'bg-gradient-to-tr from-pink-300/65 via-purple-200/55 to-amber-200/65 opacity-100'
                      : 'bg-gradient-to-tr from-purple-200/45 via-pink-100/35 to-white/40 opacity-80'
                  }`}
                />
              )}

              <svg
                className="relative z-10 w-20 h-[76px] sm:w-36 sm:h-[134px] lg:w-40 lg:h-[148px] overflow-visible drop-shadow-[0_4px_8px_rgba(118,105,168,0.2)]"
                viewBox="0 0 120 126"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="해볼 만두 파티시에 요리 캐릭터"
              >
                <defs>
                  <radialGradient id={`cleanDough_${uidSuffix}`} cx="44%" cy="36%" r="58%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="58%" stopColor="#FFFDFB" />
                    <stop offset="88%" stopColor="#FAF5FF" />
                    <stop offset="100%" stopColor="#EDE9FE" />
                  </radialGradient>

                  <radialGradient id={`manduSun_${uidSuffix}`} cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFF7A8" />
                    <stop offset="55%" stopColor="#FBBF24" />
                    <stop offset="100%" stopColor="#D97706" />
                  </radialGradient>
                </defs>

                {/* Cute Mini Patisserie Chef Hat with Lavender Ribbon */}
                <g transform="translate(0, -10)">
                  <path
                    d="M44 28 C38 25 38 14 46 13 C48 6 58 4 64 9 C70 5 79 9 77 17 C83 18 82 27 75 28 Z"
                    fill={isManduBurnt ? '#52525B' : '#FFFFFF'}
                    stroke={isManduBurnt ? '#27272A' : '#A78BFA'}
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  {/* Lavender ribbon band on chef hat */}
                  <rect
                    x="44"
                    y="24"
                    width="32"
                    height="6"
                    rx="3"
                    fill={isManduBurnt ? '#3F3F46' : '#C084FC'}
                    stroke={isManduBurnt ? '#18181B' : '#7C3AED'}
                    strokeWidth="1.6"
                  />
                  {/* Mini pink heart charm on chef hat */}
                  {!isManduBurnt && (
                    <path
                      d="M60 29 C60 29 56.5 26.8 56.5 25 C56.5 23.9 57.4 23 58.4 23 C59.1 23 59.7 23.5 60 24.1 C60.3 23.5 60.9 23 61.6 23 C62.6 23 63.5 23.9 63.5 25 C63.5 26.8 60 29 60 29 Z"
                      fill="#F472B6"
                      stroke="#FFFFFF"
                      strokeWidth="0.9"
                    />
                  )}
                </g>

                {/* Mandu Plump Body */}
                <path
                  d="M60 24C42 24 24 36 19 57C14 76 22 98 42 105C54 109 72 109 86 103C102 96 108 74 103 56C97 36 78 24 60 24Z"
                  fill={`url(#cleanDough_${uidSuffix})`}
                  stroke="#B3ABD4"
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                />

                {burnCount > 0 && (
                  <path
                    d="M60 24C42 24 24 36 19 57C14 76 22 98 42 105C54 109 72 109 86 103C102 96 108 74 103 56C97 36 78 24 60 24Z"
                    fill={isManduBurnt ? '#18181B' : '#78350F'}
                    opacity={burnOpacity}
                    stroke={isManduBurnt ? '#09090B' : '#5C2D16'}
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                )}

                {isManduBurnt && (
                  <g opacity="0.55">
                    <circle cx="36" cy="46" r="4.5" fill="#09090B" />
                    <circle cx="84" cy="48" r="5" fill="#09090B" />
                    <circle cx="62" cy="94" r="4" fill="#09090B" />
                    <circle cx="44" cy="88" r="3" fill="#27272A" />
                  </g>
                )}

                {/* Iconic Mandu Pleats */}
                <path
                  d="M48 26C44 16 54 14 59 22C63 14 73 16 69 26"
                  stroke={isManduBurnt ? '#09090B' : burnCount >= 1 ? '#5C2D16' : '#A78BFA'}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  fill={isManduBurnt ? '#18181B' : burnCount >= 1 ? '#78350F' : '#FFFFFF'}
                />
                <path d="M38 33C39 24 47 23 51 29" stroke={isManduBurnt ? '#09090B' : burnCount >= 1 ? '#5C2D16' : '#A78BFA'} strokeWidth="2.4" strokeLinecap="round" />
                <path d="M68 29C72 23 80 24 81 33" stroke={isManduBurnt ? '#09090B' : burnCount >= 1 ? '#5C2D16' : '#A78BFA'} strokeWidth="2.4" strokeLinecap="round" />
                <path d="M58 22L60 29" stroke={isManduBurnt ? '#09090B' : burnCount >= 1 ? '#5C2D16' : '#A78BFA'} strokeWidth="2.4" strokeLinecap="round" />

                {/* Rosy Kawaii Blushes */}
                {manduExpression !== 'burnt' && (
                  <>
                    <ellipse cx="37" cy="75" rx="9" ry="5.5" fill="#FB7185" opacity={isFever ? 0.68 : 0.48} />
                    <ellipse cx="85" cy="75" rx="9" ry="5.5" fill="#FB7185" opacity={isFever ? 0.68 : 0.48} />
                  </>
                )}

                {manduExpression === 'burnt' ? (
                  <>
                    <path d="M39 59L49 69 M49 59L39 69" stroke="#FDE68A" strokeWidth="3" strokeLinecap="round" />
                    <path d="M73 59L83 69 M83 59L73 69" stroke="#FDE68A" strokeWidth="3" strokeLinecap="round" />
                    <path d="M48 82Q54 75 60 82Q66 89 72 82" stroke="#FDE68A" strokeWidth="3" strokeLinecap="round" fill="none" />
                  </>
                ) : manduExpression === 'wince' ? (
                  <>
                    <path d="M38 58L48 64L38 69" stroke="#3B2667" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M84 58L74 64L84 69" stroke="#3B2667" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M49 81Q55 74 60 79Q65 74 71 81" stroke="#9F1239" strokeWidth="3" strokeLinecap="round" fill="none" />
                  </>
                ) : manduExpression === 'fever' ? (
                  <>
                    <path d="M37 66C40 56 48 56 51 66" stroke="#3B2667" strokeWidth="3.4" strokeLinecap="round" fill="none" />
                    <path d="M71 66C74 56 82 56 85 66" stroke="#3B2667" strokeWidth="3.4" strokeLinecap="round" fill="none" />
                    <path d="M46 71C46 88 76 88 76 71Z" fill="#9D174D" />
                    <path d="M51 79C56 74 66 74 71 79C66 85 56 85 51 79Z" fill="#FB7185" />
                  </>
                ) : manduExpression === 'happy' ? (
                  <>
                    <path d="M38 65C41 58 47 58 50 65" stroke="#3B2667" strokeWidth="3.2" strokeLinecap="round" fill="none" />
                    <path d="M72 65C75 58 81 58 84 65" stroke="#3B2667" strokeWidth="3.2" strokeLinecap="round" fill="none" />
                    <path d="M50 72C50 86 72 86 72 72Z" fill="#9D174D" />
                    <path d="M54 78C58 74 64 74 68 78C64 82 58 82 54 78Z" fill="#FB7185" />
                  </>
                ) : (
                  <>
                    <ellipse cx="44" cy="63" rx="6" ry="6.7" fill="#3B2667" />
                    <circle cx="41.8" cy="60" r="2.3" fill="#FFFFFF" />
                    <circle cx="46.2" cy="65.5" r="1.2" fill="#FBCFE8" />
                    <ellipse cx="78" cy="63" rx="6" ry="6.7" fill="#3B2667" />
                    <circle cx="75.8" cy="60" r="2.3" fill="#FFFFFF" />
                    <circle cx="80.2" cy="65.5" r="1.2" fill="#FBCFE8" />
                    <path d="M52 72C52 84 70 84 70 72Z" fill="#9D174D" />
                    <path d="M55 77C58 73 64 73 67 77C64 81 58 81 55 77Z" fill="#FB7185" />
                  </>
                )}

                {/* Iconic Little Sun Buddy */}
                <g>
                  <circle cx="26" cy="84" r="10.5" fill={`url(#manduSun_${uidSuffix})`} stroke="#D97706" strokeWidth="1.2" />
                  <circle cx="22.8" cy="82.5" r="1.2" fill="#451A03" />
                  <circle cx="29.2" cy="82.5" r="1.2" fill="#451A03" />
                  <path d="M24 86C25 87.8 27 87.8 28 86" stroke="#451A03" strokeWidth="1.2" strokeLinecap="round" />
                </g>

                {/* Cute Little Mandu Hands */}
                <path
                  d="M32 90C29 91 25 91 23 88C21 85 23 82 26 82C30 82 33 85 35 89Z"
                  fill={isManduBurnt ? '#18181B' : burnCount >= 1 ? '#78350F' : '#FFFFFF'}
                  stroke={isManduBurnt ? '#09090B' : burnCount >= 1 ? '#5C2D16' : '#A78BFA'}
                  strokeWidth="1.8"
                />
                <ellipse
                  cx="94"
                  cy="82"
                  rx="5"
                  ry="6"
                  fill={isManduBurnt ? '#18181B' : burnCount >= 1 ? '#78350F' : '#FFFFFF'}
                  stroke={isManduBurnt ? '#09090B' : burnCount >= 1 ? '#5C2D16' : '#A78BFA'}
                  strokeWidth="1.8"
                />
              </svg>
            </motion.div>

            {/* SCULPTED PASTEL LAVENDER FRENCH COCOTTE & BAMBOO-RIM STEAMER POT */}
            <div className="relative z-10 w-full">
              {/* Sculpted Curved Cocotte Pot Backdrop SVG (Oval Opening Rim, Ribbon-Heart Handles, Curved Belly, Scalloped Feet) */}
              <svg
                viewBox="0 0 380 132"
                preserveAspectRatio="none"
                className="pointer-events-none absolute -inset-x-5 -top-3.5 -bottom-2.5 w-[calc(100%+40px)] h-[calc(100%+24px)] z-0 overflow-visible drop-shadow-[0_10px_18px_rgba(118,105,168,0.22)]"
                fill="none"
              >
                <defs>
                  <linearGradient id={`potBody_${uidSuffix}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="35%" stopColor="#FAF5FF" />
                    <stop offset="78%" stopColor="#E9D5FF" />
                    <stop offset="100%" stopColor="#D8B4FE" />
                  </linearGradient>
                  <linearGradient id={`potRim_${uidSuffix}`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#DDD6FE" />
                    <stop offset="28%" stopColor="#FFFDF9" />
                    <stop offset="50%" stopColor="#FCE7F3" />
                    <stop offset="72%" stopColor="#FFFDF9" />
                    <stop offset="100%" stopColor="#DDD6FE" />
                  </linearGradient>
                  <linearGradient id={`potHandle_${uidSuffix}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FCE7F3" />
                    <stop offset="100%" stopColor="#D8B4FE" />
                  </linearGradient>
                </defs>

                {/* Back Inner Steamer Well Ellipse (so Mandu sits genuinely INSIDE the pot!) */}
                <ellipse
                  cx="190"
                  cy="22"
                  rx="142"
                  ry="14"
                  fill="#EDE9FE"
                  stroke="#9333EA"
                  strokeWidth="2.2"
                  strokeOpacity="0.65"
                />
                {/* Soft Cream Bamboo Steamer Basket Inner Ring */}
                <ellipse
                  cx="190"
                  cy="23"
                  rx="132"
                  ry="10"
                  fill="#FEF9E7"
                  stroke="#F3D08E"
                  strokeWidth="1.8"
                  strokeDasharray="6 4"
                />

                {/* Left Ornate Curved Ribbon-Loop Handle */}
                <path
                  d="M48 36 C18 32, 8 48, 12 64 C16 78, 34 80, 50 74"
                  fill={`url(#potHandle_${uidSuffix})`}
                  stroke="#7C69A8"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M44 46 C26 44, 21 53, 24 61 C26 67, 36 68, 46 65"
                  fill="#F5F3FA"
                  stroke="#B3ABD4"
                  strokeWidth="2"
                />

                {/* Right Ornate Curved Ribbon-Loop Handle */}
                <path
                  d="M332 36 C362 32, 372 48, 368 64 C364 78, 346 80, 330 74"
                  fill={`url(#potHandle_${uidSuffix})`}
                  stroke="#7C69A8"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M336 46 C354 44, 359 53, 356 61 C354 67, 344 68, 334 65"
                  fill="#F5F3FA"
                  stroke="#B3ABD4"
                  strokeWidth="2"
                />

                {/* Cute Scalloped Enamel Pot Feet at Bottom */}
                <path
                  d="M96 116 C96 125 106 128 116 126 C123 125 127 120 128 115 Z"
                  fill="#C4B5FD"
                  stroke="#7C69A8"
                  strokeWidth="2.5"
                />
                <path
                  d="M284 116 C284 125 274 128 264 126 C257 125 253 120 252 115 Z"
                  fill="#C4B5FD"
                  stroke="#7C69A8"
                  strokeWidth="2.5"
                />

                {/* Curved Plump French Cocotte Enamel Belly */}
                <path
                  d="M46 25 C40 62, 46 95, 76 111 C108 124, 272 124, 304 111 C334 95, 340 62, 334 25 Z"
                  fill={`url(#potBody_${uidSuffix})`}
                  stroke="#7C69A8"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />

                {/* Curved Glossy Enamel Highlight Arc on Left Belly */}
                <path
                  d="M62 42 C58 65, 62 86, 76 99"
                  stroke="#FFFFFF"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  opacity="0.88"
                />
                <circle cx="84" cy="105" r="2.8" fill="#FFFFFF" opacity="0.85" />
                <path
                  d="M318 44 C321 63, 319 80, 309 93"
                  stroke="#FFFFFF"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  opacity="0.55"
                />

                {/* Front Scalloped Steamer Collar Lip */}
                <path
                  d="M42 22 C42 32, 108 37, 190 37 C272 37, 338 32, 338 22 C338 28, 338 34, 334 38 C320 46, 260 49, 190 49 C120 49, 60 46, 46 38 C42 34, 42 28, 42 22 Z"
                  fill={`url(#potRim_${uidSuffix})`}
                  stroke="#7C69A8"
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                />

                {/* Delicate Pastel Pink-Gold Heart Medallion Clasp on Front Rim Center */}
                <g transform="translate(190, 41)">
                  <ellipse cx="0" cy="0" rx="14" ry="8" fill="#FFFDF9" stroke="#C084FC" strokeWidth="1.8" />
                  <path
                    d="M0 4.5 C0 4.5 -5.5 1 -5.5 -1.8 C-5.5 -3.6 -4.1 -4.8 -2.5 -4.8 C-1.3 -4.8 -0.4 -4.1 0 -3.2 C0.4 -4.1 1.3 -4.8 2.5 -4.8 C4.1 -4.8 5.5 -3.6 5.5 -1.8 C5.5 1 0 4.5 0 4.5 Z"
                    fill="#F472B6"
                  />
                </g>

                {/* Cute Delicate Scalloped Trim Dots Along Lower Belly Curve */}
                <circle cx="152" cy="112" r="2.2" fill="#F472B6" opacity="0.65" />
                <circle cx="190" cy="114" r="2.6" fill="#FBBF24" opacity="0.8" />
                <circle cx="228" cy="112" r="2.2" fill="#F472B6" opacity="0.65" />
              </svg>

              {/* Interactive Stem + ? Content Layer Sitting Cleanly Inside the Curved Cocotte Pot */}
              <div className="relative z-10 px-4 sm:px-6 pt-5 sm:pt-6 pb-2.5 sm:pb-3.5 flex flex-col items-center justify-center min-h-[58px] sm:min-h-[82px]">
                {currentQuestion && manduStatus === 'none' && (
                  <div className="relative z-10 w-full px-1 py-0.5 flex items-center justify-center gap-1.5 sm:gap-2.5 flex-wrap font-nanum-barun-gothic font-bold">
                    <div className="min-w-[60px] sm:min-w-[84px] h-8.5 sm:h-11 px-2.5 bg-white/95 border-2 border-[#C4B5FD] rounded-xl shadow-[0_2px_6px_rgba(124,58,237,0.12)] flex items-center justify-center text-base sm:text-xl font-black text-[#342B5A] font-nanum-barun-gothic">
                      {currentQuestion.stemDisplay}
                    </div>

                    <span className="text-base sm:text-xl font-black text-[#9333EA] font-nanum-barun-gothic">+</span>

                    <div
                      className={`min-w-[64px] sm:min-w-[90px] h-8.5 sm:h-11 px-2.5 rounded-xl flex items-center justify-center text-sm sm:text-lg font-black font-nanum-barun-gothic transition-all ${
                        feedbackState?.type === 'correct'
                          ? 'bg-emerald-50 border-2 border-emerald-500 text-emerald-700 shadow-2xs'
                          : dragState?.isOverTarget
                          ? 'bg-gradient-to-r from-[#F3E8FF] to-[#FCE7F3] border-2 border-dashed border-[#EC4899] text-[#7E22CE] scale-105 shadow-sm'
                          : 'bg-[#FAF5FF]/95 border-2 border-dashed border-[#B3ABD4] text-[#7669A8]'
                      }`}
                    >
                      {feedbackState?.type === 'correct' ? (
                        <span>{currentQuestion.correctOption}</span>
                      ) : (
                        <span className="text-lg sm:text-2xl">?</span>
                      )}
                    </div>
                  </div>
                )}

                {/* Wrong grammatical explanation inside pot (text-only without box/border) */}
                <AnimatePresence mode="wait">
                  {feedbackState?.type === 'wrong' && manduStatus === 'none' && (
                    <motion.div
                      key={`${feedbackState.text}-${wrongAttempts.length}`}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="relative z-10 mt-1 w-full px-1 text-[10.5px] sm:text-xs font-bold font-nanum-barun-gothic text-center text-rose-700 space-y-0.5"
                    >
                      <div className="flex items-center justify-center gap-1 font-black text-rose-600">
                        <AlertCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                        <span>{manduUi.whyWrong}</span>
                      </div>
                      <p className="leading-snug break-keep text-rose-800 font-bold">
                        {feedbackState.reasonText}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Cooked / Burnt State Overlay inside Pot */}
                {manduStatus === 'cooked' && (
                  <div className="relative z-10 w-full bg-[#FAF5FF]/95 border-2 border-[#C4B5FD] rounded-xl p-2 text-center space-y-1.5">
                    <p className="text-xs sm:text-base font-black text-[#342B5A]">
                      {gameUi.clearBanner}
                    </p>
                    <div className="flex items-center justify-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={handleGoToNextUnit}
                        className="px-2.5 sm:px-3 py-1 sm:py-1.5 bg-[#7669A8] hover:bg-[#625594] text-white text-xs sm:text-sm font-black rounded-lg cursor-pointer flex items-center gap-1"
                      >
                        <span>{gameUi.nextUnitBtn}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          playCutePop();
                          startNewMandu(activeUnit, false);
                        }}
                        className="px-2.5 sm:px-3 py-1 sm:py-1.5 bg-[#FCD34D] hover:bg-[#F5C52F] text-[#451A03] text-xs sm:text-sm font-black rounded-lg cursor-pointer flex items-center gap-1"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>{gameUi.nextManduBtn}</span>
                      </button>
                    </div>
                  </div>
                )}

                {manduStatus === 'burnt' && (
                  <div className="relative z-10 w-full bg-stone-50/95 border-2 border-stone-400 rounded-xl p-2 text-center space-y-1.5 shadow-sm">
                    <p className="text-xs sm:text-base font-black text-stone-800">
                      {gameUi.burntTitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        playCutePop();
                        startNewMandu(activeUnit, false);
                      }}
                      className="px-3 py-1 sm:py-1.5 bg-[#7669A8] hover:bg-[#625594] text-white text-xs sm:text-sm font-black rounded-lg cursor-pointer inline-flex items-center gap-1.5 shadow-sm"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{gameUi.retryManduBtn}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* CUTE PASTEL PATISSERIE MINI-STOVE + STYLIZED MAGIC COOKING FLAMES */}
              <div className="relative mt-0.5 flex flex-col items-center pointer-events-none">
                <div className="flex items-end justify-center gap-2 sm:gap-2.5 h-3.5 sm:h-5 z-10">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <motion.svg
                      key={idx}
                      viewBox="0 0 20 26"
                      animate={{
                        y: isFever ? [0, -4, 0] : [0, -2, 0],
                        scale: isFever ? [1.12, 1.32, 1.12] : [0.95, 1.08, 0.95],
                        opacity: isManduBurnt ? 0.3 : 1,
                      }}
                      transition={{
                        duration: isFever ? 0.35 : 0.65,
                        repeat: Infinity,
                        delay: idx * 0.08,
                      }}
                      className="w-3 h-4 sm:w-4.5 sm:h-5.5 overflow-visible"
                      fill="none"
                    >
                      <path
                        d="M10 1 C14 7, 18 11, 17 17 C16.5 22, 13.5 25, 10 25 C6.5 25, 3.5 22, 3 17 C2 11, 6 7, 10 1 Z"
                        fill={isFever ? '#EC4899' : '#FB923C'}
                      />
                      <path
                        d="M10 8 C12.5 12, 14.5 14.5, 14 18.5 C13.5 21.5, 12 23, 10 23 C8 23, 6.5 21.5, 6 18.5 C5.5 14.5, 7.5 12, 10 8 Z"
                        fill={isFever ? '#FDE047' : '#FDE68A'}
                      />
                    </motion.svg>
                  ))}
                </div>
                {/* Pastel Patisserie Cooktop Range Bar with Cute Heart Burner Knobs */}
                <div className="relative w-[88%] h-3 sm:h-4 -mt-0.5 rounded-full bg-gradient-to-r from-[#DDD6FE] via-[#F5EEFF] to-[#DDD6FE] border-2 border-[#A78BFA] shadow-2xs flex items-center justify-between px-3">
                  <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#F472B6] border border-white shadow-2xs" />
                  <span className="w-16 sm:w-24 h-1 rounded-full bg-[#C4B5FD]/80" />
                  <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#F472B6] border border-white shadow-2xs" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* COMPACT BOTTOM AREA INSIDE PLAYBOX: Cute Patisserie Growth & Burn Gauges */}
        <div className="relative z-20 w-full max-w-2xl mx-auto mt-0 sm:mt-0.5 space-y-1 shrink-0">
          <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
            <div className="bg-white/95 border-2 border-[#C4B5FD] rounded-xl px-2.5 sm:px-3 py-1 sm:py-1.5 flex items-center justify-between gap-1.5 sm:gap-2 shadow-[0_2px_8px_rgba(124,58,237,0.08)] tabular-nums">
              <span className="text-[11px] sm:text-xs font-black text-[#463B74] whitespace-nowrap">
                {gameUi.growthLabel} ({cookedCount}/{MAX_COOK_STEPS})
              </span>
              <div className="flex items-center gap-1 sm:gap-1.5 flex-1 justify-end">
                {Array.from({ length: MAX_COOK_STEPS }).map((_, idx) => {
                  const filled = idx < cookedCount;
                  return (
                    <svg
                      key={idx}
                      viewBox="0 0 20 20"
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform ${
                        filled ? 'scale-110' : 'scale-95 opacity-60'
                      }`}
                    >
                      <path
                        d="M10 17 C10 17 2.5 12 2.5 7.4 C2.5 4.8 4.6 3 7 3 C8.4 3 9.4 3.8 10 4.9 C10.6 3.8 11.6 3 13 3 C15.4 3 17.5 4.8 17.5 7.4 C17.5 12 10 17 10 17 Z"
                        fill={filled ? '#A855F7' : '#F3E8FF'}
                        stroke={filled ? '#7E22CE' : '#D8B4FE'}
                        strokeWidth="1.5"
                      />
                    </svg>
                  );
                })}
              </div>
            </div>

            <div className="bg-white/95 border-2 border-[#FBCFE8] rounded-xl px-2.5 sm:px-3 py-1 sm:py-1.5 flex items-center justify-between gap-1.5 sm:gap-2 shadow-[0_2px_8px_rgba(236,72,153,0.08)] tabular-nums">
              <span className="text-[11px] sm:text-xs font-black text-rose-900 whitespace-nowrap">
                {gameUi.burnLabel} ({burnCount}/{MAX_BURN_STEPS})
              </span>
              <div className="flex items-center gap-1 sm:gap-1.5 flex-1 justify-end">
                {Array.from({ length: MAX_BURN_STEPS }).map((_, idx) => {
                  const burned = idx < burnCount;
                  return (
                    <svg
                      key={idx}
                      viewBox="0 0 20 24"
                      className={`w-3.5 h-4 sm:w-4 sm:h-4.5 transition-transform ${
                        burned ? 'scale-110' : 'scale-95 opacity-60'
                      }`}
                    >
                      <path
                        d="M10 2 C13.5 7, 16.5 10.5, 16 15.5 C15.5 19.5, 13 22, 10 22 C7 22, 4.5 19.5, 4 15.5 C3.5 10.5, 6.5 7, 10 2 Z"
                        fill={burned ? '#92400E' : '#FFE4E6'}
                        stroke={burned ? '#451A03' : '#FDA4AF'}
                        strokeWidth="1.5"
                      />
                    </svg>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        </div>

        {/* HEARTSPING-STYLE RADIANT MAGIC DISH CELEBRATION ON CORRECT ANSWER (ZERO CONFETTI) */}
        <AnimatePresence>
          {feedbackState?.type === 'correct' && manduStatus === 'none' && (
            <motion.div
              key={`giant-${feedbackState.text}`}
              initial={{ opacity: 0, scale: 0.45, y: 18 }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
                transition: { type: 'spring', stiffness: 280, damping: 18 },
              }}
              exit={{
                opacity: 0,
                scale: 1.06,
                y: -12,
                transition: { duration: 0.35, ease: 'easeOut' },
              }}
              className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center px-3"
            >
              {/* Soft radiant lavender-pink transformation aura */}
              <motion.div
                initial={{ scale: 0.6, opacity: 0.85 }}
                animate={{ scale: [0.6, 1.25, 1.4], opacity: [0.85, 0.45, 0] }}
                transition={{ duration: 0.65, ease: 'easeOut' }}
                className="pointer-events-none absolute w-56 h-56 sm:w-72 sm:h-72 rounded-full bg-gradient-to-tr from-purple-300/65 via-pink-200/65 to-amber-200/65 blur-xl"
              />

              <div className="relative bg-gradient-to-b from-white via-[#FFFDFB] to-[#FAF5FF] border-3 border-[#C084FC] rounded-2xl shadow-[0_14px_34px_rgba(124,58,237,0.24)] px-6 py-4 sm:px-10 sm:py-5 flex flex-col items-center gap-1.5 max-w-md text-center">
                {/* Tiny faceted heart-gem crown at top edge of card */}
                <svg viewBox="0 0 48 34" className="w-10 h-7 -mt-7 sm:-mt-8 drop-shadow-[0_3px_6px_rgba(236,72,153,0.35)]">
                  <path d="M16 10 L19 3 L24 8 L29 3 L32 10 Z" fill="#FDE047" stroke="#F59E0B" strokeWidth="1.5" strokeLinejoin="round" />
                  <path
                    d="M24 31 C24 31 11 23 11 14.5 C11 10.2 14.4 7.5 18.2 7.5 C20.8 7.5 22.8 9 24 11 C25.2 9 27.2 7.5 29.8 7.5 C33.6 7.5 37 10.2 37 14.5 C37 23 24 31 24 31 Z"
                    fill="#EC4899"
                    stroke="#FFFFFF"
                    strokeWidth="2.2"
                  />
                  <path d="M16.5 13 Q19 10.5 21.8 12.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" />
                </svg>

                <span className="text-3xl sm:text-5xl font-black text-[#4C1D95] font-badasseugi tracking-tight leading-none">
                  {feedbackState.text}
                </span>
                {feedbackState.meaning && (
                  <span className="text-xs sm:text-sm font-bold text-[#6B21A8]/80">
                    ({feedbackState.meaning})
                  </span>
                )}
                {feedbackState.sampleSentence && (
                  <p className="text-xs sm:text-sm font-bold text-[#463B74] break-keep">
                    “{feedbackState.sampleSentence}”
                  </p>
                )}
                {feedbackState.points && (
                  <span className="text-xs sm:text-sm font-black text-pink-600 tabular-nums">
                    {manduUi.ptsPopupFmt(feedbackState.points)}
                  </span>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Tilted Shaker Bottle Following Pointer During Drag */}
      {dragState?.isDragging && (
        <div
          style={{
            position: 'fixed',
            left: dragState.x,
            top: dragState.y,
            transform: dragState.isOverTarget
              ? 'translate(-50%, -65%) rotate(-42deg) scale(1.12)'
              : 'translate(-50%, -65%) rotate(-12deg) scale(1.06)',
            pointerEvents: 'none',
            zIndex: 9999,
            transition: 'transform 120ms ease-out',
          }}
        >
          <ShakerBottleGraphic
            label={dragState.option}
            paletteIdx={dragState.paletteIdx}
            isPouring={dragState.isOverTarget}
          />
        </div>
      )}

      {/* LEVEL-UP CELEBRATION MODAL */}
      <AnimatePresence>
        {levelUpModal && (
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
              className="w-full max-w-md bg-white border-3 border-[#B3ABD4] rounded-xl shadow-2xl p-5 sm:p-6 text-center space-y-4"
            >
              <div className="w-18 h-18 mx-auto rounded-full bg-[#F5F3FA] border-3 border-[#B3ABD4] flex items-center justify-center shadow-xs p-2">
                <ManduBadgeGraphic tier={levelUpModal.tier} className="w-13 h-13" />
              </div>

              <div className="space-y-1">
                <p className="text-xl sm:text-2xl font-black text-[#342B5A]">
                  {gameUi.clearBanner}
                </p>
                <p className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums">
                  {manduUi.badgeEarnedScoreFmt(
                    levelUpModal.tier === 'white'
                      ? manduUi.whiteMandu
                      : levelUpModal.tier === 'beige'
                      ? manduUi.beigeMandu
                      : manduUi.brownMandu,
                    levelUpModal.mistakes,
                    score
                  )}
                </p>
                {levelUpModal.newlyUnlockedTrophyMilestone && (() => {
                  const hallUi = (MENU_EXTRAS_UI[uiLang] || MENU_EXTRAS_UI.ko).hallOfFame;
                  return (
                    <p className="text-xs font-black text-amber-900 bg-amber-100 border border-amber-300 px-3 py-1 rounded-md">
                      {hallUi.trophyUnlockedPrefix} ({levelUpModal.newlyUnlockedTrophyMilestone} {hallUi.badgeLabel})
                    </p>
                  );
                })()}
              </div>

              {levelUpModal.cookedItems.length > 0 && (
                <div className="bg-[#F5F3FA] border border-[#C5BFE0] rounded-lg p-2.5 text-left space-y-1.5">
                  <p className="text-[11px] sm:text-xs font-black text-[#463B74]">
                    {manduUi.completedPatternsFmt(levelUpModal.cookedItems.length)}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {levelUpModal.cookedItems.map((card, idx) => (
                      <span
                        key={`${card.id}-${idx}`}
                        className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-[#C5BFE0] rounded-md text-xs font-bold text-slate-800"
                      >
                        <span className="text-slate-500">{card.baseWord}</span>
                        <span className="text-[#7669A8]">→</span>
                        <span className="text-[#463B74] font-black">
                          {card.conjugatedWord}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleGoToNextUnit}
                  className="w-full py-3 bg-[#7669A8] hover:bg-[#625594] active:scale-95 text-white font-black text-base rounded-md shadow-md cursor-pointer transition-all flex items-center justify-center gap-2"
                >
                  <span>{gameUi.nextUnitBtn}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playCutePop();
                    setLevelUpModal(null);
                    startNewMandu(levelUpModal.clearedUnitId, false);
                  }}
                  className="w-full py-2.5 bg-[#F5F3FA] hover:bg-[#EAE5F5] active:scale-95 text-[#463B74] font-black text-sm rounded-md border border-[#B3ABD4] cursor-pointer transition-all"
                >
                  {gameUi.nextManduBtn}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🏆 SHARED BADGE COLLECTION & HALL OF FAME MODAL */}
      <GameBadgeAndHallOfFameModal
        isOpen={isBadgeModalOpen}
        onClose={() => setIsBadgeModalOpen(false)}
        initialGame="mandu"
        uiLang={uiLang}
      />
    </div>
  );
};
