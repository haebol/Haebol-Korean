import React, { useEffect, useRef, useState } from 'react';
import { HAEBOL_FAMILY_SITES, HAEBOL_OFFICIAL_CHANNELS, HaebolSiteId } from './HaebolFamilyFooter';
import type { UiLanguage } from '../i18n/uiTranslations';
import { FAMILY_AND_FOOTER_UI } from '../i18n/extraUiTranslations';

interface HaebolFamilyMenuMobileProps {
  currentSiteId: HaebolSiteId;
  lang: string;
  menuLabel?: string;
  homeLabel?: string;
  tone?: 'light' | 'dark';
  onClickSound?: () => void;
}

export const HaebolFamilyMenuMobile: React.FC<HaebolFamilyMenuMobileProps> = ({
  currentSiteId,
  lang,
  menuLabel,
  homeLabel,
  tone = 'light',
  onClickSound,
}) => {
  const familyUi = FAMILY_AND_FOOTER_UI[(lang as UiLanguage) || 'ko'] || FAMILY_AND_FOOTER_UI.en;
  const resolvedMenuLabel = menuLabel || familyUi.menuLabel;
  const resolvedHomeLabel = homeLabel || familyUi.homeLabel;
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const homeSite = HAEBOL_FAMILY_SITES.find((site) => site.id === 'hub');
  const siblingSites = HAEBOL_FAMILY_SITES.filter(
    (site) => site.id !== 'hub' && site.id !== currentSiteId
  );

  const buildHref = (href: string, supportedLangs: readonly string[]) => {
    const targetLang = supportedLangs.includes(lang) ? lang : 'en';
    return `${href}?lang=${encodeURIComponent(targetLang)}`;
  };

  const buttonToneClass =
    tone === 'dark'
      ? open
        ? 'bg-white/22 text-yellow-200 rounded-md'
        : 'text-white/95 hover:text-white hover:bg-white/15 rounded-md'
      : open
      ? 'bg-rose-50 text-[#DC2626]'
      : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100';

  return (
    <div ref={wrapRef} className="relative inline-flex lg:hidden items-center shrink-0">
      <button
        type="button"
        onClick={() => {
          onClickSound?.();
          setOpen((prev) => !prev);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={resolvedMenuLabel}
        title={resolvedMenuLabel}
        className={`w-7 h-7 sm:w-8 sm:h-8 inline-flex items-center justify-center transition-colors cursor-pointer touch-manipulation ${buttonToneClass}`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          className="w-5 h-5"
          aria-hidden="true"
        >
          <line x1="4" y1="6.5" x2="20" y2="6.5" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="17.5" x2="20" y2="17.5" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          aria-label={resolvedMenuLabel}
          className="absolute left-0 top-full mt-2 z-50 min-w-[200px] bg-white border border-slate-300 rounded-lg shadow-lg p-1.5 flex flex-col gap-0.5 text-slate-900"
        >
          {homeSite && homeSite.id !== currentSiteId && (
            <>
              <a
                role="menuitem"
                href={buildHref(homeSite.href, homeSite.supportedLangs)}
                onClick={() => onClickSound?.()}
                className="w-full px-2.5 py-2 rounded-md text-xs font-bold flex items-center justify-between gap-3 text-slate-900 hover:bg-slate-100 transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: homeSite.accentColor }}
                    aria-hidden="true"
                  />
                  <span>{homeSite.name}</span>
                </span>
                <span className="text-[10px] font-bold text-slate-400">{resolvedHomeLabel}</span>
              </a>
              <div className="my-0.5 border-t border-slate-200" aria-hidden="true" />
            </>
          )}

          {siblingSites.map((site) => (
            <a
              key={site.id}
              role="menuitem"
              href={buildHref(site.href, site.supportedLangs)}
              onClick={() => onClickSound?.()}
              className="w-full px-2.5 py-2 rounded-md text-xs font-bold flex items-center justify-between gap-3 text-slate-800 hover:bg-slate-100 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: site.accentColor }}
                  aria-hidden="true"
                />
                <span>{lang === 'ko' ? site.name : site.nameEn ?? site.name}</span>
              </span>
              <span className="text-[10px] font-medium text-slate-400">
                {site.href.replace('https://', '')}
              </span>
            </a>
          ))}

          <div className="my-1 border-t border-slate-200" aria-hidden="true" />

          {HAEBOL_OFFICIAL_CHANNELS.map((channel) => {
            const chName = channel.id === 'youtube' ? familyUi.youtubeFull : familyUi.blogFull;
            const chSub = channel.id === 'youtube' ? familyUi.youtubeSub : familyUi.blogSub;
            return (
              <a
                key={channel.id}
                role="menuitem"
                href={channel.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  onClickSound?.();
                  setOpen(false);
                }}
                className="w-full px-2.5 py-2 rounded-md text-xs font-medium flex items-center justify-between gap-3 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
              >
                <span className="whitespace-nowrap">{chName}</span>
                <span className="text-[10px] font-normal text-slate-400 whitespace-nowrap">
                  {chSub}
                </span>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
};
