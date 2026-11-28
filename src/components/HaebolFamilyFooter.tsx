import React from 'react';

export type HaebolSiteId = 'hub' | 'ko' | 'math' | 'jk' | 'jm';

export interface HaebolFamilySite {
  id: HaebolSiteId;
  name: string;
  nameEn?: string;
  href: string;
  accentColor: string;
  supportedLangs: readonly string[];
}

export const HAEBOL_FAMILY_SITES: readonly HaebolFamilySite[] = [
  {
    id: 'hub',
    name: 'HAEBOL',
    nameEn: 'HAEBOL',
    href: 'https://haebol.com',
    accentColor: '#D97706',
    supportedLangs: ['ko', 'en', 'vi', 'bn'],
  },
  {
    id: 'ko',
    name: '해볼한국어',
    nameEn: 'Haebol Korean',
    href: 'https://ko.haebol.com',
    accentColor: '#1B5E43',
    supportedLangs: ['ko', 'en', 'vi', 'bn'],
  },
  {
    id: 'math',
    name: '해볼수학',
    nameEn: 'Haebol Math',
    href: 'https://math.haebol.com',
    accentColor: '#0F172A',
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
];

const ACTIVE_SITE_TEXT_CLASS: Record<HaebolSiteId, string> = {
  hub: 'text-amber-600',
  ko: 'text-emerald-700',
  math: 'text-slate-900',
  jk: 'text-red-600',
  jm: 'text-violet-600',
};

const FOOTER_FONT_STYLE: React.CSSProperties = {
  fontFamily: "'Hakgyoansim Badasseugi', '학교안심 받아쓰기', '학교안심받아쓰기', '학교알림받아쓰기', sans-serif",
};

interface HaebolFamilyFooterProps {
  currentSiteId: HaebolSiteId;
  lang: string;
  tagline: string;
  mobileContent?: React.ReactNode;
}

export const HaebolFamilyFooter: React.FC<HaebolFamilyFooterProps> = ({
  currentSiteId,
  lang,
  tagline,
  mobileContent,
}) => {
  return (
    <footer
      style={FOOTER_FONT_STYLE}
      className="no-print bg-[#F4F5F7] md:-mt-6 font-badasseugi"
    >
      {mobileContent && (
        <div
          style={FOOTER_FONT_STYLE}
          className="md:hidden border-t border-slate-200 max-w-[1200px] mx-auto px-3 sm:px-6 py-4 text-center text-sm text-slate-500 font-badasseugi"
        >
          {mobileContent}
        </div>
      )}

      <div style={FOOTER_FONT_STYLE} className="hidden md:block font-badasseugi">
        <div className="max-w-[1200px] mx-auto px-6 py-5 text-center">
          <p className="text-[15px] font-bold tracking-[0.03em] text-slate-500">
            {tagline}
          </p>
        </div>

        <div className="border-t border-slate-200">
          <nav
            aria-label="haebol family sites"
            className="max-w-[1200px] mx-auto px-6 py-6 flex items-center justify-center gap-x-10 lg:gap-x-14 text-[14px] tracking-[0.04em]"
          >
            {HAEBOL_FAMILY_SITES.map((site) => {
              const label = site.id === 'hub' ? '홈' : site.name;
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
                  className="text-slate-500 hover:text-slate-900 font-semibold whitespace-nowrap pb-0.5 border-b-2 border-transparent hover:border-slate-300 transition-colors"
                >
                  {label}
                </a>
              );
            })}
          </nav>
        </div>
      </div>
    </footer>
  );
};
