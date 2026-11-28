import { UiLanguage } from '../i18n/uiTranslations';

export const UI_LANG_STORAGE_KEY = 'haebol_ui_lang';

const VALID_UI_LANGUAGES: readonly UiLanguage[] = [
  'ko',
  'en',
  'vi',
  'bn',
  'zh',
  'ru',
  'ja',
  'mn',
];

const LANGUAGE_SUBTAG_MAP: Record<string, UiLanguage> = {
  ko: 'ko',
  kor: 'ko',
  en: 'en',
  eng: 'en',
  vi: 'vi',
  vie: 'vi',
  bn: 'bn',
  ben: 'bn',
  zh: 'zh',
  zho: 'zh',
  cmn: 'zh',
  yue: 'zh',
  wuu: 'zh',
  ru: 'ru',
  rus: 'ru',
  ja: 'ja',
  jpn: 'ja',
  mn: 'mn',
  mon: 'mn',
  khk: 'mn',
  mvf: 'mn',
};

const isValidUiLanguage = (value: string | null | undefined): value is UiLanguage =>
  Boolean(value && (VALID_UI_LANGUAGES as readonly string[]).includes(value));

const mapBrowserTagToUiLanguage = (rawTag: string): UiLanguage | null => {
  const primarySubtag = rawTag.trim().toLowerCase().split(/[-_]/)[0];
  if (!primarySubtag) return null;
  return LANGUAGE_SUBTAG_MAP[primarySubtag] ?? null;
};

/**
 * 초기 표시 언어 결정 우선순위:
 * 1. URL 쿼리 (?lang=vi 등)
 * 2. 사용자가 🌐 드롭다운으로 수동 저장한 언어 (localStorage)
 * 3. 브라우저 기본 언어 자동 감지:
 *    - 한국어(ko) -> 'ko'
 *    - 7개 지원 외국어(en, vi, bn, zh, ru, ja, mn) -> 해당 언어
 *    - 그 외 미지원 언어 -> 'en' (영어)
 */
export function detectInitialUiLanguage(): UiLanguage {
  if (typeof window !== 'undefined') {
    try {
      const urlParam = new URLSearchParams(window.location.search).get('lang')?.trim().toLowerCase();
      if (isValidUiLanguage(urlParam)) {
        return urlParam;
      }
    } catch {
      // ignore URL parsing errors
    }

    try {
      const saved = window.localStorage.getItem(UI_LANG_STORAGE_KEY);
      if (isValidUiLanguage(saved)) {
        return saved;
      }
    } catch {
      // ignore storage access errors
    }
  }

  if (typeof navigator !== 'undefined') {
    const candidates: string[] = [];
    if (Array.isArray(navigator.languages) && navigator.languages.length > 0) {
      candidates.push(...navigator.languages);
    }
    if (navigator.language) {
      candidates.push(navigator.language);
    }

    const primaryRaw = candidates.find((tag) => typeof tag === 'string' && tag.trim().length > 0);
    if (primaryRaw) {
      return mapBrowserTagToUiLanguage(primaryRaw) ?? 'en';
    }
  }

  return 'ko';
}

export function saveUiLanguagePreference(lang: UiLanguage): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(UI_LANG_STORAGE_KEY, lang);
  } catch {
    // ignore storage quota/privacy errors
  }
}
