import React, { useState, useMemo, useRef, useEffect, lazy, Suspense } from 'react';
import {
  Lock,
  Unlock,
  ChevronUp,
  ChevronDown,
  SlidersHorizontal,
  Globe,
  X,
} from 'lucide-react';
import { SupportedLanguage, LearningMethod } from '../types';
import { UiLanguage, UI_LANGUAGES, NAV_UI } from '../i18n/uiTranslations';
import { DEFAULT_HANGEUL_GROUP_ID } from '../data/hangeulGroupMeta';
import { VERB_UNIT_META, VerbUnitType } from '../data/verbUnitMeta';
import { PARTICLE_UNIT_META, ParticleUnitId } from '../data/particleUnitMeta';
import type { StudyMode } from '../data/studySheetOptions';
import type { ParticleGameUnitId } from './GamesSection';
import { StudyTabSection } from './StudyTabSection';
import { playCutePop } from '../utils/audio';
import {
  AdminCurriculumConfig,
  AdminTrackId,
  makeUnitKey,
  isUnitLocked,
  toggleUnitLocked,
  setUnitsBulkLocked,
  moveUnitInTrack,
  getOrderedHangeulMeta,
  getOrderedChapterMeta,
  getOrderedVerbMeta,
  getOrderedParticleMeta,
  getCurriculumStats,
} from '../utils/adminCurriculumConfig';

const StudySection = lazy(() =>
  import('./StudySection').then((m) => ({ default: m.StudySection }))
);
const GamesSection = lazy(() =>
  import('./GamesSection').then((m) => ({ default: m.GamesSection }))
);

interface AdminCurriculumWorkspaceProps {
  config: AdminCurriculumConfig;
  onUpdateConfig: (
    updater: AdminCurriculumConfig | ((prev: AdminCurriculumConfig) => AdminCurriculumConfig)
  ) => void;
}

interface BulkGroupDef {
  id: string;
  label: string;
  unitKeys: string[];
}

const getDefaultStudyModeForTrack = (track: AdminTrackId): StudyMode => {
  if (track === 'hangeul') return 'jamo';
  if (track === 'classroom') return 'cards';
  if (track === 'particle') return 'particle';
  return 'words';
};

const TRACK_THEMES: Record<
  AdminTrackId,
  {
    row1Bg: string;
    row1Text: string;
    activeTrackBtn: string;
    inactiveTrackBtn: string;
    methodBar: string;
    methodActive: string;
    methodIdle: string;
    accentBadge: string;
  }
> = {
  hangeul: {
    row1Bg: 'bg-[#FCD34D]',
    row1Text: 'text-[#451A03]',
    activeTrackBtn: 'bg-white/90 text-[#451A03] font-black ring-1 ring-[#451A03]/15 shadow-2xs',
    inactiveTrackBtn: 'text-[#451A03]/80 hover:text-[#451A03] hover:bg-white/45 font-bold',
    methodBar: 'bg-[#FFFBEB] border-[#FCD34D]',
    methodActive: 'bg-[#FCD34D] text-[#451A03] font-black shadow-2xs',
    methodIdle: 'text-[#78350F] hover:text-[#451A03] hover:bg-[#FCD34D]/35 font-bold',
    accentBadge: 'bg-[#FFFBEB] text-[#78350F] border-[#FCD34D]',
  },
  classroom: {
    row1Bg: 'bg-[#F2AEC4]',
    row1Text: 'text-[#5C1732]',
    activeTrackBtn: 'bg-white/90 text-[#5C1732] font-black ring-1 ring-[#5C1732]/15 shadow-2xs',
    inactiveTrackBtn: 'text-[#5C1732]/80 hover:text-[#5C1732] hover:bg-white/45 font-bold',
    methodBar: 'bg-[#FFF5F8] border-[#F2AEC4]',
    methodActive: 'bg-[#F2AEC4] text-[#5C1732] font-black shadow-2xs',
    methodIdle: 'text-[#7A2949] hover:text-[#5C1732] hover:bg-[#F2AEC4]/35 font-bold',
    accentBadge: 'bg-[#FFF5F8] text-[#7A2949] border-[#F2AEC4]',
  },
  verb: {
    row1Bg: 'bg-[#7669A8]',
    row1Text: 'text-white',
    activeTrackBtn: 'bg-[#F5F3FA]/95 text-[#463B74] font-black ring-1 ring-white/50 shadow-2xs',
    inactiveTrackBtn: 'text-white/90 hover:text-white hover:bg-white/15 font-bold',
    methodBar: 'bg-[#F5F3FA] border-[#B3ABD4]',
    methodActive: 'bg-[#B3ABD4] text-[#2E2552] font-black shadow-2xs',
    methodIdle: 'text-[#463B74] hover:text-[#2E2552] hover:bg-[#B3ABD4]/35 font-bold',
    accentBadge: 'bg-[#F5F3FA] text-[#463B74] border-[#B3ABD4]',
  },
  particle: {
    row1Bg: 'bg-[#3E8E7E]',
    row1Text: 'text-white',
    activeTrackBtn: 'bg-[#EFF8F6]/95 text-[#143D35] font-black ring-1 ring-white/50 shadow-2xs',
    inactiveTrackBtn: 'text-white/90 hover:text-white hover:bg-white/15 font-bold',
    methodBar: 'bg-[#EFF8F6] border-[#8BC7BB]',
    methodActive: 'bg-[#8BC7BB] text-[#143D35] font-black shadow-2xs',
    methodIdle: 'text-[#1E5449] hover:text-[#143D35] hover:bg-[#8BC7BB]/35 font-bold',
    accentBadge: 'bg-[#EFF8F6] text-[#1E5449] border-[#8BC7BB]',
  },
};

