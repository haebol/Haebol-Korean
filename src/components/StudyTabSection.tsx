import React, { useState, useMemo, useRef, useEffect, lazy, Suspense } from 'react';
import { VocabularyItem, SupportedLanguage, LearningTrack, LearningMethod, SUB_MENU_LABELS } from '../types';
import { UiLanguage, SUBTAB_UI, MENU_EXTRAS_UI } from '../i18n/uiTranslations';
import { CONTROL_BAR_UI } from '../i18n/extraUiTranslations';
import {
  getHangeulGroupTitle,
  formatHangeulCardCount,
  getVerbUnitLabel,
  getParticleUnitLabel,
} from '../i18n/unitTitleTranslations';
import { CHAPTER_META_LIST, getChapterCircledTitle } from '../data/chapterMeta';
import { VerbConjugationSection } from './VerbConjugationSection';
import { VERB_UNIT_META, VerbUnitType } from '../data/verbUnitMeta';
import {
  PARTICLE_UNIT_META as PARTICLE_FLASHCARD_UNIT_META,
  ParticleUnitId as ParticleFlashcardUnitId,
} from '../data/particleUnitMeta';
import { HANGEUL_GROUP_META, DEFAULT_HANGEUL_GROUP_ID } from '../data/hangeulGroupMeta';
import { OverviewGridModal, OverviewCardItem, OverviewThemeColor } from './OverviewGridModal';
import { CompactUnitSelectButton } from './CompactUnitSelectButton';
import {
  DesktopControlBar,
  DESKTOP_CONTROL_BASE_BTN,
  DESKTOP_CONTROL_DISABLED_BTN,
  DESKTOP_CONTROL_TRACK_THEMES,
  resolveBaseTrack,
} from './DesktopControlBar';
import { playCutePop } from '../utils/audio';
import { Lock, Play, Square, BookOpen, PenLine, Languages } from 'lucide-react';
import {
  useAdminCurriculumConfig,
  getOrderedHangeulMeta,
  getOrderedChapterMeta,
  getOrderedVerbMeta,
  getOrderedParticleMeta,
  isUnitLocked,
} from '../utils/adminCurriculumConfig';

const FlashcardSection = lazy(() =>
  import('./FlashcardSection').then((m) => ({ default: m.FlashcardSection }))
);
const ParticleFlashcardSection = lazy(() =>
  import('./ParticleFlashcardSection').then((m) => ({ default: m.ParticleFlashcardSection }))
);
const HangeulStrokeFlashcardSection = lazy(() =>
  import('./HangeulStrokeFlashcardSection').then((m) => ({
    default: m.HangeulStrokeFlashcardSection,
  }))
);

const FlashcardTrackFallback: React.FC<{ label?: string }> = ({ label = 'Loading...' }) => (
  <div className="w-full py-16 flex flex-col items-center justify-center gap-2.5 text-slate-500">
    <div className="w-7 h-7 rounded-full border-2 border-slate-300 border-t-[#3E8E7E] animate-spin" />
    <span className="text-xs font-bold font-korean-gothic">{label}</span>
  </div>
);

interface StudyTabSectionProps {
  activeTrack: LearningTrack;
  vocabulary?: VocabularyItem[];
  lang: SupportedLanguage;
  uiLang?: UiLanguage;
  savedWords: string[];
  onToggleSave: (ko: string) => void;
  selectedChapter?: number;
  onSelectChapter?: (ch: number) => void;
  selectedHangeulGroupId?: string;
  onSelectHangeulGroupId?: (groupId: string) => void;
  selectedVerbUnit?: VerbUnitType;
  onSelectVerbUnit?: (unit: VerbUnitType) => void;
  selectedParticleUnit?: ParticleFlashcardUnitId;
  onSelectParticleUnit?: (unit: ParticleFlashcardUnitId) => void;
  onLanguageChange?: (lang: UiLanguage) => void;
  activeMethod?: LearningMethod;
  onSelectMethod?: (method: LearningMethod) => void;
  isMenuCollapsed?: boolean;
  onToggleContinuous?: () => void;
  onJumpCoverToc?: () => void;
  isFocusMode?: boolean;
  onToggleFocusMode?: () => void;
  adminUnlocked?: boolean;
}

