import React from 'react';
import type { UiLanguage } from '../i18n/uiTranslations';
import { FAMILY_AND_FOOTER_UI } from '../i18n/extraUiTranslations';

export type HaebolSiteId = 'hub' | 'ko' | 'math' | 'jk' | 'jm';

export interface HaebolFamilySite {
  id: HaebolSiteId;
  name: string;
  nameEn?: string;
  href: string;
  accentColor?: string;
  supportedLangs: readonly string[];
}

export const HAEBOL_FAMILY_SITES: readonly HaebolFamilySite[] = [
  {
    id: 'hub',
    name: 'HAEBOL',
    nameEn: 'HAEBOL',
    href: 'https://haebol.com',
    accentColor: '#D97706',
    supportedLangs: ['ko', 'en', 'vi', 'bn', 'zh', 'ru', 'ja', 'mn'],
  },
  {
    id: 'ko',
    name: '해볼한국어',
    nameEn: 'Haebol Korean',
    href: 'https://ko.haebol.com',
    accentColor: '#8BC7BB',
    supportedLangs: ['ko', 'en', 'vi', 'bn', 'zh', 'ru', 'ja', 'mn'],
  },
  {
    id: 'math',
    name: '해볼수학',
    nameEn: 'Haebol Math',
    href: 'https://math.haebol.com',
    accentColor: '#142D52',
    supportedLangs: ['ko', 'en', 'vi', 'bn'],
  },
  {
    id: 'jk',
    name: 'J-man한글',
    nameEn: 'J-man Hangul',
    href: 'https://jk.haebol.com',
    accentColor: '#DC2626',
    supportedLangs: ['ko', 'en', 'vi', 'bn'],
  },
  {
    id: 'jm',
    name: 'J-man수학',
    nameEn: 'J-man Math',
    href: 'https://jm.haebol.com',
    accentColor: '#7C3AED',
    supportedLangs: ['ko', 'en', 'vi', 'bn'],
  },
] as const;

export interface HaebolOfficialChannel {
  id: 'youtube' | 'blog';
  name: string;
  subLabel: string;
  href: string;
}

export const HAEBOL_OFFICIAL_CHANNELS: readonly HaebolOfficialChannel[] = [
  {
    id: 'youtube',
    name: '해볼클래스 (유튜브)',
    subLabel: '영상으로 배우기',
    href: 'https://www.youtube.com/@haebolclass',
  },
  {
    id: 'blog',
    name: '해볼의 기록생활 (블로그)',
    subLabel: '합본 PDF · 자료',
    href: 'https://blog.naver.com/do_mandu',
  },
] as const;

const ACTIVE_SITE_TEXT_CLASS: Record<HaebolSiteId, string> = {
  hub: 'text-amber-600',
  ko: 'text-[#8BC7BB]',
  math: 'text-[#142D52]',
  jk: 'text-[#DC2626]',
  jm: 'text-[#7C3AED]',
};

interface HaebolFamilyFooterProps {
  currentSiteId: HaebolSiteId;
  lang: string;
  tagline: string;
  mobileContent?: React.ReactNode;
  homeLabel?: string;
  onDoubleClick?: () => void;
}

export const HaebolFamilyFooter: React.FC<HaebolFamilyFooterProps> = ({
  currentSiteId,
  lang,
  tagline,
  mobileContent,
  homeLabel,
  onDoubleClick,
}) => {
  const familyUi = FAMILY_AND_FOOTER_UI[(lang as UiLanguage) || 'ko'] || FAMILY_AND_FOOTER_UI.en;
  const resolvedHomeLabel = homeLabel || familyUi.homeLabel;
  const resolvedMobile = mobileContent ?? tagline;

  return (
    <footer
      onDoubleClick={onDoubleClick}
      className="print:hidden no-print bg-transparent md:-mt-6 font-body"
    >
      {/* 모바일: 슬로건 1행 + 유튜브 / 블로그 아이콘 링크 */}
      {resolvedMobile && (
        <div className="md:hidden border-t border-slate-200 max-w-[1200px] mx-auto px-3 sm:px-6 py-3 font-body flex items-center justify-center gap-2">
          <span className="text-[11px] text-slate-500 truncate min-w-0">
            {resolvedMobile}
          </span>
          <span className="h-2.5 w-px bg-slate-200 shrink-0" aria-hidden="true" />
          <div className="inline-flex items-center gap-1 shrink-0">
            {HAEBOL_OFFICIAL_CHANNELS.map((ch) => (
              <a
                key={ch.id}
                href={ch.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={ch.name}
                title={ch.name}
                className="w-5 h-5 inline-flex items-center justify-center text-slate-400 hover:text-slate-800 transition-colors"
              >
                {ch.id === 'youtube' ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5" aria-hidden="true">
                    <rect x="2.5" y="5.5" width="19" height="13" rx="3" />
                    <polygon points="10 9.5 15.5 12 10 14.5 10 9.5" fill="currentColor" stroke="none" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5" aria-hidden="true">
                    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" />
                    <path d="M8 7h8" />
                    <path d="M8 11h6" />
                  </svg>
                )}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* PC: 상단 슬로건 + 하단 구분선 아래 패밀리 링크 및 유튜브 · 블로그(합본 pdf) 동일 행 배치 */}
      <div className="hidden md:block font-body">
        <div className="max-w-[1144px] mx-auto px-6 py-5 text-center">
          <p className="text-[13px] font-medium tracking-[0.03em] text-slate-500">
            {tagline}
          </p>
        </div>

        <div className="border-t border-slate-200">
          <nav
            aria-label="haebol family sites"
            className="max-w-[1144px] mx-auto px-6 py-6 flex items-center justify-center gap-x-8 lg:gap-x-12 text-xs tracking-[0.06em]"
          >
            {HAEBOL_FAMILY_SITES.map((site) => {
              const label =
                site.id === 'hub'
                  ? resolvedHomeLabel
                  : lang === 'ko'
                  ? site.name
                  : site.nameEn ?? site.name;
              if (site.id === currentSiteId) {
                return (
                  <span
                    key={site.id}
                    aria-current="page"
                    className={`font-bold whitespace-nowrap pb-0.5 border-b-2 border-current ${ACTIVE_SITE_TEXT_CLASS[site.id]}`}
                  >
                    {label}
                  </span>
                );
              }

              const targetLang = site.supportedLangs.includes(lang) ? lang : 'en';
              return (
                <a
                  key={site.id}
                  href={`${site.href}?lang=${encodeURIComponent(targetLang)}`}
                  className="text-slate-500 hover:text-slate-900 font-normal whitespace-nowrap pb-0.5 border-b-2 border-transparent hover:border-slate-300 transition-colors"
                >
                  {label}
                </a>
              );
            })}

            <span className="h-3 w-px bg-slate-300 shrink-0" aria-hidden="true" />

            <a
              href="https://www.youtube.com/@haebolclass"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-slate-900 font-normal whitespace-nowrap pb-0.5 border-b-2 border-transparent hover:border-slate-300 transition-colors"
            >
              {familyUi.youtubeShort}
            </a>
            <a
              href="https://blog.naver.com/do_mandu"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-slate-900 font-normal whitespace-nowrap pb-0.5 border-b-2 border-transparent hover:border-slate-300 transition-colors"
            >
              {familyUi.blogShort}
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
};
