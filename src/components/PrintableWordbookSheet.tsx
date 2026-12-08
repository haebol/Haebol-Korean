import React from 'react';
import { VocabularyItem, SupportedLanguage, getLanguageMeta } from '../types';
import { speakKorean, playCutePop } from '../utils/audio';
import {
  CLASSROOM_SHEET_COPY,
  resolveClassroomUiLang,
} from '../data/classroomAndCoverTranslations';

export interface PrintableWordbookSheetProps {
  items: VocabularyItem[];
  pageIndex: number; // 0-based sheet index
  totalPages: number;
  startNumber: number;
  selectedLang: SupportedLanguage;
  columnsCount?: number; // 4 columns for A4 landscape 150-word sheets (38/38/37/37)
  sheetTitle?: string;
  interactiveAudio?: boolean;
  className?: string;
  uiLang?: string;
}

export const PrintableWordbookSheet: React.FC<PrintableWordbookSheetProps> = ({
  items = [],
  pageIndex = 0,
  totalPages = 4,
  startNumber = 1,
  selectedLang = 'en',
  columnsCount = 4,
  sheetTitle,
  interactiveAudio = true,
  className = '',
  uiLang,
}) => {
  const safeLang: SupportedLanguage = (selectedLang as SupportedLanguage) || 'en';
  const resolvedUiLang = resolveClassroomUiLang(uiLang ?? safeLang);
  const copy = CLASSROOM_SHEET_COPY[resolvedUiLang];
  const langMeta = getLanguageMeta(safeLang) || getLanguageMeta('en');
  const safeItems = items || [];

  const getTranslation = (item: VocabularyItem) => {
    if (!item) return '';
    return (item as any)[safeLang] || item.en || '';
  };

  const getLangName = () => langMeta?.fullName || 'English';

  const getLangHeader = () =>
    resolvedUiLang === 'ko'
      ? `${langMeta?.flag || '🌐'} ${langMeta?.labelKo || '영어'}`
      : `${langMeta?.flag || '🌐'} ${langMeta?.fullName || 'English'}`;

  const handleWordClick = (word: string) => {
    if (!interactiveAudio || !word) return;
    playCutePop();
    speakKorean(word, 0.85);
  };

  // Evenly balance items across columns (e.g. 150 / 4 -> 38, 38, 37, 37)
  const totalItems = safeItems.length;
  const colCount = Math.max(1, columnsCount);
  const basePerCol = Math.floor(totalItems / colCount);
  const remainder = totalItems % colCount;
  const maxItemsInCol = basePerCol + (remainder > 0 ? 1 : 0);
  const columns: { list: VocabularyItem[]; offset: number }[] = [];

  let cursor = 0;
  for (let c = 0; c < colCount; c++) {
    const count = basePerCol + (c < remainder ? 1 : 0);
    if (count > 0 && cursor < totalItems) {
      columns.push({
        list: safeItems.slice(cursor, cursor + count),
        offset: startNumber + cursor,
      });
      cursor += count;
    }
  }

  const isUltraCompact = totalPages === 1;
  const isDense38 = !isUltraCompact && maxItemsInCol >= 34;

  const defaultKoTitles = CLASSROOM_SHEET_COPY.ko.wordbookVolTitles;
  const matchedKoVolIdx = sheetTitle ? defaultKoTitles.indexOf(sheetTitle) : -1;

  const resolvedTitle =
    sheetTitle && matchedKoVolIdx === -1
      ? sheetTitle
      : matchedKoVolIdx !== -1
      ? copy.wordbookVolTitles[matchedKoVolIdx]
      : totalPages === 4
      ? copy.wordbookVolTitles[Math.min(3, Math.max(0, pageIndex))]
      : totalPages === 1
      ? copy.wordbookAllItems(totalItems)
      : pageIndex === 0
      ? copy.wordbookPart1
      : copy.wordbookPart2;

  return (
    <div
      className={`print-sheet printable-word-sheet printable-wordbook-page w-full max-w-[1040px] bg-white rounded-xl border-2 border-slate-300 p-2 sm:p-2.5 text-slate-800 flex flex-col justify-between shadow-lg ${className}`}
      style={{ minHeight: '700px' }}
    >
      {/* 1. Header Row */}
      <div className="flex flex-nowrap items-center justify-between gap-2 border-b-2 border-slate-700 pb-1 mb-1.5 text-slate-900 shrink-0">
        <div className="flex items-center gap-1.5 font-bold text-xs sm:text-[13px] font-korean-gothic min-w-0 flex-1 overflow-hidden">
          <span className="text-base leading-none shrink-0">📖</span>
          <span className="whitespace-nowrap truncate">
            {copy.brand} {copy.wordbookTag} {resolvedTitle}
          </span>
          <span className="text-xs text-slate-500 font-bold ml-1 whitespace-nowrap shrink-0">
            · {getLangName()} {copy.colsUnit(colCount)}
          </span>
        </div>
        <div className="text-[10px] sm:text-[10.5px] font-bold text-slate-700 flex flex-nowrap items-center gap-3 sm:gap-4 font-korean-gothic whitespace-nowrap shrink-0">
          <span className="whitespace-nowrap">{copy.gradeLabel}: ______</span>
          <span className="whitespace-nowrap">{copy.nameLabel}: ____________</span>
        </div>
      </div>

      {/* 2. Main 4-Column A4 Landscape Wordbook Grid (Explicit inline columns so screen/PDF/PNG/print match 100%) */}
      <div
        className="wb-columns-grid w-full flex-1 grid gap-1.5 overflow-hidden items-stretch"
        style={{
          ['--wb-cols' as any]: columns.length,
          gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))`,
        }}
      >
        {columns.map((col, colIdx) => (
          <div
            key={`wb-col-${colIdx}`}
            className="flex flex-col border-[1.5px] border-slate-700 rounded-md overflow-hidden bg-white min-w-0"
          >
            <table className="wordbook-table w-full h-full border-collapse table-fixed text-center">
              <thead>
                <tr className="bg-slate-100 border-b-[1.5px] border-slate-700 font-black text-slate-900 font-korean-gothic">
                  <th
                    style={{
                      width: '43%',
                      borderRight: '1.5px solid #374151',
                      padding: isUltraCompact ? '1px 2px' : isDense38 ? '1.5px 3px' : '2px 4px',
                      fontSize: isUltraCompact ? '8.5px' : isDense38 ? '9.5px' : '10.5px'
                    }}
                  >
                    {copy.colHangeul}
                  </th>
                  <th
                    style={{
                      width: '57%',
                      padding: isUltraCompact ? '1px 2px' : isDense38 ? '1.5px 3px' : '2px 4px',
                      fontSize: isUltraCompact ? '8.5px' : isDense38 ? '9.5px' : '10.5px'
                    }}
                  >
                    {getLangHeader()}
                  </th>
                </tr>
              </thead>
              <tbody>
                {col.list.map((item, itemIdx) => {
                  const translation = getTranslation(item);
                  const rowNum = col.offset + itemIdx;
                  return (
                    <tr
                      key={`wb-row-${item.ch}-${item.ko}-${itemIdx}`}
                      className="border-b border-slate-300 last:border-b-0 odd:bg-white even:bg-slate-50/55 hover:bg-amber-50/60 transition-colors"
                    >
                      {/* Left: 번호 + 한글 */}
                      <td
                        style={{
                          width: '43%',
                          borderRight: '1.5px solid #cbd5e1',
                          padding: isUltraCompact ? '0.5px 2px' : isDense38 ? '1px 3px' : '1.5px 4px'
                        }}
                        className={`text-left align-middle ${interactiveAudio ? 'cursor-pointer hover:text-emerald-700' : ''}`}
                        onClick={() => handleWordClick(item.ko)}
                        title={interactiveAudio ? `${copy.listenWordPrefix}: ${item.ko}` : undefined}
                      >
                        <div className="flex items-baseline gap-1 min-w-0">
                          <span className="text-[7.5px] font-bold text-slate-400 tabular-nums shrink-0 w-3.5 text-right leading-none">
                            {rowNum}
                          </span>
                          <span
                            className="font-black text-slate-950 font-korean-gothic whitespace-nowrap block truncate leading-[1.15] min-w-0"
                            style={{
                              fontSize: isUltraCompact
                                ? (item.ko.length > 7 ? '8px' : '9px')
                                : isDense38
                                ? (item.ko.length > 7 ? '8.5px' : '9.5px')
                                : (item.ko.length > 8 ? '9.5px' : '10.5px')
                            }}
                          >
                            {item.ko}
                          </span>
                        </div>
                      </td>

                      {/* Right: 선택된 언어 번역 */}
                      <td
                        style={{
                          width: '57%',
                          padding: isUltraCompact ? '0.5px 2px' : isDense38 ? '1px 3px' : '1.5px 4px'
                        }}
                        className="text-left align-middle"
                      >
                        <span
                          className={`font-semibold text-slate-800 truncate block leading-[1.15] ${
                            selectedLang === 'bn' ? "font-['Noto_Sans_Bengali',sans-serif]" : ''
                          }`}
                          style={{
                            fontSize: isUltraCompact
                              ? (translation.length > 14 ? '7.5px' : '8.5px')
                              : isDense38
                              ? (translation.length > 18 ? '8px' : '9px')
                              : (translation.length > 16 ? '9px' : '10px')
                          }}
                          title={translation}
                        >
                          {translation}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {/* Pad short columns (37 vs 38) with clean empty row so all 4 column borders align evenly */}
                {col.list.length < maxItemsInCol &&
                  Array.from({ length: maxItemsInCol - col.list.length }).map((_, padIdx) => (
                    <tr key={`wb-pad-${colIdx}-${padIdx}`} className="border-b border-slate-200 last:border-b-0 bg-slate-50/30">
                      <td style={{ width: '43%', borderRight: '1.5px solid #cbd5e1', padding: '1px 3px' }}>&nbsp;</td>
                      <td style={{ width: '57%', padding: '1px 3px' }}>&nbsp;</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>

      {/* 3. Sheet Footer */}
      <div className="mt-1 pt-0.5 border-t border-slate-300 flex items-center justify-between gap-2 text-right text-[9px] text-slate-500 font-korean-gothic shrink-0">
        <span className="font-bold text-slate-400">
          {copy.wordbookFooterMeta(colCount, pageIndex + 1, totalPages, totalItems)}
        </span>
        <span className="font-medium">
          {copy.footer}
        </span>
      </div>
    </div>
  );
};