const SectionFallback: React.FC = () => (
  <div className="w-full py-16 flex flex-col items-center justify-center gap-2.5 text-slate-500">
    <div className="w-7 h-7 rounded-full border-2 border-slate-300 border-t-[#7669A8] animate-spin" />
    <span className="text-xs font-bold font-korean-gothic">불러오는 중...</span>
  </div>
);

export const AdminCurriculumWorkspace: React.FC<AdminCurriculumWorkspaceProps> = ({
  config,
  onUpdateConfig,
}) => {
  // Learner-identical state (all locked units & exam/play tabs unlocked)
  const [activeTrack, setActiveTrack] = useState<AdminTrackId>('verb');
  const [activeMethod, setActiveMethod] = useState<LearningMethod>('flashcard');
  const [uiLang, setUiLang] = useState<UiLanguage>('ko');
  const [translationLang, setTranslationLang] = useState<SupportedLanguage>('en');

  const [selectedHangeulGroupId, setSelectedHangeulGroupId] = useState<string>(
    DEFAULT_HANGEUL_GROUP_ID
  );
  const [selectedChapter, setSelectedChapter] = useState<number>(1);
  const [selectedVerbUnit, setSelectedVerbUnit] = useState<VerbUnitType>('unit10');
  const [selectedParticleUnit, setSelectedParticleUnit] = useState<ParticleUnitId>('unit1');
  const [selectedParticleGameUnit, setSelectedParticleGameUnit] =
    useState<ParticleGameUnitId>('unit1');

  const [activeStudyMode, setActiveStudyMode] = useState<StudyMode>('words');
  const [activeParticleSubMode, setActiveParticleSubMode] = useState<'combination' | 'sentence'>(
    'combination'
  );
  const [worksheetViewMode, setWorksheetViewMode] = useState<'single' | 'continuous'>('single');
  const [savedWords, setSavedWords] = useState<string[]>([]);
  const [showBulkPopover, setShowBulkPopover] = useState(false);

  const bulkPopoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!showBulkPopover) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (bulkPopoverRef.current && !bulkPopoverRef.current.contains(e.target as Node)) {
        setShowBulkPopover(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showBulkPopover]);

  const orderedHangeul = useMemo(() => getOrderedHangeulMeta(config), [config]);
  const orderedChapters = useMemo(() => getOrderedChapterMeta(config), [config]);
  const orderedVerbs = useMemo(() => getOrderedVerbMeta(config), [config]);
  const orderedParticles = useMemo(() => getOrderedParticleMeta(config), [config]);
  const stats = useMemo(() => getCurriculumStats(config), [config]);

  const handleUiLanguageChange = (nextLang: UiLanguage) => {
    setUiLang(nextLang);
    if (nextLang !== 'ko') {
      setTranslationLang(nextLang);
    }
  };

  const handleSelectTrack = (track: AdminTrackId) => {
    playCutePop();
    setActiveTrack(track);
    setActiveStudyMode(getDefaultStudyModeForTrack(track));
    if (track === 'particle') {
      setActiveParticleSubMode('combination');
    }
  };

  const handleSelectMethod = (method: LearningMethod) => {
    playCutePop();
    setActiveMethod(method);
  };

  const handleToggleSave = (ko: string) => {
    setSavedWords((prev) => (prev.includes(ko) ? prev.filter((w) => w !== ko) : [...prev, ko]));
  };

  // Current unit info for the slim admin lock/order bar
  const currentUnitMeta = useMemo(() => {
    if (activeTrack === 'hangeul') {
      const idx = orderedHangeul.findIndex((g) => g.id === selectedHangeulGroupId);
      const item = orderedHangeul[idx >= 0 ? idx : 0];
      return {
        id: item.id as string | number,
        title: item.titleKo,
        orderIndex: idx >= 0 ? idx : 0,
        total: orderedHangeul.length,
      };
    }
    if (activeTrack === 'classroom') {
      const idx = orderedChapters.findIndex((c) => c.ch === selectedChapter);
      const item = orderedChapters[idx >= 0 ? idx : 0];
      return {
        id: item.ch as string | number,
        title: item.circledTitle,
        orderIndex: idx >= 0 ? idx : 0,
        total: orderedChapters.length,
      };
    }
    if (activeTrack === 'verb') {
      const idx = orderedVerbs.findIndex((v) => v.id === selectedVerbUnit);
      const item = orderedVerbs[idx >= 0 ? idx : 0];
      return {
        id: item.id as string | number,
        title: item.label,
        orderIndex: idx >= 0 ? idx : 0,
        total: orderedVerbs.length,
      };
    }
    const idx = orderedParticles.findIndex((p) => p.id === selectedParticleUnit);
    const item = orderedParticles[idx >= 0 ? idx : 0];
    return {
      id: item.id as string | number,
      title: `${item.circled} ${item.title}`,
      orderIndex: idx >= 0 ? idx : 0,
      total: orderedParticles.length,
    };
  }, [
    activeTrack,
    orderedHangeul,
    orderedChapters,
    orderedVerbs,
    orderedParticles,
    selectedHangeulGroupId,
    selectedChapter,
    selectedVerbUnit,
    selectedParticleUnit,
  ]);

  const currentUnitLocked = isUnitLocked(config, activeTrack, currentUnitMeta.id);

  // Bulk group presets for the current track
  const bulkGroups = useMemo<BulkGroupDef[]>(() => {
    if (activeTrack === 'hangeul') {
      return [
        {
          id: 'h-all',
          label: '한글 전체 (12)',
          unitKeys: orderedHangeul.map((g) => makeUnitKey('hangeul', g.id)),
        },
        {
          id: 'h-jamo',
          label: '자음·모음 (1~4)',
          unitKeys: [
            'basic_consonants',
            'double_consonants',
            'basic_vowels',
            'compound_vowels',
          ].map((id) => makeUnitKey('hangeul', id)),
        },
        {
          id: 'h-basic',
          label: '기본글자 (5~9)',
          unitKeys: [
            'basic_syllables_p1',
            'basic_syllables_p2',
            'basic_syllables_p3',
            'basic_syllables_p4',
            'basic_syllables_p5',
          ].map((id) => makeUnitKey('hangeul', id)),
        },
        {
          id: 'h-batchim',
          label: '받침글자 (10~12)',
          unitKeys: ['batchim_p1', 'batchim_p2', 'batchim_p3'].map((id) =>
            makeUnitKey('hangeul', id)
          ),
        },
      ];
    }

    if (activeTrack === 'classroom') {
      return [
        {
          id: 'c-all',
          label: '교실한국어 전체 (30)',
          unitKeys: orderedChapters.map((c) => makeUnitKey('classroom', c.ch)),
        },
        {
          id: 'c-1',
          label: '기초 생활 (1~10단원)',
          unitKeys: Array.from({ length: 10 }, (_, i) => makeUnitKey('classroom', i + 1)),
        },
        {
          id: 'c-2',
          label: '교과·학교 (11~20단원)',
          unitKeys: Array.from({ length: 10 }, (_, i) => makeUnitKey('classroom', i + 11)),
        },
        {
          id: 'c-3',
          label: '확장·표현 (21~30단원)',
          unitKeys: Array.from({ length: 10 }, (_, i) => makeUnitKey('classroom', i + 21)),
        },
      ];
    }

    if (activeTrack === 'verb') {
      return [
        {
          id: 'v-all',
          label: '용언 전체 (30)',
          unitKeys: orderedVerbs.map((v) => makeUnitKey('verb', v.id)),
        },
        {
          id: 'v-1',
          label: '현재·과거 (1~10단원)',
          unitKeys: Array.from({ length: 10 }, (_, i) => makeUnitKey('verb', `unit${i + 1}`)),
        },
        {
          id: 'v-2',
          label: '부정·요청·미래 (11~20단원)',
          unitKeys: Array.from({ length: 10 }, (_, i) => makeUnitKey('verb', `unit${i + 11}`)),
        },
        {
          id: 'v-3',
          label: '연결·고급 (21~30단원)',
          unitKeys: Array.from({ length: 10 }, (_, i) => makeUnitKey('verb', `unit${i + 21}`)),
        },
      ];
    }

    const combKeys = orderedParticles
      .filter((p) => p.layoutType === 'cols5')
      .map((p) => makeUnitKey('particle', p.id));
    const sentKeys = orderedParticles
      .filter((p) => p.layoutType === 'rows5')
      .map((p) => makeUnitKey('particle', p.id));

    return [
      {
        id: 'p-all',
        label: '조사 전체 (30)',
        unitKeys: orderedParticles.map((p) => makeUnitKey('particle', p.id)),
      },
      { id: 'p-comb', label: `조사 결합 (${combKeys.length})`, unitKeys: combKeys },
      { id: 'p-sent', label: `문장 만들기 (${sentKeys.length})`, unitKeys: sentKeys },
    ];
  }, [activeTrack, orderedHangeul, orderedChapters, orderedVerbs, orderedParticles]);

  const theme = TRACK_THEMES[activeTrack];
  const navUi = NAV_UI[uiLang] || NAV_UI.ko;
  const menuExamLocked = config.lockedMenus['menu:exam'] !== false;
  const menuPlayLocked = config.lockedMenus['menu:play'] !== false;

  const selectedVerbUnitIndex = VERB_UNIT_META.findIndex((u) => u.id === selectedVerbUnit);
  const selectedParticleUnitIndex = PARTICLE_UNIT_META.findIndex(
    (u) => u.id === selectedParticleUnit
  );

  const trackTabs: { id: AdminTrackId; label: string }[] = [
    { id: 'hangeul', label: navUi.tracks.hangeul },
    { id: 'classroom', label: navUi.tracks.classroom },
    { id: 'verb', label: navUi.tracks.verb },
    { id: 'particle', label: navUi.tracks.particle },
  ];

  const methodTabs: { id: LearningMethod; label: string }[] = [
    { id: 'flashcard', label: navUi.methods.flashcard },
    { id: 'game', label: navUi.methods.games },
    { id: 'worksheet', label: navUi.methods.study },
  ];

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#F4F5F7] text-slate-800 font-korean-gothic">
      {/* Sticky Learner-Identical Track & Method Header + Compact Admin Bar */}
      <div className="sticky top-0 z-[45] bg-[#F4F5F7]/95 backdrop-blur-md pt-2 pb-1.5 px-2 sm:px-4 border-b border-slate-200/80">
        <div className="w-full max-w-[1144px] mx-auto flex flex-col gap-1.5">
          {/* Row 1: Learner-Style Colored Track Bar + Method Pill Tabs + Language Selector */}
          <div className="rounded-xl overflow-hidden border border-slate-200/80 bg-white shadow-xs">
            <div
              className={`px-2.5 sm:px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 transition-colors ${theme.row1Bg} ${theme.row1Text}`}
            >
              {/* 4 Tracks */}
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {trackTabs.map((t) => {
                  const isActive = activeTrack === t.id;
                  const trackLockedCount = stats.byTrack[t.id].locked;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSelectTrack(t.id)}
                      className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-[13.5px] whitespace-nowrap transition-all cursor-pointer inline-flex items-center gap-1 ${
                        isActive ? theme.activeTrackBtn : theme.inactiveTrackBtn
                      }`}
                    >
                      <span>{t.label}</span>
                      {trackLockedCount > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-black px-1 py-0.5 rounded bg-black/10">
                          <Lock className="w-2.5 h-2.5" />
                          {trackLockedCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Right: Method Switcher (PC inline) + Language Selector */}
              <div className="flex items-center gap-2 ml-auto">
                <div
                  className={`hidden sm:inline-flex items-center p-0.5 rounded-lg border ${theme.methodBar}`}
                >
                  {methodTabs.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSelectMethod(m.id)}
                      className={`px-3 py-1 rounded-md text-xs whitespace-nowrap transition-all cursor-pointer ${
                        activeMethod === m.id ? theme.methodActive : theme.methodIdle
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {/* 8-Language Selector */}
                <label className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/90 text-slate-800 border border-black/10 text-xs font-bold shadow-2xs">
                  <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <select
                    value={uiLang}
                    onChange={(e) => handleUiLanguageChange(e.target.value as UiLanguage)}
                    aria-label="언어 선택"
                    className="bg-transparent text-xs font-extrabold text-slate-800 focus:outline-none cursor-pointer"
                  >
                    {UI_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.flag} {l.nativeName}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {/* Mobile Method Switcher (< sm) */}
            <div className="sm:hidden px-2.5 py-1.5 bg-white border-t border-slate-100 flex items-center gap-1">
              {methodTabs.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSelectMethod(m.id)}
                  className={`flex-1 py-1.5 rounded-md text-xs whitespace-nowrap transition-all cursor-pointer ${
                    activeMethod === m.id ? theme.methodActive : theme.methodIdle
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Row 2: Slim Single-Line Admin Lock / Order Strip for Current Unit */}
            <div className="px-2.5 sm:px-4 py-1.5 bg-white border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
              {/* Left: Unlocked Badge + Current Unit Status */}
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-black shrink-0">
                  <Unlock className="w-3 h-3" />
                  전체 해금
                </span>
                <span className="font-black text-slate-800 truncate max-w-[200px] sm:max-w-[360px]">
                  {currentUnitMeta.title}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-black shrink-0 ${
                    currentUnitLocked
                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {currentUnitLocked ? '학습자: 준비중(잠금)' : '학습자: 공개 중'}
                </span>
              </div>

              {/* Right: Current Unit Toggle + Order + Bulk Popover */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    playCutePop();
                    onUpdateConfig((prev) =>
                      toggleUnitLocked(prev, activeTrack, currentUnitMeta.id)
                    );
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11.5px] font-black inline-flex items-center gap-1 border cursor-pointer transition-colors ${
                    currentUnitLocked
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600'
                      : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-300'
                  }`}
                  title="현재 단원의 학습자 공개/잠금 전환"
                >
                  {currentUnitLocked ? (
                    <>
                      <Unlock className="w-3.5 h-3.5" />
                      <span>공개로 전환</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>준비중 잠금</span>
                    </>
                  )}
                </button>

                {/* Unit Order Move ▲ / ▼ */}
                <div className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 overflow-hidden">
                  <button
                    type="button"
                    disabled={currentUnitMeta.orderIndex <= 0}
                    onClick={() => {
                      playCutePop();
                      onUpdateConfig((prev) =>
                        moveUnitInTrack(prev, activeTrack, currentUnitMeta.id, 'up')
                      );
                    }}
                    className="px-1.5 py-1 hover:bg-slate-200/70 disabled:opacity-35 text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                    title="단원 순서 위로 이동"
                    aria-label="단원 순서 위로 이동"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-1.5 text-[10.5px] font-bold text-slate-500 tabular-nums border-x border-slate-200">
                    {currentUnitMeta.orderIndex + 1}/{currentUnitMeta.total}
                  </span>
                  <button
                    type="button"
                    disabled={currentUnitMeta.orderIndex >= currentUnitMeta.total - 1}
                    onClick={() => {
                      playCutePop();
                      onUpdateConfig((prev) =>
                        moveUnitInTrack(prev, activeTrack, currentUnitMeta.id, 'down')
                      );
                    }}
                    className="px-1.5 py-1 hover:bg-slate-200/70 disabled:opacity-35 text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                    title="단원 순서 아래로 이동"
                    aria-label="단원 순서 아래로 이동"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Collapsible Bulk Publish / Lock & Menu Locks Popover */}
                <div className="relative" ref={bulkPopoverRef}>
                  <button
                    type="button"
                    onClick={() => {
                      playCutePop();
                      setShowBulkPopover((prev) => !prev);
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11.5px] font-black inline-flex items-center gap-1 border cursor-pointer transition-colors ${
                      showBulkPopover
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>일괄 관리</span>
                  </button>

                  {showBulkPopover && (
                    <div className="absolute right-0 top-full mt-1.5 w-[310px] sm:w-[340px] rounded-xl bg-white border border-slate-200 shadow-xl p-3 z-[60] space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="text-xs font-black text-slate-800">
                          일괄 공개·잠금 관리 ({stats.published}/{stats.total} 공개)
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowBulkPopover(false)}
                          className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                          aria-label="닫기"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Track Bulk Groups */}
                      <div className="space-y-1.5">
                        {bulkGroups.map((group) => {
                          const lockedCnt = group.unitKeys.filter(
                            (k) => Boolean(config.lockedUnits[k])
                          ).length;
                          const pubCnt = group.unitKeys.length - lockedCnt;
                          return (
                            <div
                              key={group.id}
                              className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-100"
                            >
                              <div className="min-w-0">
                                <div className="text-[11.5px] font-black text-slate-800 truncate">
                                  {group.label}
                                </div>
                                <div className="text-[10px] font-bold text-slate-500">
                                  공개 {pubCnt} · 준비중 {lockedCnt}
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    playCutePop();
                                    onUpdateConfig((prev) =>
                                      setUnitsBulkLocked(prev, group.unitKeys, false)
                                    );
                                  }}
                                  className="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[10.5px] font-black cursor-pointer"
                                >
                                  모두 공개
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    playCutePop();
                                    onUpdateConfig((prev) =>
                                      setUnitsBulkLocked(prev, group.unitKeys, true)
                                    );
                                  }}
                                  className="px-2 py-1 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[10.5px] font-black cursor-pointer"
                                >
                                  모두 잠금
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Exam / Play Menu Locks for Learners */}
                      <div className="pt-2 border-t border-slate-100 space-y-1.5">
                        <div className="text-[11px] font-black text-slate-500">
                          학습자 화면 부록 메뉴 잠금 (관리자 화면은 항상 해금)
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              playCutePop();
                              onUpdateConfig((prev) => ({
                                ...prev,
                                lockedMenus: {
                                  ...prev.lockedMenus,
                                  'menu:exam': !menuExamLocked,
                                },
                              }));
                            }}
                            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                              menuExamLocked
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}
                          >
                            {menuExamLocked ? (
                              <Lock className="w-3 h-3" />
                            ) : (
                              <Unlock className="w-3 h-3" />
                            )}
                            <span>시험: {menuExamLocked ? '잠금' : '공개'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              playCutePop();
                              onUpdateConfig((prev) => ({
                                ...prev,
                                lockedMenus: {
                                  ...prev.lockedMenus,
                                  'menu:play': !menuPlayLocked,
                                },
                              }));
                            }}
                            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                              menuPlayLocked
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}
                          >
                            {menuPlayLocked ? (
                              <Lock className="w-3 h-3" />
                            ) : (
                              <Unlock className="w-3 h-3" />
                            )}
                            <span>놀이: {menuPlayLocked ? '잠금' : '공개'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Learner-Identical Workspace (All Units + Exam/Play Unlocked) */}
      <div className="w-full pt-1 pb-8">
        {activeMethod === 'flashcard' && (
          <StudyTabSection
            activeTrack={activeTrack}
            lang={translationLang}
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
            adminUnlocked={true}
          />
        )}

        {activeMethod === 'game' && (
          <Suspense fallback={<SectionFallback />}>
            <GamesSection
              track={activeTrack}
              lang={translationLang}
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
                if (t === 'hangeul' || t === 'classroom' || t === 'verb' || t === 'particle') {
                  handleSelectTrack(t);
                }
                handleSelectMethod(m);
              }}
              activeMethod={activeMethod}
              onSelectMethod={handleSelectMethod}
              adminUnlocked={true}
            />
          </Suspense>
        )}

        {activeMethod === 'worksheet' && (
          <Suspense fallback={<SectionFallback />}>
            <StudySection
              sectionType={activeTrack}
              lang={translationLang}
              uiLang={uiLang}
              selectedChapter={selectedChapter}
              onSelectChapter={setSelectedChapter}
              selectedHangeulGroupId={selectedHangeulGroupId}
              selectedVerbUnitIndex={selectedVerbUnitIndex >= 0 ? selectedVerbUnitIndex : 0}
              selectedParticleUnitIndex={
                selectedParticleUnitIndex >= 0 ? selectedParticleUnitIndex : 0
              }
              activeMethod={activeMethod}
              onSelectMethod={handleSelectMethod}
              isTeacherAuthed={true}
              controlledStudyMode={activeStudyMode}
              onStudyModeChange={setActiveStudyMode}
              controlledParticleSubMode={activeParticleSubMode}
              onParticleSubModeChange={setActiveParticleSubMode}
              worksheetViewMode={worksheetViewMode}
              onSetWorksheetViewMode={setWorksheetViewMode}
              onToggleContinuous={() =>
                setWorksheetViewMode((prev) => (prev === 'single' ? 'continuous' : 'single'))
              }
              blogBundleUrl={config.blogBundleUrl}
            />
          </Suspense>
        )}
      </div>
    </div>
  );
};
