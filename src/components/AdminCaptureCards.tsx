import React, { useEffect, useId, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Volume2, Sparkles } from 'lucide-react';
import { SupportedLanguage, getLanguageMeta } from '../types';
import {
  VOCABULARY_DATA,
  CHAPTER_LIST,
  CHAPTER_THEME_TRANSLATIONS,
  getChapterCircledTitle,
} from '../data/vocabulary';
import { VocabVisual } from './VocabVisual';
import { ManduMascot } from './ManduMascot';
import { VERB_UNIT_META, VERB_CARDS_BY_UNIT, VerbUnitType } from './VerbConjugationSection';
import { getFlashcardMagicData } from '../utils/verbConjugationUtils';
import {
  PARTICLE_UNIT_META,
  PARTICLE_COLS_BY_UNIT,
  PARTICLE_ROWS_BY_UNIT,
  ParticleUnitId,
} from '../data/particleWorksheetData';
import { BlogSeriesType } from '../utils/adminDataExtractor';
import { getVerbConjugatedMeaning } from '../data/verbConjugatedMeanings';
import { getParticleBaseMeaning, getParticleCombinedMeaning } from '../data/particleCombinedMeanings';

const FONT_HAND =
  "'Hakgyoansim Badasseugi', '학교안심 받아쓰기', '학교안심받아쓰기', 'HakgyoansimBadasseugiTTF-L', 'Hakgyoansim Badasseugi TTF L', '학교알림받아쓰기', 'KyoboHand', cursive, sans-serif";

const FONT_GOTHIC = "'Hakgyoansim Bareondotum', 'NanumBarunGothic', 'Pretendard', sans-serif";

let cachedFontEmbedCssPromise: Promise<string> | null = null;

async function fetchFontAsDataUrl(path: string): Promise<string | null> {
  try {
    const res = await fetch(path);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => reject(new Error('Font read error'));
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

const BENGALI_UNICODE_RANGE =
  'U+0951-0952, U+0964-0965, U+0980-09FE, U+1CD0-1CF7, U+200C-200D, U+20B9, U+25CC';

export async function ensureCaptureFontsReady(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    await Promise.allSettled([
      document.fonts.load('400 14px "Hakgyoansim Bareondotum"', '가나다'),
      document.fonts.load('700 14px "Hakgyoansim Bareondotum"', '가나다'),
      document.fonts.load('400 20px "Hakgyoansim Badasseugi"', '가나다'),
      document.fonts.load('700 20px "Hakgyoansim Badasseugi"', '가나다'),
      document.fonts.load('400 14px "NanumBarunGothic"', '가나다'),
      document.fonts.load('700 14px "NanumBarunGothic"', '가나다'),
      document.fonts.load('500 14px "Noto Sans Bengali"', 'বাংলা'),
      document.fonts.load('700 14px "Noto Sans Bengali"', 'বাংলা'),
    ]);
    await document.fonts.ready;
  } catch {
    // Ignore font preloading errors gracefully
  }
}

export function getLocalFontEmbedCSS(): Promise<string> {
  if (cachedFontEmbedCssPromise) return cachedFontEmbedCssPromise;

  cachedFontEmbedCssPromise = (async () => {
    const [
      bareondotumReg,
      bareondotumBold,
      badasseugiLight,
      nanumReg,
      nanumBold,
      bengaliMed,
      bengaliBold,
    ] = await Promise.all([
      fetchFontAsDataUrl('/fonts/HakgyoansimBareondotum-Regular.woff2'),
      fetchFontAsDataUrl('/fonts/HakgyoansimBareondotum-Bold.woff2'),
      fetchFontAsDataUrl('/fonts/HakgyoansimBadasseugi-L.woff2'),
      fetchFontAsDataUrl('/fonts/NanumBarunGothic.woff2'),
      fetchFontAsDataUrl('/fonts/NanumBarunGothicBold.woff2'),
      fetchFontAsDataUrl('/fonts/NotoSansBengali-Medium.woff2'),
      fetchFontAsDataUrl('/fonts/NotoSansBengali-Bold.woff2'),
    ]);

    const rules: string[] = [];
    const addRule = (
      family: string,
      dataUrl: string | null,
      weight: string,
      unicodeRange?: string
    ) => {
      if (!dataUrl) return;
      const rangeClause = unicodeRange ? ` unicode-range: ${unicodeRange};` : '';
      rules.push(
        `@font-face { font-family: '${family}'; src: url('${dataUrl}') format('woff2'); font-weight: ${weight}; font-style: normal;${rangeClause} }`
      );
    };

    ['Hakgyoansim Bareondotum', '학교안심 바른돋움'].forEach((family) => {
      addRule(family, bareondotumReg, '100 600');
      addRule(family, bareondotumBold, '700 900');
    });

    [
      'Hakgyoansim Badasseugi',
      '학교안심 받아쓰기',
      '학교안심받아쓰기',
      'HakgyoansimBadasseugiTTF-L',
      'Hakgyoansim Badasseugi TTF L',
      '학교알림받아쓰기',
    ].forEach((family) => {
      addRule(family, badasseugiLight, '400');
    });

    ['NanumBarunGothic', '나눔바른고딕'].forEach((family) => {
      addRule(family, nanumReg, '100 600');
      addRule(family, nanumBold, '700 900');
    });

    // Local static Bengali WOFF2 (500 & 700) prevents variable-font 900 bloating & synthetic bold mismatch
    addRule('Noto Sans Bengali', bengaliMed, '100 600', BENGALI_UNICODE_RANGE);
    addRule('Noto Sans Bengali', bengaliBold || bengaliMed, '700 900', BENGALI_UNICODE_RANGE);

    return rules.join('\n');
  })();

  return cachedFontEmbedCssPromise;
}

export async function captureNodeToPng(
  node: HTMLElement,
  fileName: string,
  options?: { width?: number; height?: number; backgroundColor?: string }
): Promise<void> {
  await ensureCaptureFontsReady();
  const fontEmbedCSS = await getLocalFontEmbedCSS();
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });

  const dataUrl = await toPng(node, {
    pixelRatio: 2.5,
    cacheBust: true,
    fontEmbedCSS,
    backgroundColor: options?.backgroundColor || '#ffffff',
    ...(options?.width ? { width: options.width } : {}),
    ...(options?.height ? { height: options.height } : {}),
  });

  const link = document.createElement('a');
  link.download = fileName;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

interface ScaledPreviewFrameProps {
  targetWidth: number;
  fixedHeight?: number;
  children: React.ReactNode;
  className?: string;
}

