import React, { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { List, LayoutGrid, Search, X, ChevronDown, ChevronLeft, ChevronRight, Check, BookOpen, Lock } from 'lucide-react';
import { playCutePop } from '../utils/audio';
import type { UiLanguage } from '../i18n/uiTranslations';
import { CONTROL_BAR_UI } from '../i18n/extraUiTranslations';

export interface UnitSelectOption {
  value: string | number;
  label: string;
  shortLabel?: string;
  searchText?: string;
  groupLabel?: string;
  disabled?: boolean;
  lockedLabel?: string;
}

interface CompactUnitSelectButtonProps {
  value: string | number;
  onChange: (value: string) => void;
  options: UnitSelectOption[];
  uiLang?: UiLanguage;
  theme?: 'amber' | 'rose' | 'purple' | 'emerald';
  title?: string;
  ariaLabel?: string;
  align?: 'left' | 'right';
  className?: string;
  compactIcon?: boolean;
  popoverLayout?: 'list' | 'grid';
  searchPlaceholder?: string;
  variant?: 'default' | 'twin';
  hideArrows?: boolean;
  hideCountBadge?: boolean;
  showMobileCountBadge?: boolean;
  enableHorizontalSwipe?: boolean;
  footerAction?: {
    label: string;
    onClick: () => void;
  };
}

export const CompactUnitSelectButton: React.FC<CompactUnitSelectButtonProps> = ({
  value,
  onChange,
  options,
  uiLang,
  theme = 'rose',
  title,
  ariaLabel,
  align = 'left',
  className = '',
  compactIcon = false,
  popoverLayout = 'list',
  searchPlaceholder,
  variant = 'default',
  hideArrows = false,
  hideCountBadge = false,
  showMobileCountBadge = false,
  enableHorizontalSwipe = false,
  footerAction,
}) => {
  const resolvedLang: UiLanguage =
    uiLang ||
    (typeof document !== 'undefined' && (document.documentElement.lang as UiLanguage) in CONTROL_BAR_UI
      ? (document.documentElement.lang as UiLanguage)
      : 'ko');
  const ctrlUi = CONTROL_BAR_UI[resolvedLang] || CONTROL_BAR_UI.ko;
  const resolvedTitle = title || ctrlUi.selectUnitTitle;
  const resolvedAriaLabel = ariaLabel || resolvedTitle;
  const resolvedSearchPlaceholder = searchPlaceholder || ctrlUi.searchPlaceholder;
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const activeOptionRef = useRef<HTMLButtonElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipeHandledRef = useRef(false);
  const [panelStyle, setPanelStyle] = useState<React.CSSProperties>({
    position: 'fixed',
    top: '-9999px',
    left: '-9999px',
    visibility: 'hidden',
    zIndex: 140,
  });

  const isGridPopover = popoverLayout === 'grid';
  const isTwin = variant === 'twin';

  const matchedIndex = options.findIndex((o) => String(o.value) === String(value));
  const currentIndex = matchedIndex >= 0 ? matchedIndex : 0;
  const currentOption = matchedIndex >= 0 ? options[matchedIndex] : options[0];
  const totalCount = options.length;
  const prevEnabledIndex = (() => {
    for (let i = currentIndex - 1; i >= 0; i -= 1) {
      if (!options[i]?.disabled) return i;
    }
    return -1;
  })();
  const nextEnabledIndex = (() => {
    for (let i = currentIndex + 1; i < totalCount; i += 1) {
      if (!options[i]?.disabled) return i;
    }
    return -1;
  })();
  const hasPrev = prevEnabledIndex >= 0;
  const hasNext = nextEnabledIndex >= 0;
  const fullTooltip = currentOption ? `${resolvedTitle}: ${currentOption.label}` : resolvedTitle;

  const filteredOptions = useMemo(() => {
    if (!isGridPopover) return options;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => {
      const haystack = `${opt.shortLabel || ''} ${opt.label} ${opt.searchText || ''} ${opt.value}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [isGridPopover, options, searchQuery]);

  const handlePrev = () => {
    if (!hasPrev) return;
    playCutePop();
    setIsOpen(false);
    onChange(String(options[prevEnabledIndex].value));
  };

  const handleNext = () => {
    if (!hasNext) return;
    playCutePop();
    setIsOpen(false);
    onChange(String(options[nextEnabledIndex].value));
  };

  const updatePanelPosition = useCallback(() => {
    const triggerEl = containerRef.current;
    if (!triggerEl) return;
    const rect = triggerEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const edgePad = 8;
    const targetGridW = Math.min(368, vw - edgePad * 2);
    const maxW = isGridPopover ? targetGridW : Math.min(440, vw - edgePad * 2);
    const measuredW = isGridPopover
      ? targetGridW
      : panelRef.current?.offsetWidth || Math.min(maxW, Math.max(rect.width, 260));
    const panelW = Math.min(measuredW, maxW);

    let leftPos = align === 'right' ? rect.right - panelW : rect.left;
    if (leftPos < edgePad) {
      leftPos = edgePad;
    }
    if (leftPos + panelW > vw - edgePad) {
      leftPos = Math.max(edgePad, vw - panelW - edgePad);
    }

    const availableBelow = vh - rect.bottom - 12;
    const maxH = isGridPopover
      ? Math.max(220, Math.min(Math.round(vh * 0.66), availableBelow))
      : Math.max(160, Math.min(Math.round(vh * 0.54), availableBelow));
    const topPos = Math.max(8, Math.min(rect.bottom + (isGridPopover || isTwin ? 6 : 2), vh - Math.min(maxH, 220) - 8));

    setPanelStyle({
      position: 'fixed',
      top: `${Math.round(topPos)}px`,
      left: `${Math.round(leftPos)}px`,
      width: isGridPopover ? `${Math.round(panelW)}px` : undefined,
      minWidth: isGridPopover ? undefined : `${Math.max(Math.round(rect.width), 180)}px`,
      maxWidth: `${maxW}px`,
      maxHeight: `${Math.round(maxH)}px`,
      visibility: 'visible',
      zIndex: 140,
    });
  }, [align, isGridPopover, isTwin]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePanelPosition();
    const rafId = requestAnimationFrame(updatePanelPosition);
    const handleScroll = (e: Event) => {
      if (panelRef.current && e.target instanceof Node && panelRef.current.contains(e.target)) {
        return;
      }
      updatePanelPosition();
    };
    window.addEventListener('resize', updatePanelPosition);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updatePanelPosition);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [isOpen, updatePanelPosition, options.length]);

  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
      return;
    }

    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      const inTrigger = containerRef.current?.contains(target);
      const inPanel = panelRef.current?.contains(target);
      if (!inTrigger && !inPanel) {
        setIsOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    document.addEventListener('keydown', handleKey);

    // Scroll ONLY the internal dropdown list container (never window/document scroll!)
    const rafScrollId = requestAnimationFrame(() => {
      const scrollEl = scrollContainerRef.current;
      const activeEl = activeOptionRef.current;
      if (scrollEl && activeEl) {
        const containerRect = scrollEl.getBoundingClientRect();
        const activeRect = activeEl.getBoundingClientRect();
        if (activeRect.top < containerRect.top) {
          scrollEl.scrollTop += activeRect.top - containerRect.top - 8;
        } else if (activeRect.bottom > containerRect.bottom) {
          scrollEl.scrollTop += activeRect.bottom - containerRect.bottom + 8;
        }
      }
    });

    return () => {
      cancelAnimationFrame(rafScrollId);
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isOpen]);

  const outerThemeClasses =
    theme === 'amber'
      ? isTwin
        ? 'bg-[#FFFDF5] text-[#78350F] border-[#FCD34D] shadow-2xs'
        : 'bg-white text-[#78350F] border-[#FCD34D]'
      : theme === 'purple'
      ? isTwin
        ? 'bg-[#F5F3FA] text-[#463B74] border-[#B3ABD4] shadow-2xs'
        : 'bg-white text-[#463B74] border-[#B3ABD4]'
      : theme === 'emerald'
      ? isTwin
        ? 'bg-[#EFF8F6] text-[#1E5449] border-[#8BC7BB] shadow-2xs'
        : 'bg-white text-[#1E5449] border-[#8BC7BB]'
      : isTwin
      ? 'bg-[#FFF6F9] text-[#7A2949] border-[#F2AEC4] shadow-2xs'
      : 'bg-white text-[#7A2949] border-[#F2AEC4]';

  const hoverBgClasses =
    theme === 'amber'
      ? 'hover:bg-[#FFFBEB]'
      : theme === 'purple'
      ? isTwin
        ? 'hover:bg-[#EAE5F5]'
        : 'hover:bg-[#F5F3FA]'
      : theme === 'emerald'
      ? isTwin
        ? 'hover:bg-[#DFF1ED]'
        : 'hover:bg-[#EFF8F6]'
      : 'hover:bg-[#FFF5F8]';

  const dividerThemeClasses =
    theme === 'amber'
      ? 'border-[#FCD34D]/70'
      : theme === 'purple'
      ? 'border-[#C5BFE0]'
      : theme === 'emerald'
      ? 'border-[#A9D6CD]'
      : 'border-[#F2AEC4]/70';

  const badgeThemeClasses =
    theme === 'amber'
      ? isTwin
        ? 'bg-white border-[#FCD34D] text-[#78350F]'
        : 'bg-[#FFFBEB] border-[#FCD34D] text-[#78350F]'
      : theme === 'purple'
      ? isTwin
        ? 'bg-white border-[#C5BFE0] text-[#463B74]'
        : 'bg-[#F5F3FA] border-[#B3ABD4] text-[#463B74]'
      : theme === 'emerald'
      ? isTwin
        ? 'bg-white border-[#A9D6CD] text-[#1E5449]'
        : 'bg-[#EFF8F6] border-[#8BC7BB] text-[#1E5449]'
      : isTwin
      ? 'bg-white border-[#F2AEC4] text-[#B84A70]'
      : 'bg-[#FFF5F8] border-[#F2AEC4] text-[#7A2949]';

  const triggerThemeClasses = `${outerThemeClasses} ${hoverBgClasses}`;

  const chevronColor =
    theme === 'amber'
      ? 'text-[#B45309]'
      : theme === 'purple'
      ? 'text-[#7669A8]'
      : theme === 'emerald'
      ? 'text-[#3E8E7E]'
      : 'text-[#B84A70]';

  const panelBorderClasses =
    theme === 'amber'
      ? 'border-[#FCD34D]'
      : theme === 'purple'
      ? 'border-[#B3ABD4]'
      : theme === 'emerald'
      ? 'border-[#8BC7BB]'
      : 'border-[#F2AEC4]';

  const activeItemClasses =
    theme === 'amber'
      ? 'bg-[#FEF3C7] text-[#451A03] font-black'
      : theme === 'purple'
      ? 'bg-[#EAE5F5] text-[#463B74] font-black'
      : theme === 'emerald'
      ? 'bg-[#DFF1ED] text-[#1E5449] font-black'
      : 'bg-[#FCE4EC] text-[#5C1732] font-black';

  const hoverItemClasses =
    theme === 'amber'
      ? 'hover:bg-[#FFFBEB] text-slate-800'
      : theme === 'purple'
      ? 'hover:bg-[#F5F3FA] text-slate-800'
      : theme === 'emerald'
      ? 'hover:bg-[#EFF8F6] text-slate-800'
      : 'hover:bg-[#FFF5F8] text-slate-800';

  const gridOuterBorder =
    theme === 'amber'
      ? 'border-[#FCD34D]'
      : theme === 'purple'
      ? 'border-[#B3ABD4]'
      : theme === 'emerald'
      ? 'border-[#8BC7BB]'
      : 'border-[#F2AEC4]';
  const gridSearchBg =
    theme === 'amber'
      ? 'bg-[#FFFBEB]'
      : theme === 'purple'
      ? 'bg-[#F5F3FA]'
      : theme === 'emerald'
      ? 'bg-[#EFF8F6]'
      : 'bg-[#FFF5F8]';
  const gridSearchFocus =
    theme === 'amber'
      ? 'focus-within:border-[#FCD34D]'
      : theme === 'purple'
      ? 'focus-within:border-[#B3ABD4]'
      : theme === 'emerald'
      ? 'focus-within:border-[#8BC7BB]'
      : 'focus-within:border-[#F2AEC4]';
  const gridTileActive =
    theme === 'amber'
      ? 'bg-[#FEF3C7] border-[#FCD34D] text-[#451A03] font-black shadow-2xs ring-1 ring-[#FCD34D]/45'
      : theme === 'purple'
      ? 'bg-[#EAE5F5] border-[#B3ABD4] text-[#463B74] font-black shadow-2xs ring-1 ring-[#B3ABD4]/40'
      : theme === 'emerald'
      ? 'bg-[#DFF1ED] border-[#8BC7BB] text-[#1E5449] font-black shadow-2xs ring-1 ring-[#8BC7BB]/40'
      : 'bg-[#FCE4EC] border-[#F2AEC4] text-[#5C1732] font-black shadow-2xs ring-1 ring-[#F2AEC4]/40';
  const gridTileInactive =
    theme === 'amber'
      ? 'bg-[#FFFDF7] hover:bg-[#FFFBEB] border-[#FCD34D]/65 hover:border-[#FCD34D] text-slate-700 hover:text-[#451A03] font-bold'
      : theme === 'purple'
      ? 'bg-[#FAF9FD] hover:bg-[#F5F3FA] border-[#C5BFE0] hover:border-[#B3ABD4] text-slate-700 hover:text-[#463B74] font-bold'
      : theme === 'emerald'
      ? 'bg-[#F7FCFB] hover:bg-[#EFF8F6] border-[#A9D6CD] hover:border-[#8BC7BB] text-slate-700 hover:text-[#1E5449] font-bold'
      : 'bg-[#FFFBFD] hover:bg-[#FFF5F8] border-[#F2AEC4]/65 hover:border-[#F2AEC4] text-slate-700 hover:text-[#5C1732] font-bold';
  const gridFooterClasses =
    theme === 'amber'
      ? 'border-[#FCD34D] bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#451A03]'
      : theme === 'purple'
      ? 'border-[#B3ABD4] bg-[#F5F3FA] hover:bg-[#EAE5F5] text-[#463B74]'
      : theme === 'emerald'
      ? 'border-[#8BC7BB] bg-[#EFF8F6] hover:bg-[#DFF1ED] text-[#1E5449]'
      : 'border-[#F2AEC4] bg-[#FFF5F8] hover:bg-[#FCE4EC] text-[#5C1732]';

  const listboxPortal =
    isOpen && typeof document !== 'undefined'
      ? createPortal(
          isGridPopover ? (
            <div
              ref={panelRef}
              role="listbox"
              aria-label={resolvedAriaLabel}
              style={panelStyle}
              className={`flex flex-col bg-white border ${gridOuterBorder} shadow-[0_14px_38px_rgba(15,23,42,0.14)] rounded-2xl overflow-hidden font-korean-gothic`}
            >
              {/* Sticky Search Input Header */}
              <div className={`p-2.5 pb-2 bg-white border-b ${gridOuterBorder} shrink-0`}>
                <div className={`h-9 px-2.5 rounded-lg ${gridSearchBg} border border-transparent ${gridSearchFocus} focus-within:bg-white flex items-center gap-2 transition-colors`}>
                  <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={resolvedSearchPlaceholder}
                    className="w-full bg-transparent text-[13px] font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none"
                    aria-label={resolvedSearchPlaceholder}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="p-0.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                      aria-label={ctrlUi.close}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* 3-Column Grid of Unit Tiles */}
              <div ref={scrollContainerRef} className="overflow-y-auto p-2.5 pt-2">
                {filteredOptions.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2">
                    {filteredOptions.map((opt) => {
                      const isSelected = String(opt.value) === String(value);
                      const isDisabled = Boolean(opt.disabled);
                      return (
                        <button
                          key={opt.value}
                          ref={isSelected ? activeOptionRef : undefined}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          aria-disabled={isDisabled}
                          disabled={isDisabled}
                          title={isDisabled ? `${opt.label} (${opt.lockedLabel || ctrlUi.comingSoon})` : opt.label}
                          onClick={() => {
                            if (isDisabled) return;
                            playCutePop();
                            onChange(String(opt.value));
                            setIsOpen(false);
                          }}
                          className={`min-h-[38px] px-2 py-1.5 rounded-lg border text-[12.5px] leading-tight text-center flex items-center justify-center gap-1 transition-all truncate ${
                            isDisabled
                              ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                              : isSelected
                              ? `cursor-pointer ${gridTileActive}`
                              : `cursor-pointer ${gridTileInactive}`
                          }`}
                        >
                          {isDisabled && <Lock className="w-3 h-3 shrink-0" />}
                          <span className="truncate">{opt.shortLabel || opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs font-bold text-slate-400">
                    {ctrlUi.noSearchResult}
                  </div>
                )}

                {footerAction && (!searchQuery.trim() || footerAction.label.toLowerCase().includes(searchQuery.trim().toLowerCase())) && (
                  <div className={`mt-2.5 pt-2 border-t ${gridOuterBorder}`}>
                    <button
                      type="button"
                      onClick={() => {
                        playCutePop();
                        setIsOpen(false);
                        footerAction.onClick();
                      }}
                      className={`w-full min-h-[38px] px-3 py-2 rounded-lg border font-black text-[12.5px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${gridFooterClasses}`}
                    >
                      <BookOpen className={`w-3.5 h-3.5 shrink-0 ${chevronColor}`} />
                      <span>{footerAction.label}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div
              ref={(el) => {
                panelRef.current = el;
                scrollContainerRef.current = el;
              }}
              role="listbox"
              aria-label={ariaLabel}
              style={panelStyle}
              className={`w-max overflow-y-auto bg-white border shadow-xl py-1 font-korean-gothic ${
                isTwin ? `rounded-xl ${gridOuterBorder} shadow-[0_14px_38px_rgba(15,23,42,0.14)]` : `border-2 rounded-none py-0.5 ${panelBorderClasses}`
              }`}
            >
              {options.map((opt, idx) => {
                const isSelected = String(opt.value) === String(value);
                const isDisabled = Boolean(opt.disabled);
                const prevGroup = idx > 0 ? options[idx - 1].groupLabel : undefined;
                const showGroupHeader = Boolean(opt.groupLabel && opt.groupLabel !== prevGroup);
                return (
                  <React.Fragment key={opt.value}>
                    {showGroupHeader && (
                      <div className="sticky top-0 z-10 px-3 py-1 bg-slate-100/95 border-y border-slate-200 text-[10.5px] font-black text-slate-600 tracking-tight">
                        {opt.groupLabel}
                      </div>
                    )}
                    <button
                      ref={isSelected ? activeOptionRef : undefined}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={isDisabled}
                      disabled={isDisabled}
                      onClick={() => {
                        if (isDisabled) return;
                        playCutePop();
                        onChange(String(opt.value));
                        setIsOpen(false);
                      }}
                      className={`w-full px-3.5 py-2 text-left text-xs sm:text-[13px] flex items-center justify-between gap-2.5 transition-colors border-b border-slate-100 last:border-b-0 whitespace-normal break-keep leading-snug sm:whitespace-nowrap ${
                        isDisabled
                          ? 'bg-slate-50/90 text-slate-400 font-semibold cursor-not-allowed'
                          : isSelected
                          ? `cursor-pointer ${activeItemClasses}`
                          : `cursor-pointer font-bold ${hoverItemClasses}`
                      }`}
                    >
                      <span className="min-w-0 flex items-center gap-1.5">
                        {isDisabled && <Lock className="w-3 h-3 shrink-0 text-slate-400" />}
                        <span className="min-w-0">{opt.label}</span>
                      </span>
                      {isDisabled ? (
                        <span className="text-[10.5px] font-bold text-slate-400 shrink-0">
                          {opt.lockedLabel || ctrlUi.comingSoon}
                        </span>
                      ) : (
                        isSelected && <Check className={`w-3.5 h-3.5 shrink-0 ${chevronColor}`} />
                      )}
                    </button>
                  </React.Fragment>
                );
              })}

              {footerAction && (
                <button
                  type="button"
                  onClick={() => {
                    playCutePop();
                    setIsOpen(false);
                    footerAction.onClick();
                  }}
                  className={`w-full px-3.5 py-2.5 text-left text-xs sm:text-[13px] font-black flex items-center gap-2 cursor-pointer transition-colors border-t-2 border-slate-200 bg-slate-50/85 ${hoverItemClasses}`}
                >
                  <BookOpen className={`w-3.5 h-3.5 shrink-0 ${chevronColor}`} />
                  <span>{footerAction.label}</span>
                </button>
              )}
            </div>
          ),
          document.body
        )
      : null;

  return (
    <div
      ref={containerRef}
      className={`relative select-none font-korean-gothic ${
        compactIcon ? 'w-8 sm:w-8.5 shrink-0' : className || 'min-w-[180px] max-w-[340px]'
      }`}
    >
      {compactIcon ? (
        <button
          type="button"
          onClick={() => {
            playCutePop();
            setIsOpen((prev) => !prev);
          }}
          aria-label={ariaLabel}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          title={fullTooltip}
          className={`w-8 h-8 sm:w-8.5 sm:h-8.5 rounded-none border flex items-center justify-center gap-0 cursor-pointer transition-colors focus:outline-none ${triggerThemeClasses}`}
        >
          {isGridPopover ? (
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <List className="w-3.5 h-3.5 shrink-0" />
          )}
          <ChevronDown
            className={`w-2.5 h-2.5 -ml-0.5 shrink-0 transition-transform duration-150 ${chevronColor} ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      ) : (
        <div
          onTouchStart={
            enableHorizontalSwipe
              ? (e) => {
                  e.stopPropagation();
                  const t = e.touches[0];
                  if (t) {
                    touchStartRef.current = { x: t.clientX, y: t.clientY };
                    swipeHandledRef.current = false;
                  }
                }
              : undefined
          }
          onTouchEnd={
            enableHorizontalSwipe
              ? (e) => {
                  e.stopPropagation();
                  const start = touchStartRef.current;
                  const t = e.changedTouches[0];
                  touchStartRef.current = null;
                  if (!start || !t) return;
                  const dx = t.clientX - start.x;
                  const dy = t.clientY - start.y;
                  if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                    swipeHandledRef.current = true;
                    if (dx < 0 && hasNext) {
                      playCutePop();
                      onChange(String(options[nextEnabledIndex].value));
                    } else if (dx > 0 && hasPrev) {
                      playCutePop();
                      onChange(String(options[prevEnabledIndex].value));
                    }
                  }
                }
              : undefined
          }
          className={`w-full ${
            isTwin ? 'h-[38px] rounded-md' : 'h-8 sm:h-8.5 rounded-md'
          } border flex items-stretch overflow-hidden ${outerThemeClasses}`}
        >
          {/* Left Prev Unit Button */}
          {!hideArrows && (
            <button
              type="button"
              disabled={!hasPrev}
              onClick={handlePrev}
              aria-label={ctrlUi.prevUnit}
              title={hasPrev ? `${ctrlUi.prevUnit}: ${options[prevEnabledIndex].label}` : ctrlUi.firstUnit}
              className={`${
                isTwin ? 'w-[34px]' : 'w-6 sm:w-7'
              } h-full shrink-0 flex items-center justify-center border-r transition-colors focus:outline-none ${dividerThemeClasses} ${
                hasPrev
                  ? `cursor-pointer ${hoverBgClasses} ${chevronColor}`
                  : 'opacity-30 cursor-not-allowed'
              }`}
            >
              <ChevronLeft className={isTwin ? 'w-4 h-4 stroke-[2.25]' : 'w-3.5 h-3.5 stroke-[2.25]'} />
            </button>
          )}

          {/* Center Dropdown Trigger: Label + [current/total] + ChevronDown */}
          <button
            type="button"
            onClick={() => {
              if (swipeHandledRef.current) {
                swipeHandledRef.current = false;
                return;
              }
              playCutePop();
              setIsOpen((prev) => !prev);
            }}
            aria-label={resolvedAriaLabel}
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            title={fullTooltip}
            className={`flex-1 min-w-0 h-full ${
              isTwin ? 'px-3 gap-2' : 'px-2 gap-1.5'
            } flex items-center justify-between cursor-pointer transition-colors focus:outline-none whitespace-nowrap overflow-hidden ${hoverBgClasses}`}
          >
            <span
              className={`truncate font-black ${
                isTwin ? 'text-[13.5px]' : 'text-[11.5px] sm:text-[13px]'
              } leading-none whitespace-nowrap min-w-0 text-left`}
            >
              {currentOption ? currentOption.label : resolvedTitle}
            </span>
            <span className="flex items-center gap-1.5 shrink-0">
              {!hideCountBadge && (isTwin || showMobileCountBadge) && totalCount > 0 && (
                <span
                  className={`${
                    isTwin ? 'px-2 py-0.5 text-[11.5px]' : 'px-1.5 py-[2px] text-[10px]'
                  } rounded-sm font-extrabold border leading-none tabular-nums tracking-tight ${badgeThemeClasses}`}
                >
                  {currentIndex + 1}/{totalCount}
                </span>
              )}
              <ChevronDown
                className={`${
                  isTwin ? 'w-4 h-4' : 'w-3 h-3 sm:w-3.5 sm:h-3.5'
                } shrink-0 transition-transform duration-150 ${chevronColor} ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </span>
          </button>

          {/* Right Next Unit Button */}
          {!hideArrows && (
            <button
              type="button"
              disabled={!hasNext}
              onClick={handleNext}
              aria-label={ctrlUi.nextUnit}
              title={hasNext ? `${ctrlUi.nextUnit}: ${options[nextEnabledIndex].label}` : ctrlUi.lastUnit}
              className={`${
                isTwin ? 'w-[34px]' : 'w-6 sm:w-7'
              } h-full shrink-0 flex items-center justify-center border-l transition-colors focus:outline-none ${dividerThemeClasses} ${
                hasNext
                  ? `cursor-pointer ${hoverBgClasses} ${chevronColor}`
                  : 'opacity-30 cursor-not-allowed'
              }`}
            >
              <ChevronRight className={isTwin ? 'w-4 h-4 stroke-[2.25]' : 'w-3.5 h-3.5 stroke-[2.25]'} />
            </button>
          )}
        </div>
      )}

      {listboxPortal}
    </div>
  );
};
