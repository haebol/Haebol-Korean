import React, { useId } from 'react';
import { Check } from 'lucide-react';
import { UiLanguage, UI_LANGUAGES } from '../i18n/uiTranslations';
import { playCutePop } from '../utils/audio';

interface CircularFlagIconProps {
  code: UiLanguage;
  size?: number;
  className?: string;
}

export const CircularFlagIcon: React.FC<CircularFlagIconProps> = ({
  code,
  size = 24,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const clipId = `flag-clip-${code}-${uid}`;

  const renderFlagGraphic = () => {
    switch (code) {
      case 'ko':
        return (
          <>
            <rect width="32" height="32" fill="#FFFFFF" />
            {/* Taegeuk */}
            <circle cx="16" cy="16" r="6.2" fill="#CD2E3A" />
            <path
              d="M 16 22.2 A 6.2 6.2 0 0 1 9.8 16 A 3.1 3.1 0 0 1 16 16 A 3.1 3.1 0 0 0 22.2 16 A 6.2 6.2 0 0 1 16 22.2 Z"
              fill="#0047A0"
            />
            {/* Top-left (Geon: 3 solid) */}
            <g transform="translate(8.2, 8.8) rotate(-38)" fill="#111827">
              <rect x="-2.8" y="-1.9" width="5.6" height="0.95" rx="0.2" />
              <rect x="-2.8" y="-0.45" width="5.6" height="0.95" rx="0.2" />
              <rect x="-2.8" y="1.0" width="5.6" height="0.95" rx="0.2" />
            </g>
            {/* Top-right (Gam: broken, solid, broken) */}
            <g transform="translate(23.8, 8.8) rotate(38)" fill="#111827">
              <rect x="-2.8" y="-1.9" width="2.4" height="0.95" rx="0.2" />
              <rect x="0.4" y="-1.9" width="2.4" height="0.95" rx="0.2" />
              <rect x="-2.8" y="-0.45" width="5.6" height="0.95" rx="0.2" />
              <rect x="-2.8" y="1.0" width="2.4" height="0.95" rx="0.2" />
              <rect x="0.4" y="1.0" width="2.4" height="0.95" rx="0.2" />
            </g>
            {/* Bottom-left (Ri: solid, broken, solid) */}
            <g transform="translate(8.2, 23.2) rotate(38)" fill="#111827">
              <rect x="-2.8" y="-1.9" width="5.6" height="0.95" rx="0.2" />
              <rect x="-2.8" y="-0.45" width="2.4" height="0.95" rx="0.2" />
              <rect x="0.4" y="-0.45" width="2.4" height="0.95" rx="0.2" />
              <rect x="-2.8" y="1.0" width="5.6" height="0.95" rx="0.2" />
            </g>
            {/* Bottom-right (Gon: 3 broken) */}
            <g transform="translate(23.8, 23.2) rotate(-38)" fill="#111827">
              <rect x="-2.8" y="-1.9" width="2.4" height="0.95" rx="0.2" />
              <rect x="0.4" y="-1.9" width="2.4" height="0.95" rx="0.2" />
              <rect x="-2.8" y="-0.45" width="2.4" height="0.95" rx="0.2" />
              <rect x="0.4" y="-0.45" width="2.4" height="0.95" rx="0.2" />
              <rect x="-2.8" y="1.0" width="2.4" height="0.95" rx="0.2" />
              <rect x="0.4" y="1.0" width="2.4" height="0.95" rx="0.2" />
            </g>
          </>
        );
      case 'en':
        return (
          <>
            <rect width="32" height="32" fill="#FFFFFF" />
            {[0, 2, 4, 6, 8, 10, 12].map((idx) => (
              <rect
                key={idx}
                x="0"
                y={idx * (32 / 13)}
                width="32"
                height={32 / 13}
                fill="#B22234"
              />
            ))}
            <rect x="0" y="0" width="16" height={7 * (32 / 13)} fill="#3C3B6E" />
            {[
              [4, 4], [8, 4], [12, 4],
              [6, 7.2], [10, 7.2],
              [4, 10.4], [8, 10.4], [12, 10.4],
              [6, 13.6], [10, 13.6],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="1.05" fill="#FFFFFF" />
            ))}
          </>
        );
      case 'vi':
        return (
          <>
            <rect width="32" height="32" fill="#DA251D" />
            <polygon
              points="16,7.4 18.2,13.6 24.8,13.7 19.5,17.6 21.4,23.9 16,20.1 10.6,23.9 12.5,17.6 7.2,13.7 13.8,13.6"
              fill="#FFCD00"
            />
          </>
        );
      case 'bn':
        return (
          <>
            <rect width="32" height="32" fill="#006A4E" />
            <circle cx="14.6" cy="16" r="7.2" fill="#F42A41" />
          </>
        );
      case 'zh':
        return (
          <>
            <rect width="32" height="32" fill="#DE2910" />
            <polygon
              points="10.2,6.4 11.4,10.1 15.3,10.1 12.1,12.4 13.3,16.1 10.2,13.8 7.1,16.1 8.3,12.4 5.1,10.1 9,10.1"
              fill="#FFDE00"
            />
            <circle cx="17.8" cy="7.2" r="1.35" fill="#FFDE00" />
            <circle cx="20.4" cy="10.3" r="1.35" fill="#FFDE00" />
            <circle cx="20.2" cy="14.4" r="1.35" fill="#FFDE00" />
            <circle cx="17.4" cy="17.5" r="1.35" fill="#FFDE00" />
          </>
        );
      case 'ru':
        return (
          <>
            <rect x="0" y="0" width="32" height="10.7" fill="#FFFFFF" />
            <rect x="0" y="10.7" width="32" height="10.7" fill="#0039A6" />
            <rect x="0" y="21.4" width="32" height="10.6" fill="#D52B1E" />
          </>
        );
      case 'ja':
        return (
          <>
            <rect width="32" height="32" fill="#FFFFFF" />
            <circle cx="16" cy="16" r="6.8" fill="#BC002D" />
          </>
        );
      case 'mn':
        return (
          <>
            <rect x="0" y="0" width="10.7" height="32" fill="#DA2032" />
            <rect x="10.7" y="0" width="10.6" height="32" fill="#0066B3" />
            <rect x="21.3" y="0" width="10.7" height="32" fill="#DA2032" />
            {/* Simplified crisp golden Soyombo emblem */}
            <g fill="#FFD900">
              <circle cx="6.2" cy="11.2" r="1.4" />
              <rect x="4.5" y="13.2" width="3.4" height="1.2" rx="0.4" />
              <circle cx="6.2" cy="16.4" r="1.8" />
              <rect x="4.5" y="18.8" width="3.4" height="1.2" rx="0.4" />
              <rect x="3.5" y="13.2" width="0.85" height="6.8" rx="0.3" />
              <rect x="8.05" y="13.2" width="0.85" height="6.8" rx="0.3" />
            </g>
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={`rounded-full shrink-0 block ${className}`}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="16" cy="16" r="15.2" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>{renderFlagGraphic()}</g>
      <circle
        cx="16"
        cy="16"
        r="15.2"
        fill="none"
        stroke="rgba(15, 23, 42, 0.14)"
        strokeWidth="1.2"
      />
    </svg>
  );
};

interface LanguageDropdownMenuProps {
  selectedLang: UiLanguage;
  onSelect: (lang: UiLanguage) => void;
  onClose: () => void;
  backdropZClass?: string;
}

export const LanguageDropdownMenu: React.FC<LanguageDropdownMenuProps> = ({
  selectedLang,
  onSelect,
  onClose,
  backdropZClass = 'z-30',
}) => {
  return (
    <>
      <div className={`fixed inset-0 ${backdropZClass}`} onClick={onClose} />
      <div
        role="menu"
        aria-label="Language selection"
        className="absolute right-0 mt-2 w-[min(336px,calc(100vw-20px))] sm:w-[348px] bg-white rounded-[22px] border border-slate-200/90 shadow-[0_14px_38px_rgba(15,23,42,0.13),0_2px_8px_rgba(15,23,42,0.05)] p-2.5 sm:p-3 z-50 text-slate-800 animate-in fade-in slide-in-from-top-1"
      >
        <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
          {UI_LANGUAGES.map((lang) => {
            const isSelected = selectedLang === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                onClick={() => {
                  playCutePop();
                  onSelect(lang.code);
                  onClose();
                }}
                className={`w-full min-h-[44px] px-2.5 sm:px-3 py-2 rounded-[14px] flex items-center justify-between gap-1.5 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#F1F4F9] text-slate-950 font-bold'
                    : 'bg-transparent hover:bg-slate-100/75 text-slate-700 font-medium'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <CircularFlagIcon code={lang.code} size={24} />
                  <span
                    className={`text-[14px] sm:text-[14.5px] leading-tight truncate ${
                      lang.code === 'bn' ? "font-['Noto_Sans_Bengali',sans-serif]" : ''
                    }`}
                  >
                    {lang.nativeName}
                  </span>
                </span>
                {isSelected && (
                  <Check className="w-4 h-4 text-slate-900 stroke-[2.2] shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};
