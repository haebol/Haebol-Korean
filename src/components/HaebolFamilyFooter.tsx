import React from 'react';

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
  homeLabel = '홈',
  onDoubleClick,
}) => {
  const resolvedMobile = mobileContent ?? tagline;

  return (
    <footer
      onDoubleClick={onDoubleClick}
      className="print:hidden no-print bg-transparent md:-mt-6 font-body"
    >
      {/* 모바일: 슬로건 1행 */}
      {resolvedMobile && (
        <div className="md:hidden border-t border-slate-200 max-w-[1200px] mx-auto px-3 sm:px-6 py-4 text-center text-xs text-slate-500 font-body">
          {resolvedMobile}
        </div>
      )}

      {/* PC: 상단 슬로건 + 하단 구분선 아래 5개 패밀리 링크 */}
      <div className="hidden md:block font-body">
        <div className="max-w-[1200px] mx-auto px-6 py-5 text-center">
          <p className="text-[13px] font-medium tracking-[0.03em] text-slate-500">
            {tagline}
          </p>
        </div>

        <div className="border-t border-slate-200">
          <nav
            aria-label="haebol family sites"
            className="max-w-[1200px] mx-auto px-6 py-6 flex items-center justify-center gap-x-10 lg:gap-x-14 text-xs tracking-[0.06em]"
          >
            {HAEBOL_FAMILY_SITES.map((site) => {
              const label = site.id === 'hub' ? homeLabel : site.name;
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
                  className="text-slate-500 hover:text-slate-900 font-medium whitespace-nowrap pb-0.5 border-b-2 border-transparent hover:border-slate-300 transition-colors"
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