export const ScaledPreviewFrame: React.FC<ScaledPreviewFrameProps> = ({
  targetWidth,
  fixedHeight,
  children,
  className = '',
}) => {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.5);
  const [measuredHeight, setMeasuredHeight] = useState<number>(fixedHeight || 460);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const update = () => {
      const availW = outer.clientWidth;
      if (availW > 0) {
        setScale(Math.min(1, availW / targetWidth));
      }
      if (!fixedHeight) {
        const h = inner.scrollHeight || inner.offsetHeight;
        if (h > 0) {
          setMeasuredHeight(h);
        }
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(outer);
    ro.observe(inner);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [targetWidth, fixedHeight]);

  const effectiveH = fixedHeight || measuredHeight;

  return (
    <div
      ref={outerRef}
      className={`w-full relative overflow-hidden mx-auto ${className}`}
      style={{ height: `${Math.max(120, Math.ceil(effectiveH * scale))}px` }}
    >
      <div
        ref={innerRef}
        style={{
          width: `${targetWidth}px`,
          ...(fixedHeight ? { height: `${fixedHeight}px` } : {}),
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        {children}
      </div>
    </div>
  );
};

export type BlogThumbnailStyleId = 'chalkboard';
export type BlogThumbnailTitleBoldness = 'current' | 'bold' | 'extraBold';
export type BlogThumbnailBgTone = 'current' | 'pastel' | 'extraLight';

export interface BlogThumbnailCustomization {
  style?: BlogThumbnailStyleId;
  kicker?: string;
  headline?: string;
  subline?: string;
  badgeNote?: string;
  titleBoldness?: BlogThumbnailTitleBoldness;
  bgTone?: BlogThumbnailBgTone;
}

interface NaverBlogThumbnailCardProps {
  series: BlogSeriesType;
  unitKey: string | number;
  targetLang: SupportedLanguage;
  customization?: BlogThumbnailCustomization;
}

export const NaverBlogThumbnailCard: React.FC<NaverBlogThumbnailCardProps> = ({
  series,
  unitKey,
  targetLang,
  customization,
}) => {
  const uid = useId().replace(/:/g, '');
  const langMeta = getLanguageMeta(targetLang);

  let unitBadge = '1단원';
  let seriesLabel = '교실한국어';
  let defaultHeadline = '';
  let defaultSubline = '';
  let highlightChips: string[] = [];

  if (series === 'classroom') {
    const chNum = typeof unitKey === 'number' ? unitKey : Number(unitKey) || 1;
    const chMeta = CHAPTER_LIST.find((c) => c.ch === chNum) || CHAPTER_LIST[0];
    const items = VOCABULARY_DATA.filter((v) => v.ch === chMeta.ch);
    seriesLabel = '교실한국어';
    unitBadge = `${chMeta.ch}단원`;
    defaultHeadline = `${chMeta.icon} ${getChapterCircledTitle(chMeta.ch, targetLang)}`;
    defaultSubline = `${langMeta.flag} ${langMeta.labelKo} 뜻풀이 · 그림카드·학습지 PDF`;
    highlightChips = items.slice(0, 3).map((item) => item.ko);
  } else if (series === 'verb') {
    const unitId = (typeof unitKey === 'string' && unitKey.startsWith('unit') ? unitKey : 'unit1') as VerbUnitType;
    const uMeta = VERB_UNIT_META.find((u) => u.id === unitId) || VERB_UNIT_META[0];
    const cards = VERB_CARDS_BY_UNIT[uMeta.id] || [];
    seriesLabel = '용언 활용';
    unitBadge = `${uMeta.num}단원`;
    const cleanLabel = uMeta.label.replace(/^[①-㉚]\s*/, '');
    defaultHeadline = cleanLabel;
    defaultSubline = `${uMeta.grammar} 무료 학습지 PDF & 원어민 음성`;
    highlightChips = cards.slice(0, 3).map((c) => c.conjugatedWord);
  } else {
    const pUnitId = (typeof unitKey === 'string' && unitKey.startsWith('unit') ? unitKey : 'unit1') as ParticleUnitId;
    const pIndex = Math.max(0, PARTICLE_UNIT_META.findIndex((u) => u.id === pUnitId));
    const pMeta = PARTICLE_UNIT_META[pIndex] || PARTICLE_UNIT_META[0];
    seriesLabel = '조사 결합';
    unitBadge = `${pIndex + 1}단원`;
    defaultHeadline = pMeta.title;
    defaultSubline = `${pMeta.grammar} 무료 학습지 PDF & 원어민 음성`;

    if (pMeta.layoutType === 'cols5') {
      const items = PARTICLE_COLS_BY_UNIT[pMeta.id] || [];
      highlightChips = items.slice(0, 3).map((item) => item.combinedWord);
    } else {
      const rows = PARTICLE_ROWS_BY_UNIT[pMeta.id] || [];
      highlightChips = rows.slice(0, 2).map((r) => r.fullSentence);
    }
  }

  // Chapter-specific palettes for both Classic & Chapter-Tinted Chalkboard
  const palette =
    series === 'classroom'
      ? {
          accent: '#D94A6B',
          accentDark: '#9F1239',
          accentSoft: '#FFF1F2',
          border: '#FBCFE8',
          classicBg: 'linear-gradient(135deg, #FFF1F2 0%, #FFE4E6 55%, #FDF2F8 100%)',
          // Chalkboard blended with chapter Rose/Coral color
          chalkBg: 'radial-gradient(circle at 28% 22%, #52243A 0%, #371626 62%, #260E1A 100%)',
          chalkFrame: '#A85C6E',
          chalkFrameInner: '#783647',
          chalkAccent: '#FDA4AF',
          chalkBadgeBg: '#E11D48',
          chalkUnderline: '#FB7185',
          chalkChipBg: 'rgba(251, 113, 133, 0.22)',
          chalkChipBorder: 'rgba(253, 164, 175, 0.55)',
          chalkStick: '#FB7185',
        }
      : series === 'verb'
      ? {
          accent: '#7C3AED',
          accentDark: '#4C1D95',
          accentSoft: '#F5F3FF',
          border: '#DDD6FE',
          classicBg: 'linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 55%, #FAF5FF 100%)',
          // Chalkboard blended with chapter Purple color
          chalkBg: 'radial-gradient(circle at 28% 22%, #43246E 0%, #2B164A 62%, #1D0E33 100%)',
          chalkFrame: '#8A63BA',
          chalkFrameInner: '#5D3B8A',
          chalkAccent: '#DDD6FE',
          chalkBadgeBg: '#7C3AED',
          chalkUnderline: '#C084FC',
          chalkChipBg: 'rgba(192, 132, 252, 0.22)',
          chalkChipBorder: 'rgba(221, 214, 254, 0.55)',
          chalkStick: '#C084FC',
        }
      : {
          accent: '#059669',
          accentDark: '#064E3B',
          accentSoft: '#ECFDF5',
          border: '#A7F3D0',
          classicBg: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 55%, #F0FDF4 100%)',
          // Chalkboard blended with chapter Emerald color
          chalkBg: 'radial-gradient(circle at 28% 22%, #1F5B48 0%, #143D30 62%, #0C2A21 100%)',
          chalkFrame: '#4C8F77',
          chalkFrameInner: '#2D6350',
          chalkAccent: '#A7F3D0',
          chalkBadgeBg: '#059669',
          chalkUnderline: '#34D399',
          chalkChipBg: 'rgba(52, 211, 153, 0.22)',
          chalkChipBorder: 'rgba(167, 243, 208, 0.55)',
          chalkStick: '#34D399',
        };

  const kickerText = customization?.kicker?.trim() || `${seriesLabel} · ${unitBadge}`;
  const headlineText = customization?.headline?.trim() || defaultHeadline;
  const sublineText = customization?.subline?.trim() || defaultSubline;
  const badgeNoteText = customization?.badgeNote?.trim() || '플래시카드 · 학습지 PDF 무료!';

  // PINPOINT DESIGN: 용언 1차시 · 교실한국어 1차시 · 조사결합 1차시 전용 아날로그 분필 칠판 대표이미지
  const isVerbUnit1 = series === 'verb' && unitKey === 'unit1';
  const isClassroomUnit1 = series === 'classroom' && Number(unitKey) === 1;
  const isParticleUnit1 = series === 'particle' && unitKey === 'unit1';

  if (isVerbUnit1 || isClassroomUnit1 || isParticleUnit1) {
    const sunGradId = `chalkManduSunGrad-${uid}`;
    const chalkTextFilterId = `chalkTextFilter-${uid}`;
    const chalkLineFilterId = `chalkLineFilter-${uid}`;

    const bgTone: BlogThumbnailBgTone = customization?.bgTone || 'current';
    const titleBoldness: BlogThumbnailTitleBoldness = customization?.titleBoldness || 'current';

    const titleWeightStyle =
      titleBoldness === 'extraBold'
        ? {
            fontWeight: 900,
            WebkitTextStroke: '3.6px rgba(255, 255, 255, 0.98)',
            letterSpacing: '0.03em',
          }
        : titleBoldness === 'bold'
        ? {
            fontWeight: 700,
            WebkitTextStroke: '2.35px rgba(255, 255, 255, 0.94)',
            letterSpacing: '0.025em',
          }
        : {
            fontWeight: 500,
            WebkitTextStroke: '1.35px rgba(255, 255, 255, 0.88)',
            letterSpacing: '0.02em',
          };

    const chalkTheme = isVerbUnit1
      ? bgTone === 'extraLight'
        ? {
            // 용언 대표 보라(#7669A8) - 더더 옅은 파스텔 라벤더
            bg: 'radial-gradient(ellipse at 50% 44%, #B9AFDC 0%, #ACA1D2 56%, #9E92C7 100%)',
            maskFill: '#ACA1D2',
            outerFrame: '#FFFFFF',
            innerFrame: '#F2ECFF',
            ribbonBg: 'linear-gradient(180deg, #7B6AB8 0%, #6856A6 100%)',
            ribbonShadow: '0 8px 22px rgba(42, 30, 82, 0.3)',
            subtitleColor: '#FFFFFF',
            underlineTop: '#FFF49E',
            underlineBottom: '#FFFFFF',
            sublineColor: '#FFF8B8',
            pipeColor: '#F5F0FF',
            shadowSolid: 'rgba(46, 33, 88, 0.65)',
            shadowSoft: 'rgba(34, 22, 70, 0.75)',
            filterShadowHex: '#2E205C',
            filterShadowOpacity: 0.8,
          }
        : bgTone === 'pastel'
        ? {
            // 용언 대표 보라(#7669A8) - 옅은 파스텔 라벤더
            bg: 'radial-gradient(ellipse at 50% 44%, #9588BE 0%, #8678B0 56%, #7769A2 100%)',
            maskFill: '#8678B0',
            outerFrame: '#EFEAFF',
            innerFrame: '#E2D8FD',
            ribbonBg: 'linear-gradient(180deg, #7A69B8 0%, #6856A6 100%)',
            ribbonShadow: '0 8px 22px rgba(34, 24, 68, 0.34)',
            subtitleColor: '#F5F0FF',
            underlineTop: '#FFF2A0',
            underlineBottom: '#EAE2FF',
            sublineColor: '#FFF5AA',
            pipeColor: '#EAE2FF',
            shadowSolid: 'rgba(38, 26, 74, 0.6)',
            shadowSoft: 'rgba(28, 18, 58, 0.7)',
            filterShadowHex: '#281B52',
            filterShadowOpacity: 0.72,
          }
        : {
            bg: 'radial-gradient(ellipse at 50% 44%, #645B88 0%, #564E78 56%, #4A436B 100%)',
            maskFill: '#564E78',
            outerFrame: '#DDD4F6',
            innerFrame: '#CFC4EE',
            ribbonBg: 'linear-gradient(180deg, #9887CF 0%, #8674BF 100%)',
            ribbonShadow: '0 8px 22px rgba(24, 18, 44, 0.36)',
            subtitleColor: '#E5DCFD',
            underlineTop: '#F5E59A',
            underlineBottom: '#D6C8F4',
            sublineColor: '#F7E89A',
            pipeColor: '#D5C7F2',
            shadowSolid: 'rgba(18, 13, 34, 0.62)',
            shadowSoft: 'rgba(14, 9, 28, 0.72)',
            filterShadowHex: '#130D24',
            filterShadowOpacity: 0.64,
          }
      : isClassroomUnit1
      ? bgTone === 'extraLight'
        ? {
            // 교실한국어 대표 핑크(#F2AEC4/#D94A6B) - 더더 옅은 파스텔 블러쉬 핑크
            bg: 'radial-gradient(ellipse at 50% 44%, #F2A8BE 0%, #EB98B1 56%, #E288A3 100%)',
            maskFill: '#E996AF',
            outerFrame: '#FFFFFF',
            innerFrame: '#FFF0F5',
            ribbonBg: 'linear-gradient(180deg, #D1476B 0%, #BC375B 100%)',
            ribbonShadow: '0 8px 22px rgba(112, 24, 54, 0.3)',
            subtitleColor: '#FFFFFF',
            underlineTop: '#FFF6A6',
            underlineBottom: '#FFFFFF',
            sublineColor: '#FFF9BE',
            pipeColor: '#FFF2F6',
            shadowSolid: 'rgba(128, 28, 62, 0.64)',
            shadowSoft: 'rgba(104, 18, 48, 0.74)',
            filterShadowHex: '#7A1A3B',
            filterShadowOpacity: 0.8,
          }
        : bgTone === 'pastel'
        ? {
            // 교실한국어 대표 코랄-로즈(#D94A6B) - 옅은 파스텔 로즈 핑크
            bg: 'radial-gradient(ellipse at 50% 44%, #E37C9B 0%, #D96B8D 56%, #CC5C7E 100%)',
            maskFill: '#D6698B',
            outerFrame: '#FFF0F5',
            innerFrame: '#FFE0EB',
            ribbonBg: 'linear-gradient(180deg, #CE4469 0%, #B93458 100%)',
            ribbonShadow: '0 8px 22px rgba(104, 20, 48, 0.32)',
            subtitleColor: '#FFF5F8',
            underlineTop: '#FFF4A3',
            underlineBottom: '#FFE4EE',
            sublineColor: '#FFF7B0',
            pipeColor: '#FFE4EE',
            shadowSolid: 'rgba(116, 24, 56, 0.58)',
            shadowSoft: 'rgba(92, 16, 44, 0.68)',
            filterShadowHex: '#6E1635',
            filterShadowOpacity: 0.72,
          }
        : {
            // 교실한국어 대표 코랄-로즈 핑크(#D94A6B)를 살린 맑고 선명한 로즈 칠판 (팥죽색 제거)
            bg: 'radial-gradient(ellipse at 50% 44%, #C7446B 0%, #B5385E 56%, #9E2D50 100%)',
            maskFill: '#B1365B',
            outerFrame: '#FFE4EE',
            innerFrame: '#FFC8DC',
            ribbonBg: 'linear-gradient(180deg, #EB6C90 0%, #D94A6B 100%)',
            ribbonShadow: '0 8px 22px rgba(96, 18, 44, 0.34)',
            subtitleColor: '#FFE8F0',
            underlineTop: '#FFF0A0',
            underlineBottom: '#FFC8DC',
            sublineColor: '#FFF2A6',
            pipeColor: '#FFC8DC',
            shadowSolid: 'rgba(84, 14, 38, 0.58)',
            shadowSoft: 'rgba(62, 10, 28, 0.68)',
            filterShadowHex: '#520D25',
            filterShadowOpacity: 0.64,
          }
      : bgTone === 'extraLight'
      ? {
          // 조사결합 대표 에메랄드/민트(#3E8E7E/#8BC7BB) - 더더 옅은 파스텔 민트
          bg: 'radial-gradient(ellipse at 50% 44%, #93C9BD 0%, #83BEB1 56%, #73B2A4 100%)',
          maskFill: '#83BEB1',
          outerFrame: '#FFFFFF',
          innerFrame: '#E8FBF4',
          ribbonBg: 'linear-gradient(180deg, #327B6A 0%, #246858 100%)',
          ribbonShadow: '0 8px 22px rgba(14, 48, 40, 0.3)',
          subtitleColor: '#FFFFFF',
          underlineTop: '#FFF5A6',
          underlineBottom: '#FFFFFF',
          sublineColor: '#FFF9BC',
          pipeColor: '#F0FDF8',
          shadowSolid: 'rgba(18, 58, 48, 0.64)',
          shadowSoft: 'rgba(12, 44, 36, 0.75)',
          filterShadowHex: '#123B31',
          filterShadowOpacity: 0.8,
        }
      : bgTone === 'pastel'
      ? {
          // 조사결합 대표 에메랄드/민트(#3E8E7E) - 옅은 파스텔 세이지 민트
          bg: 'radial-gradient(ellipse at 50% 44%, #659E91 0%, #569083 56%, #488074 100%)',
          maskFill: '#569083',
          outerFrame: '#E8FBF4',
          innerFrame: '#D2F5E9',
          ribbonBg: 'linear-gradient(180deg, #357E6D 0%, #276B5B 100%)',
          ribbonShadow: '0 8px 22px rgba(12, 42, 34, 0.34)',
          subtitleColor: '#EEFCF7',
          underlineTop: '#FFF3A0',
          underlineBottom: '#D6F7EC',
          sublineColor: '#FFF6AE',
          pipeColor: '#D6F7EC',
          shadowSolid: 'rgba(16, 52, 44, 0.6)',
          shadowSoft: 'rgba(10, 38, 32, 0.7)',
          filterShadowHex: '#10362D',
          filterShadowOpacity: 0.72,
        }
      : {
          // 조사결합 대표 에메랄드/민트를 흰색 분필 가독성이 높도록 2톤 짙게 정제한 더스티 에메랄드 칠판
          bg: 'radial-gradient(ellipse at 50% 44%, #37685E 0%, #2C584F 56%, #22473F 100%)',
          maskFill: '#2C584F',
          outerFrame: '#C9F2E5',
          innerFrame: '#A8E6D3',
          ribbonBg: 'linear-gradient(180deg, #4B9B87 0%, #3B8573 100%)',
          ribbonShadow: '0 8px 22px rgba(10, 32, 26, 0.38)',
          subtitleColor: '#D2F7EB',
          underlineTop: '#F7E89A',
          underlineBottom: '#A7EAD5',
          sublineColor: '#F9EC9E',
          pipeColor: '#A7EAD5',
          shadowSolid: 'rgba(10, 28, 22, 0.64)',
          shadowSoft: 'rgba(7, 22, 18, 0.74)',
          filterShadowHex: '#0A1E18',
          filterShadowOpacity: 0.64,
        };

    let chalkHeadline = headlineText;
    let chalkSubline = sublineText;

    if (isVerbUnit1) {
      const uMeta = VERB_UNIT_META[0];
      const formattedGrammar = uMeta.grammar.replace(
        /\[([^\]]+)\]/,
        (_, inner: string) => `[ ${inner.trim()} ]`
      );
      chalkHeadline = customization?.headline?.trim() || defaultHeadline;
      chalkSubline = customization?.subline?.trim() || `${formattedGrammar} 무료 학습지 PDF`;
    } else if (isClassroomUnit1) {
      const ch1Meta = CHAPTER_THEME_TRANSLATIONS[1];
      const defaultClassroomHeadline = ch1Meta ? `${ch1Meta.ko} 표현` : '기본 표현';
      chalkHeadline = customization?.headline?.trim() || defaultClassroomHeadline;
      chalkSubline =
        customization?.subline?.trim() || `${langMeta.labelKo} 뜻풀이 · 무료 학습지 PDF`;
    } else {
      const pMeta = PARTICLE_UNIT_META[0];
      chalkHeadline = customization?.headline?.trim() || pMeta.title;
      chalkSubline = customization?.subline?.trim() || `${pMeta.grammar} 무료 학습지 PDF`;
    }

    const chalkExamples = highlightChips.slice(0, 3);
    const titleFontSize = chalkHeadline.length > 15 ? '88px' : '106px';
    const exampleFontSize = chalkExamples.join('').length > 10 ? '47px' : '53px';

    const svgDropShadow = `drop-shadow(0 4px 5px ${chalkTheme.shadowSolid})`;

    return (
      <div
        style={{
          width: '1000px',
          height: '1000px',
          background: chalkTheme.bg,
          fontFamily: FONT_HAND,
        }}
        className="relative overflow-hidden select-none box-border"
      >
        {/* Soft Chalkboard Eraser Wipes & Subtle Dusty Grain */}
        <div
          style={{
            background:
              'radial-gradient(ellipse 420px 180px at 72% 24%, rgba(255,255,255,0.07) 0%, transparent 72%), radial-gradient(ellipse 460px 210px at 32% 45%, rgba(255,255,255,0.055) 0%, transparent 70%), radial-gradient(ellipse 380px 170px at 66% 74%, rgba(255,255,255,0.045) 0%, transparent 72%), linear-gradient(155deg, rgba(255,255,255,0.03) 0%, transparent 35%, rgba(12,10,20,0.14) 100%)',
          }}
          className="absolute inset-0 pointer-events-none"
        />
        <svg
          viewBox="0 0 1000 1000"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            {/* Authentic Dry-Chalk Lettering Filter: organic chalk edge + fine under-written powdery pores + readability shadow */}
            <filter id={chalkTextFilterId} x="-6%" y="-14%" width="112%" height="136%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.075 0.11"
                numOctaves="2"
                seed="7"
                result="edgeNoise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="edgeNoise"
                scale="1.45"
                xChannelSelector="R"
                yChannelSelector="G"
                result="roughText"
              />
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.58 0.48"
                numOctaves="2"
                seed="19"
                result="chalkPores"
              />
              <feColorMatrix
                in="chalkPores"
                type="matrix"
                values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.45 -0.14"
                result="poreAlpha"
              />
              <feComponentTransfer in="poreAlpha" result="dryMask">
                <feFuncA type="table" tableValues="0.46 0.7 0.92 1 1 1" />
              </feComponentTransfer>
              <feComposite in="roughText" in2="dryMask" operator="in" result="dryChalk" />
              <feDropShadow
                dx="0"
                dy="4"
                stdDeviation="2.6"
                floodColor={chalkTheme.filterShadowHex}
                floodOpacity={chalkTheme.filterShadowOpacity}
              />
            </filter>

            {/* Dry-Chalk Horizontal Stroke Filter for Underlines & Flourish */}
            <filter id={chalkLineFilterId} x="-5%" y="-25%" width="110%" height="160%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.035 0.38"
                numOctaves="2"
                seed="13"
                result="streakNoise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="streakNoise"
                scale="2.1"
                xChannelSelector="R"
                yChannelSelector="G"
                result="roughLine"
              />
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.48 0.65"
                numOctaves="2"
                seed="29"
                result="linePores"
              />
              <feColorMatrix
                in="linePores"
                type="matrix"
                values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.5 -0.18"
                result="lineMask"
              />
              <feComponentTransfer in="lineMask" result="dryLineMask">
                <feFuncA type="table" tableValues="0.38 0.64 0.9 1 1" />
              </feComponentTransfer>
              <feComposite in="roughLine" in2="dryLineMask" operator="in" result="dryChalkLine" />
              <feDropShadow
                dx="0"
                dy="3"
                stdDeviation="2.2"
                floodColor={chalkTheme.filterShadowHex}
                floodOpacity="0.55"
              />
            </filter>
          </defs>

          {/* Delicate Diagonal Chalk-Eraser Smudge Streaks */}
          <path
            d="M 540 165 Q 690 135, 840 185"
            stroke="#FFFFFF"
            strokeWidth="36"
            strokeLinecap="round"
            strokeOpacity="0.036"
            fill="none"
          />
          <path
            d="M 105 415 Q 290 365, 495 430"
            stroke="#FFFFFF"
            strokeWidth="44"
            strokeLinecap="round"
            strokeOpacity="0.042"
            fill="none"
          />
          <path
            d="M 590 330 Q 765 290, 910 340"
            stroke="#FFFFFF"
            strokeWidth="32"
            strokeLinecap="round"
            strokeOpacity="0.032"
            fill="none"
          />
          <path
            d="M 355 685 Q 585 640, 815 705"
            stroke="#FFFFFF"
            strokeWidth="42"
            strokeLinecap="round"
            strokeOpacity="0.032"
            fill="none"
          />
          {/* Subtle Chalk Dust Specks */}
          <circle cx="145" cy="295" r="1.4" fill="#FFFFFF" fillOpacity="0.2" />
          <circle cx="825" cy="215" r="1.3" fill="#FFFFFF" fillOpacity="0.18" />
          <circle cx="770" cy="485" r="1.5" fill="#FFFFFF" fillOpacity="0.16" />
          <circle cx="205" cy="590" r="1.2" fill="#FFFFFF" fillOpacity="0.16" />
          <circle cx="875" cy="645" r="1.4" fill="#FFFFFF" fillOpacity="0.16" />
          <circle cx="155" cy="835" r="1.3" fill="#FFFFFF" fillOpacity="0.18" />

          {/* Outer Chapter-Tinted Chalk Frame Line */}
          <rect
            x="34"
            y="34"
            width="932"
            height="932"
            fill="none"
            stroke={chalkTheme.outerFrame}
            strokeWidth="4.5"
            strokeOpacity="0.9"
          />
          {/* Inner Chapter-Tinted Chalk Frame Line */}
          <rect
            x="49"
            y="49"
            width="902"
            height="902"
            fill="none"
            stroke={chalkTheme.innerFrame}
            strokeWidth="2.8"
            strokeOpacity="0.82"
          />
        </svg>

        {/* Left-Edge Flush Chapter Ribbon Pill Badge */}
        <div
          style={{
            position: 'absolute',
            top: '82px',
            left: '0px',
            background: chalkTheme.ribbonBg,
            borderRadius: '0 999px 999px 0',
            padding: '20px 56px 20px 94px',
            boxShadow: chalkTheme.ribbonShadow,
          }}
          className="z-20 flex items-center"
        >
          <span
            style={{
              fontFamily: FONT_HAND,
              fontSize: '45px',
              fontWeight: 500,
              lineHeight: 1.12,
              color: '#FFFFFF',
              letterSpacing: '0.02em',
              WebkitTextStroke: '0.5px rgba(255, 255, 255, 0.78)',
              textShadow: `0 3px 0 ${chalkTheme.shadowSolid}, 0 5px 10px ${chalkTheme.shadowSoft}`,
            }}
          >
            {kickerText}
          </span>
        </div>

        {/* Main Centered Content Stack */}
        <div
          style={{
            padding: '210px 76px 78px',
          }}
          className="relative z-10 w-full h-full flex flex-col justify-between items-center box-border"
        >
          {/* Center Title Block */}
          <div className="flex flex-col items-center text-center w-full">
            <div
              style={{
                fontFamily: FONT_HAND,
                fontSize: '43px',
                fontWeight: 500,
                lineHeight: 1.2,
                color: chalkTheme.subtitleColor,
                letterSpacing: '0.015em',
                filter: `url(#${chalkTextFilterId})`,
              }}
            >
              해볼쌤의 초등·다문화 한국어
            </div>

            {/* Grouped [Main Title + Chalk Underline + Yellow Subline] Shifted Slightly Downward */}
            <div
              style={{ marginTop: '38px' }}
              className="flex flex-col items-center text-center w-full"
            >
              <h1
                style={{
                  fontFamily: FONT_HAND,
                  fontSize: titleFontSize,
                  fontWeight: titleWeightStyle.fontWeight,
                  lineHeight: 1.14,
                  color: '#FFFFFF',
                  letterSpacing: titleWeightStyle.letterSpacing,
                  WebkitTextStroke: titleWeightStyle.WebkitTextStroke,
                  filter: `url(#${chalkTextFilterId})`,
                }}
                className="break-keep max-w-[840px] whitespace-pre-line m-0"
              >
                {chalkHeadline}
              </h1>

              {/* Dry-Chalk Hand-Drawn Pastel Yellow + Chapter Double Underline */}
              <svg
                width="740"
                height="36"
                viewBox="0 0 740 36"
                fill="none"
                style={{ filter: `url(#${chalkLineFilterId})` }}
                className="mt-3 mb-9"
                aria-hidden="true"
              >
                {/* Upper Slender Dry-Chalk Yellow Stroke */}
                <path
                  d="M 16 17 C 215 6, 510 5, 675 13"
                  stroke={chalkTheme.underlineTop}
                  strokeWidth="5.2"
                  strokeLinecap="round"
                  strokeOpacity="0.94"
                />
                {/* Overlapping Lower Dry-Chalk Yellow/Chapter Stroke */}
                <path
                  d="M 78 27 C 275 15, 535 14, 724 23"
                  stroke={chalkTheme.underlineTop}
                  strokeWidth="4.6"
                  strokeLinecap="round"
                  strokeOpacity="0.86"
                />
                <path
                  d="M 46 31 C 250 21, 515 20, 696 27"
                  stroke={chalkTheme.underlineBottom}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeOpacity="0.72"
                />
              </svg>

              <p
                style={{
                  fontFamily: FONT_HAND,
                  fontSize: '47px',
                  fontWeight: 500,
                  lineHeight: 1.25,
                  color: chalkTheme.sublineColor,
                  letterSpacing: '0.015em',
                  WebkitTextStroke: '0.35px rgba(250, 240, 170, 0.65)',
                  filter: `url(#${chalkTextFilterId})`,
                }}
                className="max-w-[820px] break-keep m-0"
              >
                {chalkSubline}
              </p>
            </div>
          </div>

          {/* Bottom Row: 80%-Scaled Homepage Mandu White-Chalk Sketch (Colored Sun Accent) + Pipe Examples + White Chalk Flourish */}
          <div className="flex items-center justify-center gap-6 w-full pt-4">
            {/* 80%-Scaled (117px) White-Chalk Outline Sketch Replica of Homepage ManduMascot Logo */}
            <div className="shrink-0" style={{ width: '117px', height: '117px' }}>
              <svg
                width="117"
                height="117"
                viewBox="0 0 120 120"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                style={{ filter: svgDropShadow }}
                aria-hidden="true"
              >
                <defs>
                  {/* Original Homepage Sun Color Softly Harmonized for Chalkboard */}
                  <radialGradient id={sunGradId} cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFF59D" />
                    <stop offset="50%" stopColor="#FBBF24" />
                    <stop offset="92%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#D97706" />
                  </radialGradient>
                </defs>

                {/* Plump Dumpling Body (Exact ManduMascot path) */}
                <path
                  d="M60 22C42 22 24 34 19 55C14 74 22 96 42 103C54 107 72 107 86 101C102 94 108 72 103 54C97 34 78 22 60 22Z"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Top Crown Pleats / Crimps */}
                <path
                  d="M48 24C44 14 54 12 59 20C63 12 73 14 69 24"
                  fill={chalkTheme.maskFill}
                  stroke="#FFFFFF"
                  strokeWidth="3.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M38 31C39 22 47 21 51 27"
                  stroke="#FFFFFF"
                  strokeWidth="2.7"
                  strokeLinecap="round"
                />
                <path
                  d="M68 27C72 21 80 22 81 31"
                  stroke="#FFFFFF"
                  strokeWidth="2.7"
                  strokeLinecap="round"
                />
                <path
                  d="M58 20L60 27"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Cheek Blush Stitch Accents */}
                <path
                  d="M34 73L36 76 M38 73L40 76 M42 73L44 76"
                  stroke="#FFFFFF"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeOpacity="0.9"
                />
                <path
                  d="M80 73L82 76 M84 73L86 76 M88 73L90 76"
                  stroke="#FFFFFF"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeOpacity="0.9"
                />

                {/* Big Sparkly Eyes */}
                <ellipse cx="44" cy="62" rx="5.2" ry="5.8" fill="#FFFFFF" />
                <circle cx="42.4" cy="59.8" r="1.9" fill={chalkTheme.maskFill} />
                <ellipse cx="78" cy="62" rx="5.2" ry="5.8" fill="#FFFFFF" />
                <circle cx="76.4" cy="59.8" r="1.9" fill={chalkTheme.maskFill} />

                {/* Happy Open Smiling Mouth */}
                <path
                  d="M52 70C52 82 70 82 70 70Z"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M56 76C59 73.5 63 73.5 66 76"
                  stroke="#FFFFFF"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeOpacity="0.85"
                />

                {/* Right Resting Hand */}
                <ellipse
                  cx="94"
                  cy="80"
                  rx="5.2"
                  ry="6.2"
                  fill={chalkTheme.maskFill}
                  stroke="#FFFFFF"
                  strokeWidth="2.8"
                />

                {/* Iconic Little Smiling Sun Hugged on Left — Gently Tinted with Original Sun Color */}
                <g>
                  <circle cx="28" cy="80" r="15" fill="#FEF08A" opacity="0.22" />
                  <circle cx="28" cy="80" r="12.2" fill={chalkTheme.maskFill} />
                  {/* 8 Warm Golden Sun Rays */}
                  <path d="M28 59.5L28 64.5" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M28 95.5L28 100.5" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M7.5 80L12.5 80" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M43.5 80L48.5 80" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M13.8 65.8L17.4 69.4" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M38.6 90.6L42.2 94.2" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M13.8 94.2L17.4 90.6" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M38.6 69.4L42.2 65.8" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />

                  {/* Colored Sun Body (Soft Original Sun Palette) */}
                  <circle
                    cx="28"
                    cy="80"
                    r="11"
                    fill={`url(#${sunGradId})`}
                    fillOpacity="0.9"
                    stroke="#FDE68A"
                    strokeWidth="2.1"
                  />
                  {/* Sun Happy Smiling Face */}
                  <circle cx="24.5" cy="78" r="1.4" fill="#451A03" />
                  <circle cx="31.5" cy="78" r="1.4" fill="#451A03" />
                  <path
                    d="M26 81.5C27 83.4 29 83.4 30 81.5"
                    stroke="#451A03"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <circle cx="23" cy="80.6" r="1.2" fill="#F87171" opacity="0.8" />
                  <circle cx="33" cy="80.6" r="1.2" fill="#F87171" opacity="0.8" />
                </g>

                {/* Dumpling Left Hand Hugging Around Sun (White Chalk Outline) */}
                <path
                  d="M34 88C31 89 27 89 25 86C23 83 25 80 28 80C32 80 35 83 37 87Z"
                  fill={chalkTheme.maskFill}
                  stroke="#FFFFFF"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Right: Pipe-Separated Example Words + Sweeping White Chalk Flourish */}
            <div className="flex flex-col items-center">
              <div
                style={{
                  fontFamily: FONT_HAND,
                  fontSize: exampleFontSize,
                  fontWeight: 500,
                  lineHeight: 1.2,
                  color: '#FFFFFF',
                  letterSpacing: '0.02em',
                  WebkitTextStroke: '0.45px rgba(255, 255, 255, 0.72)',
                  filter: `url(#${chalkTextFilterId})`,
                }}
                className="flex items-center gap-5 whitespace-nowrap"
              >
                {chalkExamples.map((word, idx) => (
                  <React.Fragment key={idx}>
                    <span>{word}</span>
                    {idx < chalkExamples.length - 1 && (
                      <span style={{ color: chalkTheme.pipeColor }}>|</span>
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* White Dry-Chalk Hand-Drawn Sweeping Z-Flourish Underline */}
              <svg
                width="520"
                height="48"
                viewBox="0 0 520 48"
                fill="none"
                style={{ filter: `url(#${chalkLineFilterId})` }}
                className="mt-2.5"
                aria-hidden="true"
              >
                <path
                  d="M 10 30 C 145 9, 286 5, 355 14 C 316 21, 222 31, 200 37 C 266 36, 392 22, 508 13"
                  stroke="#FFFFFF"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity="0.92"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // CHAPTER-COLOR BLENDED CHALKBOARD (나머지 단원/트랙은 동기화 지시 전까지 기존 유지)
  return (
    <div
      style={{
        width: '1000px',
        height: '1000px',
        background: palette.chalkBg,
        fontFamily: FONT_GOTHIC,
        border: `24px solid ${palette.chalkFrame}`,
        boxShadow: `inset 0 0 0 7px ${palette.chalkFrameInner}, inset 0 0 90px rgba(0,0,0,0.34)`,
      }}
      className="relative flex flex-col justify-between p-14 text-white overflow-hidden select-none box-border"
    >
      {/* Subtle chapter-colored chalk glow */}
      <div
        style={{
          background: `radial-gradient(circle, ${palette.chalkUnderline}33 0%, transparent 70%)`,
        }}
        className="absolute -top-24 -right-24 w-[460px] h-[460px] rounded-full pointer-events-none"
      />

      {/* Top Chalk Header */}
      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            style={{ backgroundColor: palette.chalkBadgeBg }}
            className="px-5 py-2 rounded-xl text-[24px] font-black text-white shadow-md"
          >
            {kickerText}
          </span>
        </div>
        <div className="text-[22px] font-bold text-white/90 flex items-center gap-2">
          <span>{langMeta.flag}</span>
          <span>{langMeta.labelKo} 안내</span>
        </div>
      </div>

      {/* Center Chalkboard Main Title */}
      <div className="relative z-10 my-auto flex flex-col items-center text-center px-3">
        <div
          style={{ color: palette.chalkAccent }}
          className="text-[27px] font-bold tracking-tight mb-4"
        >
          해볼쌤의 초등·다문화 한국어
        </div>

        <h1
          style={{
            fontFamily: FONT_HAND,
            WebkitTextStroke: '0.8px #FFFFFF',
            textShadow: '0 4px 18px rgba(0,0,0,0.34)',
          }}
          className="text-[78px] leading-[1.16] font-black text-white break-keep max-w-[840px] whitespace-pre-line"
        >
          {headlineText}
        </h1>

        {/* Hand-drawn Chapter-Color + Yellow Chalk Underline */}
        <svg
          width="540"
          height="28"
          viewBox="0 0 540 28"
          fill="none"
          className="mt-3 mb-7 opacity-95"
          aria-hidden="true"
        >
          <path
            d="M12 16 C 150 6, 370 5, 528 15"
            stroke={palette.chalkUnderline}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M70 23 C 200 17, 350 17, 470 22"
            stroke="#FDE047"
            strokeWidth="4"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
        </svg>

        <p className="text-[31px] font-bold text-[#FEF9C3] max-w-[790px] break-keep leading-snug">
          {sublineText}
        </p>

        {/* 2~3 Big Chapter-Tinted Chalk Example Words */}
        {highlightChips.length > 0 && (
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4 max-w-[840px]">
            {highlightChips.map((chip, idx) => (
              <div
                key={idx}
                style={{
                  fontFamily: FONT_HAND,
                  backgroundColor: palette.chalkChipBg,
                  borderColor: palette.chalkChipBorder,
                }}
                className="px-7 py-3 rounded-2xl border-2 text-[37px] font-black text-white"
              >
                {chip}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Friendly Teacher Mascot + Chapter-Colored Chalk Tray */}
      <div className="relative z-10 flex items-end justify-between gap-5 pt-4 border-t border-white/20">
        <div className="flex items-center gap-4">
          <div className="w-24 h-24 rounded-3xl bg-[#FFFDF7] shadow-lg flex items-center justify-center p-2 shrink-0">
            <ManduMascot size="sm" interactive={false} />
          </div>
          <div className="bg-[#FFFDF7] text-slate-900 px-6 py-4 rounded-2xl rounded-bl-sm shadow-md">
            <div style={{ color: palette.accentDark }} className="text-[24px] font-black leading-snug">
              {badgeNoteText}
            </div>
            <div className="text-[19px] font-bold text-slate-500 mt-1">
              해볼한국어 · haebol.com
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 pb-2">
          <span className="w-12 h-3 rounded-sm bg-white/95 inline-block" />
          <span
            style={{ backgroundColor: palette.chalkStick }}
            className="w-12 h-3 rounded-sm inline-block"
          />
          <span className="w-10 h-3 rounded-sm bg-[#FDE047]/95 inline-block" />
        </div>
      </div>
    </div>
  );
};

interface SeriesFirstFlashcardCaptureCardProps {
  series: BlogSeriesType;
  unitKey: string | number;
  targetLang: SupportedLanguage;
}

export const SeriesFirstFlashcardCaptureCard: React.FC<SeriesFirstFlashcardCaptureCardProps> = ({
  series,
  unitKey,
  targetLang,
}) => {
  const langMeta = getLanguageMeta(targetLang);

  if (series === 'classroom') {
    const chNum = typeof unitKey === 'number' ? unitKey : Number(unitKey) || 1;
    const items = VOCABULARY_DATA.filter((v) => v.ch === chNum);
    const item = items[0] || VOCABULARY_DATA[0];
    const meaning = (item as unknown as Record<string, string>)[targetLang] || item.en;

    return (
      <div
        style={{ width: '760px', minHeight: '490px', fontFamily: FONT_GOTHIC }}
        className="relative rounded-xl border-4 border-pink-300 bg-gradient-to-b from-pink-50 via-[#FFF4F7] to-rose-50/80 p-7 flex flex-col justify-between shadow-sm select-none box-border"
      >
        {/* Top Metadata Row (No Interactive Close/Action Chrome) */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 px-3 py-1 rounded-sm bg-pink-100 border border-pink-200 text-rose-800 text-xs font-black">
            <span className="w-2 h-2 rounded-xs bg-rose-500" />
            <span>교실한국어 {chNum}단원 · 1번 낱말 카드</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-2.5 py-1 rounded-sm bg-white border border-purple-200 text-purple-900 text-xs font-black flex items-center gap-1.5 shadow-2xs">
              <span>{langMeta.flag}</span>
              <span>{langMeta.labelKo} ({langMeta.nativeName})</span>
            </div>
            <div className="w-9 h-9 rounded-md bg-white border border-pink-300 flex items-center justify-center text-rose-600 shadow-2xs">
              <Volume2 className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Center Content */}
        <div className="flex flex-col items-center text-center my-auto py-4">
          <div className="w-28 h-28 mb-3 flex items-center justify-center drop-shadow-xs">
            <VocabVisual item={item} size="card" />
          </div>

          <div className="flex items-center justify-center gap-3 my-1">
            <h3
              style={{
                fontFamily: FONT_HAND,
                fontWeight: 900,
                WebkitTextStroke: '0.6px currentColor',
              }}
              className="text-5xl font-black text-slate-900 leading-tight"
            >
              {item.ko}
            </h3>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-rose-100 text-rose-700 border border-rose-200">
              <Volume2 className="w-5 h-5" />
            </span>
          </div>

          {item.romaja && (
            <div className="mt-2 px-4 py-0.5 bg-pink-100/90 text-rose-950 text-base font-bold rounded-sm border border-pink-200">
              [{item.romaja}]
            </div>
          )}

          {/* Multilingual Meaning Card */}
          <div className="mt-4 w-full max-w-lg bg-white rounded-md px-5 py-3 border-2 border-pink-300 shadow-sm flex items-center justify-center gap-3">
            <span className="text-2xl leading-none">{langMeta.flag}</span>
            <span className={`text-2xl font-black text-rose-900 ${langMeta.fontClass || ''}`}>
              {meaning}
            </span>
          </div>

          {/* Sample Sentence with Speaker UI */}
          {item.samplePhrase && (
            <div className="mt-3.5 px-5 py-2.5 bg-white/95 rounded-md border border-pink-200 shadow-xs max-w-lg w-full flex flex-col items-center gap-1">
              <div className="flex items-center gap-2 text-slate-800">
                <Volume2 className="w-4 h-4 text-rose-600 shrink-0" />
                <p style={{ fontFamily: FONT_HAND }} className="text-lg font-bold">
                  "{item.samplePhrase}"
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="text-center text-[11px] font-bold text-rose-700/75">
          해볼한국어 • 교실 필수 어휘 플래시카드
        </div>
      </div>
    );
  }

  if (series === 'verb') {
    const unitId = (typeof unitKey === 'string' && unitKey.startsWith('unit') ? unitKey : 'unit1') as VerbUnitType;
    const uMeta = VERB_UNIT_META.find((u) => u.id === unitId) || VERB_UNIT_META[0];
    const cards = VERB_CARDS_BY_UNIT[uMeta.id] || VERB_CARDS_BY_UNIT.unit1;
    const card = cards[0];
    const magicData = getFlashcardMagicData(card.baseWord, uMeta.id);
    const baseM = card.meanings[targetLang] || card.meanings.en;
    const conjM = getVerbConjugatedMeaning(card.id, targetLang) || baseM;
    const meaning = conjM !== baseM ? `${baseM} → ${conjM}` : baseM;

    return (
      <div
        style={{ width: '760px', minHeight: '490px', fontFamily: FONT_GOTHIC }}
        className="relative rounded-xl border-4 border-purple-300 bg-gradient-to-b from-purple-50 via-[#FAF5FF] to-purple-100/70 p-7 flex flex-col justify-between shadow-sm select-none box-border"
      >
        {/* Top Metadata */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 px-3 py-1 rounded-sm bg-purple-100 border border-purple-200 text-purple-900 text-xs font-black">
            <Sparkles className="w-3.5 h-3.5 text-purple-600" />
            <span>용언 활용 {uMeta.num}단원 ({uMeta.grammar}) · 1번 카드</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-2.5 py-1 rounded-sm bg-white border border-purple-200 text-purple-900 text-xs font-black flex items-center gap-1.5 shadow-2xs">
              <span>{langMeta.flag}</span>
              <span>{langMeta.labelKo}</span>
            </div>
            <div className="w-9 h-9 rounded-md bg-white border border-purple-300 flex items-center justify-center text-purple-700 shadow-2xs">
              <Volume2 className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Center Content */}
        <div className="flex flex-col items-center text-center my-auto py-4">
          <div className="w-26 h-26 mb-3 flex items-center justify-center drop-shadow-xs">
            {card.illustrationSvg ? (
              <img src={card.illustrationSvg} alt={card.baseWord} className="w-full h-full object-contain" />
            ) : (
              <span className="text-6xl">{card.emojiIcon || '📖'}</span>
            )}
          </div>

          {/* Base -> Conjugated Visual Transformation */}
          <div className="flex flex-wrap items-center justify-center gap-4 my-2">
            <div className="px-4 py-2 bg-white/95 rounded-md border border-purple-200 shadow-2xs flex items-baseline">
              <span
                style={{ fontFamily: FONT_HAND, fontWeight: 900 }}
                className="text-3xl text-slate-800"
              >
                {magicData.baseStem}
              </span>
              <span
                style={{ fontFamily: FONT_HAND, fontWeight: 900 }}
                className="text-3xl text-blue-600"
              >
                {magicData.baseEnding}
              </span>
            </div>

            <span className="text-2xl font-black text-purple-500">→</span>

            <div className="px-5 py-2 bg-white rounded-md border-2 border-purple-300 shadow-sm flex items-center gap-2">
              <div
                style={{
                  fontFamily: FONT_HAND,
                  fontWeight: 900,
                  WebkitTextStroke: '0.6px currentColor',
                }}
                className="text-4xl leading-tight inline-flex items-center"
              >
                {magicData.prefixAdverb && (
                  <span style={{ color: magicData.prefixColor || '#16A34A' }} className="mr-2">
                    {magicData.prefixAdverb}
                  </span>
                )}

                {magicData.isFullWordMagic && magicData.fullConjugatedWord ? (
                  <span style={{ color: '#9333EA' }}>{magicData.fullConjugatedWord}</span>
                ) : (
                  <>
                    {magicData.magicStemChars ? (
                      magicData.magicStemChars.map((ch, idx) => (
                        <span key={idx} style={{ color: ch.color }}>
                          {ch.char}
                        </span>
                      ))
                    ) : (
                      <span style={{ color: magicData.magicStemColor }}>{magicData.magicStem}</span>
                    )}

                    {magicData.midAdverb && (
                      <span style={{ color: magicData.midAdverbColor || '#16A34A' }} className="mx-1.5">
                        {magicData.midAdverb}
                      </span>
                    )}

                    <span style={{ color: magicData.magicEndingColor }}>
                      {uMeta.id === 'unit12' && magicData.midAdverb ? magicData.fallingRedEnding : magicData.magicEnding}
                    </span>
                  </>
                )}
              </div>
              <Volume2 className="w-5 h-5 text-purple-600 shrink-0" />
            </div>
          </div>

          {/* Multilingual Meaning */}
          <div className="mt-3.5 px-5 py-1.5 bg-purple-100/95 text-purple-950 text-lg font-black rounded-sm border border-purple-200 flex items-center gap-2">
            <span>{langMeta.flag}</span>
            <span className={langMeta.fontClass || ''}>[{meaning}]</span>
          </div>

          {/* Sample Sentence */}
          <div className="mt-3.5 px-5 py-2.5 bg-white/95 rounded-md border border-purple-200 shadow-xs max-w-lg w-full flex items-center justify-center gap-2">
            <Volume2 className="w-4 h-4 text-purple-600 shrink-0" />
            <p style={{ fontFamily: FONT_HAND }} className="text-lg font-bold text-slate-800">
              "{card.sampleSentence}"
            </p>
          </div>
        </div>

        <div className="text-center text-[11px] font-bold text-purple-700/75">
          해볼한국어 • 용언 활용 30단원 플래시카드
        </div>
      </div>
    );
  }

  // Particle
  const pUnitId = (typeof unitKey === 'string' && unitKey.startsWith('unit') ? unitKey : 'unit1') as ParticleUnitId;
  const pIndex = Math.max(0, PARTICLE_UNIT_META.findIndex((u) => u.id === pUnitId));
  const pMeta = PARTICLE_UNIT_META[pIndex] || PARTICLE_UNIT_META[0];
  const isRows = pMeta.layoutType === 'rows5';
  const colItem = !isRows ? (PARTICLE_COLS_BY_UNIT[pMeta.id] || [])[0] : undefined;
  const rowItem = isRows ? (PARTICLE_ROWS_BY_UNIT[pMeta.id] || [])[0] : undefined;
  const illustration = colItem?.illustrationSvg || rowItem?.illustrationSvg || '';
  const colBase = colItem ? getParticleBaseMeaning(colItem, targetLang) : '';
  const colComb = colItem ? getParticleCombinedMeaning(colItem, targetLang) : '';
  const meaning = colItem
    ? colComb !== colBase
      ? `${colBase} → ${colComb}`
      : colBase
    : rowItem?.meanings[targetLang] || rowItem?.meanings.en || '';
  const fullSentence = colItem
    ? `${colItem.sentencePrefix}${colItem.sentenceHighlight}${colItem.sentenceSuffix}`
    : rowItem?.fullSentence || '';

  return (
    <div
      style={{ width: '760px', minHeight: '490px', fontFamily: FONT_GOTHIC }}
      className="relative rounded-xl border-4 border-emerald-300 bg-gradient-to-b from-emerald-50 via-[#F4FDF9] to-emerald-100/80 p-7 flex flex-col justify-between shadow-sm select-none box-border"
    >
      {/* Top Metadata */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 px-3 py-1 rounded-sm bg-emerald-100 border border-emerald-200 text-emerald-950 text-xs font-black">
          <span>조사 결합 {pIndex + 1}단원 ({pMeta.grammar}) · 1번 카드</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-2.5 py-1 rounded-sm bg-white border border-emerald-200 text-emerald-950 text-xs font-black flex items-center gap-1.5 shadow-2xs">
            <span>{langMeta.flag}</span>
            <span>{langMeta.labelKo}</span>
          </div>
          <div className="w-9 h-9 rounded-md bg-white border border-emerald-300 flex items-center justify-center text-emerald-700 shadow-2xs">
            <Volume2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Center Content */}
      <div className="flex flex-col items-center text-center my-auto py-4">
        {illustration && (
          <div className="w-24 h-24 mb-3 flex items-center justify-center drop-shadow-xs">
            <img src={illustration} alt={pMeta.title} className="w-full h-full object-contain" />
          </div>
        )}

        {colItem ? (
          <>
            <div className="flex items-center justify-center gap-4 my-2">
              <div className="px-4 py-2 bg-white rounded-md border border-emerald-200 shadow-2xs">
                <span style={{ fontFamily: FONT_HAND, fontWeight: 900 }} className="text-3xl text-slate-800">
                  {colItem.baseNoun}
                </span>
              </div>
              <span className="text-2xl font-black text-emerald-600">→</span>
              <div className="px-5 py-2 bg-white rounded-md border-2 border-emerald-400 shadow-sm flex items-center gap-2">
                <span
                  style={{
                    fontFamily: FONT_HAND,
                    fontWeight: 900,
                    WebkitTextStroke: '0.6px currentColor',
                  }}
                  className="text-4xl inline-flex items-center"
                >
                  {colItem.combinedSegments.map((seg, i) => (
                    <span key={i} style={{ color: seg.color }}>
                      {seg.text}
                    </span>
                  ))}
                </span>
                <Volume2 className="w-5 h-5 text-emerald-700 shrink-0" />
              </div>
            </div>
          </>
        ) : rowItem ? (
          <>
            <div className="flex flex-wrap items-center justify-center gap-2 my-2">
              {rowItem.blocks.map((block, bIdx) => (
                <React.Fragment key={bIdx}>
                  {bIdx > 0 && <span className="text-lg font-black text-emerald-600">+</span>}
                  <div className="px-3.5 py-1.5 bg-white rounded-md border border-emerald-200 shadow-2xs inline-flex items-center">
                    {block.segments.map((seg, sIdx) => (
                      <span
                        key={sIdx}
                        style={{ fontFamily: FONT_HAND, fontWeight: 900, color: seg.color }}
                        className="text-3xl"
                      >
                        {seg.text}
                      </span>
                    ))}
                  </div>
                </React.Fragment>
              ))}
            </div>
          </>
        ) : null}

        {/* Meaning Badge */}
        <div className="mt-3.5 px-5 py-1.5 bg-emerald-100 text-emerald-950 text-lg font-black rounded-sm border border-emerald-200 flex items-center gap-2">
          <span>{langMeta.flag}</span>
          <span className={langMeta.fontClass || ''}>[{meaning}]</span>
        </div>

        {/* Sample Sentence */}
        <div className="mt-3.5 px-5 py-2.5 bg-white/95 rounded-md border border-emerald-200 shadow-xs max-w-lg w-full flex items-center justify-center gap-2">
          <Volume2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <p style={{ fontFamily: FONT_HAND }} className="text-lg font-bold text-slate-800">
            "{fullSentence}"
          </p>
        </div>
      </div>

      <div className="text-center text-[11px] font-bold text-emerald-700">
        해볼한국어 • 조사 결합 30단원 플래시카드
      </div>
    </div>
  );
};