export const StudyTabSection: React.FC<StudyTabSectionProps> = ({
  activeTrack,
  vocabulary,
  lang,
  uiLang = 'ko',
  savedWords,
  onToggleSave,
  selectedChapter = 1,
  onSelectChapter,
  selectedHangeulGroupId: controlledHangeulGroupId,
  onSelectHangeulGroupId,
  selectedVerbUnit: controlledVerbUnit,
  onSelectVerbUnit,
  selectedParticleUnit: controlledParticleUnit,
  onSelectParticleUnit,
  onLanguageChange,
  activeMethod = 'flashcard',
  onSelectMethod,
  isMenuCollapsed = false,
  onToggleContinuous,
  onJumpCoverToc,
  isFocusMode = false,
  onToggleFocusMode,
  adminUnlocked = false,
}) => {
  const [localHangeulGroupId, setLocalHangeulGroupId] = useState<string>(
    DEFAULT_HANGEUL_GROUP_ID
  );
  const [localVerbUnit, setLocalVerbUnit] = useState<VerbUnitType>('unit1');
  const [localParticleUnit, setLocalParticleUnit] = useState<ParticleFlashcardUnitId>('unit1');
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);

  const selectedHangeulGroupId = controlledHangeulGroupId ?? localHangeulGroupId;
  const setSelectedHangeulGroupId = (id: string) => {
    setLocalHangeulGroupId(id);
    onSelectHangeulGroupId?.(id);
  };

  const selectedVerbUnit = controlledVerbUnit ?? localVerbUnit;
  const setSelectedVerbUnit = (unit: VerbUnitType) => {
    setLocalVerbUnit(unit);
    onSelectVerbUnit?.(unit);
  };

  const selectedParticleUnit = controlledParticleUnit ?? localParticleUnit;
  const setSelectedParticleUnit = (unit: ParticleFlashcardUnitId) => {
    setLocalParticleUnit(unit);
    onSelectParticleUnit?.(unit);
  };

  const [adminConfig] = useAdminCurriculumConfig();
  const orderedHangeulMeta = useMemo(() => getOrderedHangeulMeta(adminConfig), [adminConfig]);
  const orderedChapterMeta = useMemo(() => getOrderedChapterMeta(adminConfig), [adminConfig]);
  const orderedVerbMeta = useMemo(() => getOrderedVerbMeta(adminConfig), [adminConfig]);
  const orderedParticleMeta = useMemo(() => getOrderedParticleMeta(adminConfig), [adminConfig]);

  const [particleSubMode, setParticleSubMode] = useState<'combination' | 'sentence'>('combination');

  // External triggers & synced states for Row 3 Flashcard Action Buttons (PC + Mobile)
  const [verbTipTrigger, setVerbTipTrigger] = useState(0);
  const [verbAutoPlayTrigger, setVerbAutoPlayTrigger] = useState(0);
  const [verbActionState, setVerbActionState] = useState({
    showTip: false,
    isAutoPlaying: false,
  });

  const [particleTipTrigger, setParticleTipTrigger] = useState(0);
  const [particleAutoPlayTrigger, setParticleAutoPlayTrigger] = useState(0);
  const [particleActionState, setParticleActionState] = useState({
    showTip: false,
    hasTip: true,
    isAutoPlaying: false,
  });

  const [hangeulStrokeTrigger, setHangeulStrokeTrigger] = useState(0);
  const [hangeulAutoPlayTrigger, setHangeulAutoPlayTrigger] = useState(0);
  const [hangeulActionState, setHangeulActionState] = useState({
    isContinuousPlaying: false,
    isAutoPlaying: false,
    isCombination: false,
  });

  const [classroomMeaningTrigger, setClassroomMeaningTrigger] = useState(0);
  const [classroomAutoPlayTrigger, setClassroomAutoPlayTrigger] = useState(0);
  const [classroomActionState, setClassroomActionState] = useState({
    isExpanded: false,
    isAutoPlaying: false,
  });

  const particleCombinationUnits = orderedParticleMeta;
  const particleSentenceUnits = useMemo(
    () => orderedParticleMeta.filter((u) => u.layoutType === 'rows5'),
    [orderedParticleMeta]
  );

  // If the active unit is marked 준비중, automatically select the first published unit in this track
  useEffect(() => {
    if (adminUnlocked) return;
    if (activeTrack === 'hangeul' && isUnitLocked(adminConfig, 'hangeul', selectedHangeulGroupId)) {
      const firstOpen = orderedHangeulMeta.find((g) => !isUnitLocked(adminConfig, 'hangeul', g.id));
      if (firstOpen) setSelectedHangeulGroupId(firstOpen.id);
    } else if (activeTrack === 'classroom' && isUnitLocked(adminConfig, 'classroom', selectedChapter)) {
      const firstOpen = orderedChapterMeta.find((c) => !isUnitLocked(adminConfig, 'classroom', c.ch));
      if (firstOpen) onSelectChapter?.(firstOpen.ch);
    } else if (activeTrack === 'verb' && isUnitLocked(adminConfig, 'verb', selectedVerbUnit)) {
      const firstOpen = orderedVerbMeta.find((v) => !isUnitLocked(adminConfig, 'verb', v.id));
      if (firstOpen) setSelectedVerbUnit(firstOpen.id);
    } else if (activeTrack === 'particle' && isUnitLocked(adminConfig, 'particle', selectedParticleUnit)) {
      const firstOpen = orderedParticleMeta.find((p) => !isUnitLocked(adminConfig, 'particle', p.id));
      if (firstOpen) setSelectedParticleUnit(firstOpen.id);
    }
  }, [
    adminUnlocked,
    adminConfig,
    activeTrack,
    selectedHangeulGroupId,
    selectedChapter,
    selectedVerbUnit,
    selectedParticleUnit,
    orderedHangeulMeta,
    orderedChapterMeta,
    orderedVerbMeta,
    orderedParticleMeta,
  ]);

  const isActiveUnitLocked =
    !adminUnlocked &&
    ((activeTrack === 'hangeul' && isUnitLocked(adminConfig, 'hangeul', selectedHangeulGroupId)) ||
      (activeTrack === 'classroom' && isUnitLocked(adminConfig, 'classroom', selectedChapter)) ||
      (activeTrack === 'verb' && isUnitLocked(adminConfig, 'verb', selectedVerbUnit)) ||
      (activeTrack === 'particle' && isUnitLocked(adminConfig, 'particle', selectedParticleUnit)));
  const currentParticleMeta = useMemo(
    () => PARTICLE_FLASHCARD_UNIT_META.find((u) => u.id === selectedParticleUnit),
    [selectedParticleUnit]
  );
  const isParticleSentenceMode = particleSubMode === 'sentence';

  const lastSentenceUnitRef = useRef<ParticleFlashcardUnitId>('unit3');

  useEffect(() => {
    if (currentParticleMeta?.layoutType === 'rows5') {
      lastSentenceUnitRef.current = selectedParticleUnit;
    } else if (particleSubMode === 'sentence') {
      setParticleSubMode('combination');
    }
  }, [particleSubMode, currentParticleMeta, selectedParticleUnit]);

  const subLabels = SUB_MENU_LABELS[lang] || SUB_MENU_LABELS.en;
  const tabUi = SUBTAB_UI[uiLang] || SUBTAB_UI.ko;
  const menuExtras = MENU_EXTRAS_UI[uiLang] || MENU_EXTRAS_UI.ko;
  const ctrlUi = CONTROL_BAR_UI[uiLang] || CONTROL_BAR_UI.ko;
  const isKoUi = uiLang === 'ko';

  const overviewConfig = useMemo<{
    title: string;
    subtitle: string;
    accentTheme: OverviewThemeColor;
    items: OverviewCardItem[];
  }>(() => {
    if (activeTrack === 'hangeul') {
      return {
        title: menuExtras.overview.flashcardTitles.hangeul,
        subtitle: menuExtras.overview.defaultSubtitle,
        accentTheme: 'amber',
        items: HANGEUL_GROUP_META.map((group, idx) => ({
          id: group.id,
          targetIdx: idx,
          pageLabel: `${idx + 1} / ${HANGEUL_GROUP_META.length}`,
          title: getHangeulGroupTitle(group.id, uiLang, group.titleKo),
          subtitle: `${formatHangeulCardCount(group.cardCount, uiLang)} · ${group.badge}`,
          previewMain: group.previewChars.join(' '),
          previewSecondary: group.previewSampleWord,
          previewChips: group.previewChars,
          themeColor: 'amber',
          isActive: selectedHangeulGroupId === group.id,
        })),
      };
    }

    if (activeTrack === 'classroom') {
      return {
        title: menuExtras.overview.flashcardTitles.classroom,
        subtitle: menuExtras.overview.defaultSubtitle,
        accentTheme: 'rose',
        items: CHAPTER_META_LIST.map((chObj, idx) => ({
          id: chObj.ch,
          targetIdx: chObj.ch,
          pageLabel: `${idx + 1} / ${CHAPTER_META_LIST.length}`,
          title: getChapterCircledTitle(chObj.ch, lang),
          subtitle: `${chObj.itemCount}`,
          previewMain: chObj.previewWords[0] || chObj.icon,
          previewSecondary: chObj.previewWords[1],
          previewChips: chObj.previewWords,
          themeColor: 'rose',
          isActive: selectedChapter === chObj.ch,
        })),
      };
    }

    if (activeTrack === 'particle') {
      const targetUnits = isParticleSentenceMode ? particleSentenceUnits : particleCombinationUnits;
      return {
        title: isParticleSentenceMode
          ? menuExtras.overview.flashcardTitles.particleSentence
          : menuExtras.overview.flashcardTitles.particle,
        subtitle: menuExtras.overview.defaultSubtitle,
        accentTheme: 'emerald',
        items: targetUnits.map((u, idx) => ({
          id: u.id,
          targetIdx: idx,
          pageLabel: `${idx + 1} / ${targetUnits.length}`,
          title: getParticleUnitLabel(u.id, uiLang, `${u.circled} ${u.title}`),
          subtitle: u.keywords.join(', '),
          previewMain: u.keywords[0] || u.grammar,
          previewSecondary: u.grammar,
          previewChips: u.keywords.slice(0, 3),
          themeColor: 'emerald',
          isActive: selectedParticleUnit === u.id,
        })),
      };
    }

    return {
      title: menuExtras.overview.flashcardTitles.verb,
      subtitle: menuExtras.overview.defaultSubtitle,
      accentTheme: 'purple',
      items: VERB_UNIT_META.map((u, idx) => ({
        id: u.id,
        targetIdx: idx,
        pageLabel: `${idx + 1} / ${VERB_UNIT_META.length}`,
        title: getVerbUnitLabel(u.id, uiLang, `${u.circled} ${u.grammar}`),
        subtitle: u.verbs.join(', '),
        previewMain: u.verbs[0] || u.grammar,
        previewSecondary: u.grammar,
        previewChips: u.verbs.slice(0, 3),
        themeColor: 'purple',
        isActive: selectedVerbUnit === u.id,
      })),
    };
  }, [activeTrack, selectedHangeulGroupId, selectedChapter, selectedVerbUnit, selectedParticleUnit, isParticleSentenceMode, particleSentenceUnits, particleCombinationUnits, vocabulary, lang, uiLang, menuExtras]);

  const handleSelectOverviewItem = (item: OverviewCardItem) => {
    if (activeTrack === 'hangeul') {
      setSelectedHangeulGroupId(String(item.id));
    } else if (activeTrack === 'classroom') {
      onSelectChapter?.(Number(item.id));
    } else if (activeTrack === 'particle') {
      setSelectedParticleUnit(item.id as ParticleFlashcardUnitId);
    } else {
      setSelectedVerbUnit(item.id as VerbUnitType);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const desktopCenterUnitControl = (
    <>
      {activeTrack === 'hangeul' && (
        <CompactUnitSelectButton
          value={selectedHangeulGroupId}
          onChange={(val) => setSelectedHangeulGroupId(String(val))}
          options={orderedHangeulMeta.map((g) => {
            const locked = isUnitLocked(adminConfig, 'hangeul', g.id);
            const baseLabel = `${getHangeulGroupTitle(g.id, uiLang, g.titleKo)} (${formatHangeulCardCount(g.cardCount, uiLang)})`;
            return {
              value: g.id,
              label: adminUnlocked && locked ? `${baseLabel} [${ctrlUi.comingSoon}]` : baseLabel,
              disabled: adminUnlocked ? false : locked,
              lockedLabel: ctrlUi.comingSoon,
            };
          })}
          theme="amber"
          variant="twin"
          title={tabUi.studyControls.unitSelectTitle}
          ariaLabel={tabUi.studyControls.unitSelectTitle}
          align="left"
          uiLang={uiLang}
          className="w-full"
        />
      )}

      {activeTrack === 'classroom' && (
        <CompactUnitSelectButton
          value={selectedChapter}
          onChange={(val) => onSelectChapter?.(Number(val))}
          options={orderedChapterMeta.map((ch) => {
            const locked = isUnitLocked(adminConfig, 'classroom', ch.ch);
            const baseLabel = getChapterCircledTitle(ch.ch, lang);
            return {
              value: ch.ch,
              label: adminUnlocked && locked ? `${baseLabel} [${ctrlUi.comingSoon}]` : baseLabel,
              disabled: adminUnlocked ? false : locked,
              lockedLabel: ctrlUi.comingSoon,
            };
          })}
          theme="rose"
          variant="twin"
          title={tabUi.studyControls.unitSelectTitle}
          ariaLabel={tabUi.studyControls.unitSelectTitle}
          align="left"
          uiLang={uiLang}
          className="w-full"
        />
      )}

      {activeTrack === 'verb' && (
        <CompactUnitSelectButton
          value={selectedVerbUnit}
          onChange={(val) => setSelectedVerbUnit(val as VerbUnitType)}
          options={orderedVerbMeta.map((u) => {
            const locked = isUnitLocked(adminConfig, 'verb', u.id);
            const baseLabel = getVerbUnitLabel(u.id, uiLang, u.label);
            return {
              value: u.id,
              label: adminUnlocked && locked ? `${baseLabel} [${ctrlUi.comingSoon}]` : baseLabel,
              disabled: adminUnlocked ? false : locked,
              lockedLabel: ctrlUi.comingSoon,
            };
          })}
          theme="purple"
          variant="twin"
          title={tabUi.studyControls.unitSelectTitle}
          ariaLabel={tabUi.studyControls.unitSelectTitle}
          align="left"
          uiLang={uiLang}
          className="w-full"
        />
      )}

      {activeTrack === 'particle' && (
        <CompactUnitSelectButton
          value={selectedParticleUnit}
          onChange={(val) => setSelectedParticleUnit(val as ParticleFlashcardUnitId)}
          options={(isParticleSentenceMode ? particleSentenceUnits : particleCombinationUnits).map((u) => {
            const locked = isUnitLocked(adminConfig, 'particle', u.id);
            const baseLabel = getParticleUnitLabel(u.id, uiLang, `${u.circled} ${u.title}`);
            return {
              value: u.id,
              label: adminUnlocked && locked ? `${baseLabel} [${ctrlUi.comingSoon}]` : baseLabel,
              disabled: adminUnlocked ? false : locked,
              lockedLabel: ctrlUi.comingSoon,
            };
          })}
          theme="emerald"
          variant="twin"
          title={tabUi.studyControls.unitSelectTitle}
          ariaLabel={tabUi.studyControls.unitSelectTitle}
          align="left"
          uiLang={uiLang}
          className="w-full"
        />
      )}
    </>
  );

  const baseTrack = resolveBaseTrack(activeTrack);
  const row3Theme = DESKTOP_CONTROL_TRACK_THEMES[baseTrack];

  const renderFlashcardActionButtons = (variant: 'desktop' | 'mobile') => {
    const isDesktop = variant === 'desktop';
    const btnSize = isDesktop
      ? `${DESKTOP_CONTROL_BASE_BTN} px-3`
      : 'h-8 sm:h-8.5 px-2.5 rounded-md border text-[11.5px] sm:text-xs font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-all shadow-2xs';

    if (activeTrack === 'verb') {
      return (
        <>
          <button
            type="button"
            onClick={() => {
              playCutePop();
              setVerbTipTrigger((n) => n + 1);
            }}
            className={`${btnSize} ${verbActionState.showTip ? row3Theme.active : row3Theme.idle}`}
            title={ctrlUi.grammarRule}
            aria-label={ctrlUi.grammarRule}
          >
            <BookOpen
              className={`w-3.5 h-3.5 shrink-0 ${
                verbActionState.showTip ? row3Theme.activeIcon : row3Theme.icon
              }`}
            />
            <span>{ctrlUi.grammarRule}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playCutePop();
              setVerbAutoPlayTrigger((n) => n + 1);
            }}
            className={`${btnSize} ${verbActionState.isAutoPlaying ? row3Theme.active : row3Theme.idle}`}
            title={verbActionState.isAutoPlaying ? ctrlUi.autoStop : ctrlUi.autoPlay}
            aria-label={verbActionState.isAutoPlaying ? ctrlUi.autoStop : ctrlUi.autoPlay}
            aria-pressed={verbActionState.isAutoPlaying}
          >
            {verbActionState.isAutoPlaying ? (
              <Square className={`w-3.5 h-3.5 fill-current shrink-0 ${row3Theme.activeIcon}`} />
            ) : (
              <Play className={`w-3.5 h-3.5 fill-current shrink-0 ${row3Theme.icon}`} />
            )}
            <span>{verbActionState.isAutoPlaying ? ctrlUi.autoStop : ctrlUi.autoPlay}</span>
          </button>
        </>
      );
    }

    if (activeTrack === 'particle') {
      const tipDisabled = !particleActionState.hasTip;
      return (
        <>
          <button
            type="button"
            disabled={tipDisabled}
            onClick={() => {
              if (tipDisabled) return;
              playCutePop();
              setParticleTipTrigger((n) => n + 1);
            }}
            className={`${btnSize} ${
              tipDisabled
                ? DESKTOP_CONTROL_DISABLED_BTN
                : particleActionState.showTip
                ? row3Theme.active
                : row3Theme.idle
            }`}
            title={ctrlUi.grammarRule}
            aria-label={ctrlUi.grammarRule}
          >
            <BookOpen
              className={`w-3.5 h-3.5 shrink-0 ${
                tipDisabled
                  ? 'text-slate-400'
                  : particleActionState.showTip
                  ? row3Theme.activeIcon
                  : row3Theme.icon
              }`}
            />
            <span>{ctrlUi.grammarRule}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playCutePop();
              setParticleAutoPlayTrigger((n) => n + 1);
            }}
            className={`${btnSize} ${particleActionState.isAutoPlaying ? row3Theme.active : row3Theme.idle}`}
            title={particleActionState.isAutoPlaying ? ctrlUi.autoStop : ctrlUi.autoPlay}
            aria-label={particleActionState.isAutoPlaying ? ctrlUi.autoStop : ctrlUi.autoPlay}
            aria-pressed={particleActionState.isAutoPlaying}
          >
            {particleActionState.isAutoPlaying ? (
              <Square className={`w-3.5 h-3.5 fill-current shrink-0 ${row3Theme.activeIcon}`} />
            ) : (
              <Play className={`w-3.5 h-3.5 fill-current shrink-0 ${row3Theme.icon}`} />
            )}
            <span>{particleActionState.isAutoPlaying ? ctrlUi.autoStop : ctrlUi.autoPlay}</span>
          </button>
        </>
      );
    }

    if (activeTrack === 'hangeul') {
      const strokeDisabled = hangeulActionState.isCombination;
      return (
        <>
          <button
            type="button"
            disabled={strokeDisabled}
            onClick={() => {
              if (strokeDisabled) return;
              playCutePop();
              setHangeulStrokeTrigger((n) => n + 1);
            }}
            className={`${btnSize} ${
              strokeDisabled
                ? DESKTOP_CONTROL_DISABLED_BTN
                : hangeulActionState.isContinuousPlaying
                ? row3Theme.active
                : row3Theme.idle
            }`}
            title={hangeulActionState.isContinuousPlaying ? ctrlUi.strokeStop : ctrlUi.strokeOrder}
            aria-label={ctrlUi.strokeOrder}
            aria-pressed={hangeulActionState.isContinuousPlaying}
          >
            {hangeulActionState.isContinuousPlaying ? (
              <Square className={`w-3.5 h-3.5 fill-current shrink-0 ${row3Theme.activeIcon}`} />
            ) : (
              <PenLine
                className={`w-3.5 h-3.5 shrink-0 ${
                  strokeDisabled ? 'text-slate-400' : row3Theme.icon
                }`}
              />
            )}
            <span>{hangeulActionState.isContinuousPlaying ? ctrlUi.strokeStop : ctrlUi.strokeOrder}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playCutePop();
              setHangeulAutoPlayTrigger((n) => n + 1);
            }}
            className={`${btnSize} ${hangeulActionState.isAutoPlaying ? row3Theme.active : row3Theme.idle}`}
            title={hangeulActionState.isAutoPlaying ? ctrlUi.autoStop : ctrlUi.autoPlay}
            aria-label={hangeulActionState.isAutoPlaying ? ctrlUi.autoStop : ctrlUi.autoPlay}
            aria-pressed={hangeulActionState.isAutoPlaying}
          >
            {hangeulActionState.isAutoPlaying ? (
              <Square className={`w-3.5 h-3.5 fill-current shrink-0 ${row3Theme.activeIcon}`} />
            ) : (
              <Play className={`w-3.5 h-3.5 fill-current shrink-0 ${row3Theme.icon}`} />
            )}
            <span>{hangeulActionState.isAutoPlaying ? ctrlUi.autoStop : ctrlUi.autoPlay}</span>
          </button>
        </>
      );
    }

    // classroom
    return (
      <>
        <button
          type="button"
          onClick={() => {
            setClassroomMeaningTrigger((n) => n + 1);
          }}
          className={`${btnSize} ${classroomActionState.isExpanded ? row3Theme.active : row3Theme.idle}`}
          title={ctrlUi.showMeaning}
          aria-label={ctrlUi.showMeaning}
          aria-pressed={classroomActionState.isExpanded}
        >
          <Languages
            className={`w-3.5 h-3.5 shrink-0 ${
              classroomActionState.isExpanded ? row3Theme.activeIcon : row3Theme.icon
            }`}
          />
          <span>{ctrlUi.showMeaning}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            playCutePop();
            setClassroomAutoPlayTrigger((n) => n + 1);
          }}
          className={`${btnSize} ${classroomActionState.isAutoPlaying ? row3Theme.active : row3Theme.idle}`}
          title={classroomActionState.isAutoPlaying ? ctrlUi.autoStop : ctrlUi.autoPlay}
          aria-label={classroomActionState.isAutoPlaying ? ctrlUi.autoStop : ctrlUi.autoPlay}
          aria-pressed={classroomActionState.isAutoPlaying}
        >
          {classroomActionState.isAutoPlaying ? (
            <Square className={`w-3.5 h-3.5 fill-current shrink-0 ${row3Theme.activeIcon}`} />
          ) : (
            <Play className={`w-3.5 h-3.5 fill-current shrink-0 ${row3Theme.icon}`} />
          )}
          <span>{classroomActionState.isAutoPlaying ? ctrlUi.autoStop : ctrlUi.autoPlay}</span>
        </button>
      </>
    );
  };

  const desktopParticleModeToggle =
    activeTrack === 'particle' ? (
      <div className="inline-flex items-center h-[38px] p-0.5 rounded-md border border-[#8BC7BB] bg-white shadow-2xs">
        <button
          type="button"
          onClick={() => {
            playCutePop();
            setParticleSubMode('combination');
          }}
          className={`h-full px-2.5 rounded-[4px] text-[12px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
            !isParticleSentenceMode
              ? 'bg-[#8BC7BB] text-[#143D35]'
              : 'text-[#1E5449]/75 hover:text-[#1E5449] hover:bg-[#EFF8F6]'
          }`}
        >
          {ctrlUi.particleCombo}
        </button>
        <button
          type="button"
          onClick={() => {
            playCutePop();
            setParticleSubMode('sentence');
            if (currentParticleMeta?.layoutType !== 'rows5') {
              setSelectedParticleUnit(lastSentenceUnitRef.current);
            }
          }}
          className={`h-full px-2.5 rounded-[4px] text-[12px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
            isParticleSentenceMode
              ? 'bg-[#8BC7BB] text-[#143D35]'
              : 'text-[#1E5449]/75 hover:text-[#1E5449] hover:bg-[#EFF8F6]'
          }`}
        >
          {ctrlUi.particleSentence}
        </button>
      </div>
    ) : undefined;

  const mobileBorderColor =
    activeTrack === 'hangeul'
      ? 'border-[#FCD34D]/75'
      : activeTrack === 'classroom'
      ? 'border-[#F2AEC4]/75'
      : activeTrack === 'particle'
      ? 'border-[#8BC7BB]/75'
      : 'border-[#B3ABD4]/75';

  return (
    <div className="w-full flex flex-col gap-0 font-korean-gothic">
      {/* Desktop Row 3 Dynamic Flashcard Controls (PC lg+ only) */}
      {!isFocusMode && !isMenuCollapsed && onSelectMethod && (
        <DesktopControlBar
          activeTrack={activeTrack}
          activeMethod={activeMethod}
          onSelectMethod={onSelectMethod}
          uiLang={uiLang}
          leftControls={renderFlashcardActionButtons('desktop')}
          beforeCenterControl={desktopParticleModeToggle}
          centerUnitControl={desktopCenterUnitControl}
          onToggleFocusMode={onToggleFocusMode}
        />
      )}

      {/* Mobile Unified Flashcard Control Bar (< lg): Swipeable Chapter Selector + Track Action Buttons */}
      {!isMenuCollapsed && (
        <div
          className={`lg:hidden relative z-[28] bg-[#F4F5F7]/95 backdrop-blur-md pb-1.5 mb-1.5 border-b no-print w-full max-w-3xl mx-auto px-2 sm:px-4 select-none ${mobileBorderColor}`}
        >
          {/* Line 1: Swipeable Chapter / Unit Selector (Touch-isolated from card swipe) */}
          <div className="flex items-center justify-between gap-1.5 pt-1">
            {activeTrack === 'particle' && (
              <div className="inline-flex items-center h-8 sm:h-8.5 p-0.5 rounded-md border border-[#8BC7BB] bg-white shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    playCutePop();
                    setParticleSubMode('combination');
                  }}
                  className={`h-full px-1.5 sm:px-2 rounded-[4px] text-[11px] font-extrabold whitespace-nowrap cursor-pointer ${
                    !isParticleSentenceMode ? 'bg-[#8BC7BB] text-[#143D35]' : 'text-slate-500'
                  }`}
                >
                  {ctrlUi.particleComboShort}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playCutePop();
                    setParticleSubMode('sentence');
                    if (currentParticleMeta?.layoutType !== 'rows5') {
                      setSelectedParticleUnit(lastSentenceUnitRef.current);
                    }
                  }}
                  className={`h-full px-1.5 sm:px-2 rounded-[4px] text-[11px] font-extrabold whitespace-nowrap cursor-pointer ${
                    isParticleSentenceMode ? 'bg-[#8BC7BB] text-[#143D35]' : 'text-slate-500'
                  }`}
                >
                  {ctrlUi.particleSentenceShort}
                </button>
              </div>
            )}

            <div className="flex-1 min-w-0">
              {activeTrack === 'hangeul' && (
                <CompactUnitSelectButton
                  value={selectedHangeulGroupId}
                  onChange={(val) => setSelectedHangeulGroupId(String(val))}
                  options={orderedHangeulMeta.map((g) => {
                    const locked = isUnitLocked(adminConfig, 'hangeul', g.id);
                    const baseLabel = `${getHangeulGroupTitle(g.id, uiLang, g.titleKo)} (${formatHangeulCardCount(g.cardCount, uiLang)})`;
                    return {
                      value: g.id,
                      label: adminUnlocked && locked ? `${baseLabel} [${ctrlUi.comingSoon}]` : baseLabel,
                      disabled: adminUnlocked ? false : locked,
                      lockedLabel: ctrlUi.comingSoon,
                    };
                  })}
                  theme="amber"
                  title={tabUi.studyControls.unitSelectTitle}
                  ariaLabel={tabUi.studyControls.unitSelectTitle}
                  align="left"
                  showMobileCountBadge={true}
                  enableHorizontalSwipe={true}
                  uiLang={uiLang}
                  className="w-full"
                />
              )}

              {activeTrack === 'classroom' && (
                <CompactUnitSelectButton
                  value={selectedChapter}
                  onChange={(val) => onSelectChapter?.(Number(val))}
                  options={orderedChapterMeta.map((ch) => {
                    const locked = isUnitLocked(adminConfig, 'classroom', ch.ch);
                    const baseLabel = getChapterCircledTitle(ch.ch, lang);
                    return {
                      value: ch.ch,
                      label: adminUnlocked && locked ? `${baseLabel} [${ctrlUi.comingSoon}]` : baseLabel,
                      disabled: adminUnlocked ? false : locked,
                      lockedLabel: ctrlUi.comingSoon,
                    };
                  })}
                  theme="rose"
                  title={tabUi.studyControls.unitSelectTitle}
                  ariaLabel={tabUi.studyControls.unitSelectTitle}
                  align="left"
                  showMobileCountBadge={true}
                  enableHorizontalSwipe={true}
                  uiLang={uiLang}
                  className="w-full"
                />
              )}

              {activeTrack === 'verb' && (
                <CompactUnitSelectButton
                  value={selectedVerbUnit}
                  onChange={(val) => setSelectedVerbUnit(val as VerbUnitType)}
                  options={orderedVerbMeta.map((u) => {
                    const locked = isUnitLocked(adminConfig, 'verb', u.id);
                    const baseLabel = getVerbUnitLabel(u.id, uiLang, u.label);
                    return {
                      value: u.id,
                      label: adminUnlocked && locked ? `${baseLabel} [${ctrlUi.comingSoon}]` : baseLabel,
                      disabled: adminUnlocked ? false : locked,
                      lockedLabel: ctrlUi.comingSoon,
                    };
                  })}
                  theme="purple"
                  title={tabUi.studyControls.unitSelectTitle}
                  ariaLabel={tabUi.studyControls.unitSelectTitle}
                  align="left"
                  showMobileCountBadge={true}
                  enableHorizontalSwipe={true}
                  uiLang={uiLang}
                  className="w-full"
                />
              )}

              {activeTrack === 'particle' && (
                <CompactUnitSelectButton
                  value={selectedParticleUnit}
                  onChange={(val) => setSelectedParticleUnit(val as ParticleFlashcardUnitId)}
                  options={(isParticleSentenceMode ? particleSentenceUnits : particleCombinationUnits).map((u) => {
                    const locked = isUnitLocked(adminConfig, 'particle', u.id);
                    const baseLabel = getParticleUnitLabel(u.id, uiLang, `${u.circled} ${u.title}`);
                    return {
                      value: u.id,
                      label: adminUnlocked && locked ? `${baseLabel} [${ctrlUi.comingSoon}]` : baseLabel,
                      disabled: adminUnlocked ? false : locked,
                      lockedLabel: ctrlUi.comingSoon,
                    };
                  })}
                  theme="emerald"
                  title={tabUi.studyControls.unitSelectTitle}
                  ariaLabel={tabUi.studyControls.unitSelectTitle}
                  align="left"
                  showMobileCountBadge={true}
                  enableHorizontalSwipe={true}
                  uiLang={uiLang}
                  className="w-full"
                />
              )}
            </div>
          </div>

          {/* Line 2: Compact Horizontal Track Action Buttons (Single non-wrapping strip) */}
          <div className="flex items-center gap-1.5 pt-1.5 overflow-x-auto no-scrollbar">
            {renderFlashcardActionButtons('mobile')}
          </div>
        </div>
      )}

      {/* Track별 플래시카드 본문 */}
      <div className="w-full px-1 sm:px-4">
        <div
          className={`w-full mx-auto ${
            isFocusMode ? 'max-w-[1600px]' : 'lg:max-w-[1144px] max-w-[1600px]'
          }`}
        >
        {isActiveUnitLocked ? (
          <div className="w-full max-w-3xl mx-auto my-6 bg-white rounded-xl border border-slate-200 px-6 py-16 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-base font-black text-slate-700">{ctrlUi.unitLockedTitle}</h3>
            <p className="text-xs text-slate-500">
              {ctrlUi.unitLockedDesc}
            </p>
          </div>
        ) : (
        <>
        {activeTrack === 'hangeul' && (
          <Suspense fallback={<FlashcardTrackFallback label={ctrlUi.loading} />}>
            <HangeulStrokeFlashcardSection
              lang={lang}
              uiLang={uiLang}
              savedWords={savedWords}
              onToggleSave={onToggleSave}
              selectedGroupId={selectedHangeulGroupId}
              onSelectGroupId={setSelectedHangeulGroupId}
              onOpenOverview={() => setIsOverviewOpen(true)}
              hideDesktopUnitBar={true}
              hideMobileUnitBar={true}
              hideCardTopControls={true}
              externalStrokeTrigger={hangeulStrokeTrigger}
              externalAutoPlayTrigger={hangeulAutoPlayTrigger}
              onActionStateChange={setHangeulActionState}
              isMenuCollapsed={isMenuCollapsed}
            />
          </Suspense>
        )}

        {activeTrack === 'classroom' && (
          <Suspense fallback={<FlashcardTrackFallback label={ctrlUi.loading} />}>
            <FlashcardSection
              vocabulary={vocabulary}
              lang={lang}
              uiLang={uiLang}
              savedWords={savedWords}
              onToggleSave={onToggleSave}
              selectedChapter={selectedChapter}
              onSelectChapter={onSelectChapter}
              onLanguageChange={onLanguageChange}
              onOpenOverview={() => setIsOverviewOpen(true)}
              hideDesktopUnitBar={true}
              hideMobileUnitBar={true}
              hideCardTopControls={true}
              externalMeaningTrigger={classroomMeaningTrigger}
              externalAutoPlayTrigger={classroomAutoPlayTrigger}
              onActionStateChange={setClassroomActionState}
              isMenuCollapsed={isMenuCollapsed}
            />
          </Suspense>
        )}

        {activeTrack === 'verb' && (
          <VerbConjugationSection
            lang={lang}
            uiLang={uiLang}
            selectedUnit={selectedVerbUnit}
            onSelectUnit={setSelectedVerbUnit}
            onOpenOverview={() => setIsOverviewOpen(true)}
            hideStickyUnitBar={true}
            hideCardTopControls={true}
            externalTipTrigger={verbTipTrigger}
            externalAutoPlayTrigger={verbAutoPlayTrigger}
            onActionStateChange={setVerbActionState}
          />
        )}

        {activeTrack === 'particle' && (
          <Suspense fallback={<FlashcardTrackFallback label={ctrlUi.loading} />}>
            <ParticleFlashcardSection
              lang={lang}
              uiLang={uiLang}
              selectedUnit={selectedParticleUnit}
              onSelectUnit={setSelectedParticleUnit}
              filterMode={particleSubMode}
              hideCardTopControls={true}
              externalTipTrigger={particleTipTrigger}
              externalAutoPlayTrigger={particleAutoPlayTrigger}
              onActionStateChange={setParticleActionState}
            />
          </Suspense>
        )}
        </>
        )}
        </div>
      </div>

      {/* Overview Grid Modal */}
      <OverviewGridModal
        isOpen={isOverviewOpen}
        onClose={() => setIsOverviewOpen(false)}
        title={overviewConfig.title}
        subtitle={overviewConfig.subtitle}
        accentTheme={overviewConfig.accentTheme}
        items={overviewConfig.items}
        onSelectItem={handleSelectOverviewItem}
        uiLang={uiLang}
      />
    </div>
  );
};
