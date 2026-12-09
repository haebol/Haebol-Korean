import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { VocabularyItem, SupportedLanguage, getCircledNumber, getLanguageMeta } from '../types';
import { VocabVisual } from './VocabVisual';
import { speakKorean, playCutePop } from '../utils/audio';
import {
  CLASSROOM_SHEET_COPY,
  getLocalizedChapterTitle,
  resolveClassroomUiLang,
} from '../data/classroomAndCoverTranslations';
import {
  ClassroomUnitAudioModal,
  UNIT_AUDIO_QR_COPY,
  getClassroomUnitAudioUrl,
} from './ClassroomUnitAudioModal';

export interface PrintableWorksheetPageProps {
  chapter: { ch: number; title?: string; theme?: string; circledTitle: string; itemCount?: number };
  items: VocabularyItem[];
  selectedLangs?: SupportedLanguage[];
  interactiveAudio?: boolean;
  className?: string;
  uiLang?: string;
}

const DEFAULT_LANGS: SupportedLanguage[] = ['en', 'vi'];

export const PrintableWorksheetPage: React.FC<PrintableWorksheetPageProps> = ({
  chapter,
  items,
  selectedLangs = DEFAULT_LANGS,
  interactiveAudio = false,
  className = '',
  uiLang = 'ko',
}) => {
  const resolvedLang = resolveClassroomUiLang(uiLang);
  const copy = CLASSROOM_SHEET_COPY[resolvedLang];
  const qrCopy = UNIT_AUDIO_QR_COPY[resolvedLang];
  const isUnit1QrSheet = chapter.ch >= 1 && chapter.ch <= 30;
  const [isAudioModalOpen, setIsAudioModalOpen] = useState(false);
  const localizedChapterTitle = getLocalizedChapterTitle(
    chapter.ch,
    chapter.circledTitle,
    resolvedLang
  );
  const activeLangs: SupportedLanguage[] =
    selectedLangs && selectedLangs.length > 0
      ? (selectedLangs.slice(0, 3) as SupportedLanguage[])
      : DEFAULT_LANGS;

  const qrBadgeInner = (
    <>
      <div className="flex flex-col items-end justify-center leading-tight text-right">
        <span className="inline-flex items-center gap-0.5 text-[9.5px] font-black text-[#7A1D42] whitespace-nowrap">
          <Volume2 className="w-2.5 h-2.5 text-[#BE185D] shrink-0" />
          {qrCopy.qrTitle}
        </span>
        <span className="text-[8px] font-bold text-[#9D4E6D] whitespace-nowrap mt-[1px]">
          {qrCopy.qrSub}
        </span>
      </div>
      <div className="bg-white p-[2px] rounded border border-[#E896B3] shrink-0 flex items-center justify-center">
        <QRCodeSVG
          value={getClassroomUnitAudioUrl(chapter.ch)}
          size={32}
          level="L"
          bgColor="#FFFFFF"
          fgColor="#111827"
          marginSize={0}
        />
      </div>
    </>
  );

  return (
    <div
      className={`printable-a4-page w-full max-w-[1040px] bg-white rounded-xl shadow-lg border-2 border-[#F2AEC4] p-2 sm:p-2.5 text-slate-800 flex flex-col justify-between transition-shadow ${className}`}
      style={{ minHeight: '620px' }}
    >
      {/* Sheet Top Header */}
      {isUnit1QrSheet ? (
        <div className="flex items-end justify-between gap-2 border-b-2 border-[#F2AEC4] pb-1 mb-1 text-slate-800 shrink-0">
          <div className="flex items-center gap-1.5 min-w-0 pb-0.5">
            <span className="text-base leading-none shrink-0">🥟</span>
            <span className="text-xs sm:text-sm font-black text-[#5C1732] font-korean-gothic break-keep truncate">
              {copy.brand} {copy.cardsTag} {localizedChapterTitle}
            </span>
          </div>

          <div className="flex items-end gap-2.5 shrink-0 font-korean-gothic">
            <div className="text-[10.5px] sm:text-[11.5px] font-bold text-slate-700 flex items-center gap-3 sm:gap-4 pb-0.5 shrink-0">
              <span>{copy.gradeLabel}: ________</span>
              <span>{copy.nameLabel}: _______________</span>
            </div>

            <div className="w-px h-7 bg-[#F2AEC4]/75 mb-0.5 shrink-0" aria-hidden="true" />

            {interactiveAudio ? (
              <button
                type="button"
                onClick={() => {
                  playCutePop();
                  setIsAudioModalOpen(true);
                }}
                title={`${localizedChapterTitle} · ${qrCopy.qrTitle} (ko.haebol.com/?a=c${chapter.ch})`}
                className="inline-flex items-center gap-1.5 pl-1.5 pr-[3px] py-[2px] rounded-md border-[1.5px] border-[#E896B3] bg-[#FFF7FA] hover:border-[#BE185D] hover:bg-[#FFF0F6] transition-colors cursor-pointer shrink-0"
              >
                {qrBadgeInner}
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 pl-1.5 pr-[3px] py-[2px] rounded-md border-[1.5px] border-[#E896B3] bg-[#FFF7FA] shrink-0">
                {qrBadgeInner}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-1 border-b-2 border-[#F2AEC4] pb-1 mb-1 text-slate-800 shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-base leading-none shrink-0">🥟</span>
            <span className="text-xs sm:text-sm font-black text-[#5C1732] font-korean-gothic break-keep">
              {copy.brand} {copy.cardsTag} {localizedChapterTitle}
            </span>
          </div>

          <div className="text-[10.5px] sm:text-[11.5px] font-bold text-slate-700 flex items-center gap-3 sm:gap-5 font-korean-gothic shrink-0">
            <span>{copy.gradeLabel}: ________</span>
            <span>{copy.nameLabel}: ________________</span>
          </div>
        </div>
      )}

      {/* 10 Cards Grid: 5 columns x 2 rows */}
      <div
        className={`flashcard-print-grid grid grid-cols-5 print:grid-cols-5 print:grid-rows-2 flex-1 ${
          isUnit1QrSheet ? 'gap-1 sm:gap-1.5' : 'gap-1.5 sm:gap-2'
        }`}
      >
        {items.slice(0, 10).map((item, idx) => (
          <div
            key={`${item.ch}-${item.ko}-${idx}`}
            onClick={() => {
              if (interactiveAudio) {
                playCutePop();
                speakKorean(item.ko, 0.85);
              }
            }}
            className={`print-card relative border-2 border-dashed border-[#F2AEC4] rounded-xl bg-white flex flex-col justify-between text-center overflow-hidden transition-all ${
              isUnit1QrSheet ? 'p-1 sm:p-1.5' : 'p-1.5'
            } ${
              interactiveAudio
                ? 'cursor-pointer hover:border-[#D97A9A] hover:shadow-md hover:bg-[#FFF5F8]/50 active:scale-[0.98]'
                : 'hover:border-[#D97A9A]'
            }`}
            title={interactiveAudio ? `${copy.listenCardPrefix}: "${item.ko}"` : undefined}
          >
            {/* Card Index */}
            <div className="flex items-center justify-start text-[10px] font-bold text-slate-400 mb-0 leading-none">
              <span className="bg-[#FFF5F8] text-[#7A2949] border border-[#F2AEC4]/70 px-1.5 py-0.5 rounded font-black text-[9.5px] font-korean-gothic">
                {getCircledNumber(item.ch)}-{idx + 1}
              </span>
            </div>

            {/* 1. 그림 (Icon/Emoji or Custom Illustration) */}
            <div
              className={`my-0.5 flex items-center justify-center shrink-0 ${
                isUnit1QrSheet ? 'min-h-[52px] max-h-[62px]' : 'min-h-[60px] max-h-[74px]'
              }`}
            >
              <VocabVisual
                item={item}
                size="print"
                className={isUnit1QrSheet ? '!w-[56px] !h-[56px] sm:!w-[60px] sm:!h-[60px]' : ''}
              />
            </div>

            {/* 2. 한글 단어 (Korean Word) - 학교안심 받아쓰기 '극대화 볼드 900' 적용 */}
            <div
              style={{
                fontFamily: "'Hakgyoansim Badasseugi', '학교안심 받아쓰기', '학교안심받아쓰기', 'HakgyoansimBadasseugiTTF-L', 'Hakgyoansim Badasseugi TTF L', '학교알림받아쓰기', 'KyoboHand', cursive, sans-serif",
                fontWeight: 900,
                WebkitTextStroke: '0.8px currentColor'
              }}
              className={`font-black text-slate-950 leading-none tracking-normal my-0 font-badasseugi break-keep ${
                item.ko.length >= 7
                  ? 'text-[17px] sm:text-[18.5px]'
                  : item.ko.length >= 5
                  ? 'text-[19px] sm:text-[21px]'
                  : 'text-[21px] sm:text-[23px]'
              }`}
            >
              {item.ko}
            </div>

            {/* 3. 영어 로마자 표기 (Romanization) - 줄간격 및 여백 축소 */}
            <div className="text-[9.5px] sm:text-[10px] font-bold text-amber-900 leading-none my-0 truncate">
              [{item.romaja}]
            </div>

            {/* 4. 문장 표현 (Sample Phrase) - 1.5배 확대 & 전체 검정색 */}
            <div
              style={{
                fontFamily: "'Hakgyoansim Badasseugi', '학교안심 받아쓰기', '학교안심받아쓰기', 'HakgyoansimBadasseugiTTF-L', 'Hakgyoansim Badasseugi TTF L', '학교알림받아쓰기', 'KyoboHand', cursive, sans-serif",
                fontWeight: 600
              }}
              className="text-[17.5px] sm:text-[19px] font-semibold text-black leading-[1.15] my-0.5 line-clamp-2 break-keep font-badasseugi"
              title={item.samplePhrase}
            >
              "{item.samplePhrase}"
            </div>

            {/* 5. 아래에 선택된 1~3개국어 번역 - 폰트 크기 확대 & 국기 이모티콘 단일 표기 */}
            <div className="mt-0.5 pt-0.5 border-t border-slate-200 text-left space-y-0.5 leading-snug">
              {activeLangs.map((langCode) => {
                const lMeta = getLanguageMeta(langCode);
                const text = (item as any)[langCode] || '';
                const isSingle = activeLangs.length === 1;
                const isDouble = activeLangs.length === 2;
                return (
                  <div
                    key={langCode}
                    className={`truncate flex items-center gap-1 leading-snug font-normal text-slate-800 ${
                      isSingle
                        ? 'text-[14.5px] sm:text-[15.5px] py-0.5'
                        : isDouble
                        ? 'text-[13px] sm:text-[14px] py-0.2'
                        : 'text-[12px] sm:text-[13px]'
                    } ${lMeta.fontClass || ''}`}
                    title={`${lMeta.flag} ${lMeta.fullName}: ${text}`}
                  >
                    <span className="text-[13px] sm:text-[14px] shrink-0 leading-none">{lMeta.flag}</span>
                    <span className="truncate">{text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Sheet Footer: 최하단 왼쪽 브랜드 표기 */}
      <div className="mt-1 pt-0.5 border-t border-slate-300 flex items-center justify-end text-right text-[9px] sm:text-[9.5px] text-slate-500 font-korean-gothic">
        <span className="font-medium">
          {copy.footer}
        </span>
      </div>

      {isUnit1QrSheet && interactiveAudio && (
        <ClassroomUnitAudioModal
          isOpen={isAudioModalOpen}
          onClose={() => setIsAudioModalOpen(false)}
          chapter={chapter}
          items={items}
          selectedLangs={activeLangs}
          uiLang={uiLang}
        />
      )}
    </div>
  );
};
