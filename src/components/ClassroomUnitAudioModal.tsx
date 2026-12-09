import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Volume2, Play, Square, X, MessageSquare } from 'lucide-react';
import {
  VocabularyItem,
  SupportedLanguage,
  getCircledNumber,
  getLanguageMeta,
} from '../types';
import { VocabVisual } from './VocabVisual';
import { speakKorean, playCutePop } from '../utils/audio';
import { UiLanguage } from '../i18n/uiTranslations';
import {
  getLocalizedChapterTitle,
  resolveClassroomUiLang,
} from '../data/classroomAndCoverTranslations';

export const CLASSROOM_AUDIO_QR_BASE_URL = 'https://ko.haebol.com';

export function getClassroomUnitAudioUrl(chapterNo: number): string {
  return `${CLASSROOM_AUDIO_QR_BASE_URL}/?a=c${chapterNo}`;
}

export interface UnitAudioQrCopy {
  qrTitle: string;
  qrSub: string;
  sheetAudioHint: string;
  modalSub: string;
  playAll: string;
  stopAll: string;
  slowSpeed: string;
  normalSpeed: string;
  modeWord: string;
  modeSentence: string;
  modeBoth: string;
  sentenceBtn: string;
  tapHint: string;
  close: string;
}

export const UNIT_AUDIO_QR_COPY: Record<UiLanguage, UnitAudioQrCopy> = {
  ko: {
    qrTitle: '발음 듣기',
    qrSub: 'QR 스캔',
    sheetAudioHint: '1~10 낱말 · 예문 음성 QR',
    modalSub: '낱말을 누르면 한국어 발음을 바로 들을 수 있어요.',
    playAll: '전체 듣기',
    stopAll: '정지',
    slowSpeed: '천천히 0.8x',
    normalSpeed: '보통 1.0x',
    modeWord: '단어',
    modeSentence: '예문',
    modeBoth: '단어+예문',
    sentenceBtn: '예문',
    tapHint: '카드를 눌러 발음을 들어보세요',
    close: '닫기',
  },
  en: {
    qrTitle: 'Audio QR',
    qrSub: 'Scan to listen',
    sheetAudioHint: 'Audio QR for Words 1–10 & Phrases',
    modalSub: 'Tap any card to hear clear Korean pronunciation.',
    playAll: 'Play All',
    stopAll: 'Stop',
    slowSpeed: 'Slow 0.8x',
    normalSpeed: 'Normal 1.0x',
    modeWord: 'Word',
    modeSentence: 'Phrase',
    modeBoth: 'Word + Phrase',
    sentenceBtn: 'Phrase',
    tapHint: 'Tap a card to listen',
    close: 'Close',
  },
  vi: {
    qrTitle: 'Nghe phát âm',
    qrSub: 'Quét mã QR',
    sheetAudioHint: 'QR âm thanh từ vựng & câu mẫu 1~10',
    modalSub: 'Chạm vào từng thẻ để nghe phát âm tiếng Hàn.',
    playAll: 'Nghe tất cả',
    stopAll: 'Dừng',
    slowSpeed: 'Chậm 0.8x',
    normalSpeed: 'Thường 1.0x',
    modeWord: 'Từ vựng',
    modeSentence: 'Câu mẫu',
    modeBoth: 'Từ + Câu',
    sentenceBtn: 'Câu mẫu',
    tapHint: 'Chạm vào thẻ để nghe',
    close: 'Đóng',
  },
  bn: {
    qrTitle: 'উচ্চারণ শুনুন',
    qrSub: 'QR স্ক্যান',
    sheetAudioHint: '১~১০ শব্দ ও বাক্য অডিও QR',
    modalSub: 'কোরিয়ান উচ্চারণ শুনতে যেকোনো কার্ডে ট্যাপ করুন।',
    playAll: 'সব শুনুন',
    stopAll: 'থামান',
    slowSpeed: 'ধীরে 0.8x',
    normalSpeed: 'স্বাভাবিক 1.0x',
    modeWord: 'শব্দ',
    modeSentence: 'বাক্য',
    modeBoth: 'শব্দ+বাক্য',
    sentenceBtn: 'বাক্য',
    tapHint: 'উচ্চারণ শুনতে কার্ডে ট্যাপ করুন',
    close: 'বন্ধ',
  },
  zh: {
    qrTitle: '听发音',
    qrSub: '扫码收听',
    sheetAudioHint: '1~10 单词与例句语音二维码',
    modalSub: '点击任意卡片即可收听标准韩语发音。',
    playAll: '全部播放',
    stopAll: '停止',
    slowSpeed: '慢速 0.8x',
    normalSpeed: '常速 1.0x',
    modeWord: '单词',
    modeSentence: '例句',
    modeBoth: '单词+例句',
    sentenceBtn: '例句',
    tapHint: '点击卡片听发音',
    close: '关闭',
  },
  ru: {
    qrTitle: 'Аудио QR',
    qrSub: 'Сканируйте',
    sheetAudioHint: 'Аудио-QR для слов 1–10 и фраз',
    modalSub: 'Нажмите на карточку, чтобы прослушать произношение.',
    playAll: 'Слушать все',
    stopAll: 'Стоп',
    slowSpeed: 'Медл. 0.8x',
    normalSpeed: 'Норм. 1.0x',
    modeWord: 'Слово',
    modeSentence: 'Фраза',
    modeBoth: 'Слово + Фраза',
    sentenceBtn: 'Фраза',
    tapHint: 'Нажмите на карточку',
    close: 'Закрыть',
  },
  ja: {
    qrTitle: '発音を聞く',
    qrSub: 'QRスキャン',
    sheetAudioHint: '1~10 単語・例文 音声QR',
    modalSub: 'カードをタップすると韓国語の発音を聞けます。',
    playAll: 'すべて再生',
    stopAll: '停止',
    slowSpeed: 'ゆっくり 0.8x',
    normalSpeed: 'ふつう 1.0x',
    modeWord: '単語',
    modeSentence: '例文',
    modeBoth: '単語+例文',
    sentenceBtn: '例文',
    tapHint: 'カードをタップして再生',
    close: '閉じる',
  },
  mn: {
    qrTitle: 'Дуудлага',
    qrSub: 'QR уншуул',
    sheetAudioHint: '1~10 үг · өгүүлбэрийн дуутай QR',
    modalSub: 'Карт дээр дарж солонгос дуудлагыг сонсоорой.',
    playAll: 'Бүгдийг сонсох',
    stopAll: 'Зогсоох',
    slowSpeed: 'Удаан 0.8x',
    normalSpeed: 'Хэвийн 1.0x',
    modeWord: 'Үг',
    modeSentence: 'Өгүүлбэр',
    modeBoth: 'Үг+Өгүүлбэр',
    sentenceBtn: 'Өгүүлбэр',
    tapHint: 'Карт дээр дарж сонсоорой',
    close: 'Хаах',
  },
};

type PlaybackMode = 'both' | 'word' | 'sentence';

export interface ClassroomUnitAudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  chapter: { ch: number; circledTitle: string };
  items: VocabularyItem[];
  selectedLangs?: SupportedLanguage[];
  uiLang?: string;
}

export const ClassroomUnitAudioModal: React.FC<ClassroomUnitAudioModalProps> = ({
  isOpen,
  onClose,
  chapter,
  items,
  selectedLangs = ['en'],
  uiLang = 'ko',
}) => {
  const resolvedUiLang = resolveClassroomUiLang(uiLang);
  const copy = UNIT_AUDIO_QR_COPY[resolvedUiLang];
  const localizedTitle = getLocalizedChapterTitle(
    chapter.ch,
    chapter.circledTitle,
    resolvedUiLang
  );

  const [speed, setSpeed] = useState<0.8 | 1.0>(0.8);
  const [mode, setMode] = useState<PlaybackMode>('both');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isPlayingAll, setIsPlayingAll] = useState(false);

  const sessionTokenRef = useRef(0);
  const pauseTimerRef = useRef<number | null>(null);

  const cancelPlayback = () => {
    sessionTokenRef.current += 1;
    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAll(false);
    setActiveIndex(null);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        cancelPlayback();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (pauseTimerRef.current !== null) {
        window.clearTimeout(pauseTimerRef.current);
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!isOpen || typeof document === 'undefined') return null;

  const listItems = items.slice(0, 10);
  const primaryLang: SupportedLanguage =
    resolvedUiLang !== 'ko'
      ? (resolvedUiLang as SupportedLanguage)
      : ((selectedLangs[0] || 'en') as SupportedLanguage);
  const primaryLangMeta = getLanguageMeta(primaryLang);

  const speakItem = (
    idx: number,
    playMode: PlaybackMode,
    token: number,
    onComplete?: () => void
  ) => {
    const item = listItems[idx];
    if (!item || sessionTokenRef.current !== token) {
      onComplete?.();
      return;
    }
    setActiveIndex(idx);

    if (playMode === 'word') {
      speakKorean(item.ko, speed, 1.0, () => {
        if (sessionTokenRef.current !== token) return;
        onComplete?.();
      });
      return;
    }

    if (playMode === 'sentence') {
      speakKorean(item.samplePhrase || item.ko, speed, 1.0, () => {
        if (sessionTokenRef.current !== token) return;
        onComplete?.();
      });
      return;
    }

    // Both: word first, brief pause, then sample phrase
    speakKorean(item.ko, speed, 1.0, () => {
      if (sessionTokenRef.current !== token) return;
      if (!item.samplePhrase) {
        onComplete?.();
        return;
      }
      pauseTimerRef.current = window.setTimeout(() => {
        if (sessionTokenRef.current !== token) return;
        speakKorean(item.samplePhrase, speed, 1.0, () => {
          if (sessionTokenRef.current !== token) return;
          onComplete?.();
        });
      }, 320);
    });
  };

  const handlePlaySingle = (idx: number, overrideMode?: PlaybackMode) => {
    playCutePop();
    cancelPlayback();
    const token = sessionTokenRef.current + 1;
    sessionTokenRef.current = token;
    speakItem(idx, overrideMode || mode, token, () => {
      if (sessionTokenRef.current === token) {
        setActiveIndex(null);
      }
    });
  };

  const handleTogglePlayAll = () => {
    playCutePop();
    if (isPlayingAll) {
      cancelPlayback();
      return;
    }
    cancelPlayback();
    const token = sessionTokenRef.current + 1;
    sessionTokenRef.current = token;
    setIsPlayingAll(true);

    const runStep = (idx: number) => {
      if (sessionTokenRef.current !== token) return;
      if (idx >= listItems.length) {
        setIsPlayingAll(false);
        setActiveIndex(null);
        return;
      }
      speakItem(idx, mode, token, () => {
        if (sessionTokenRef.current !== token) return;
        pauseTimerRef.current = window.setTimeout(() => {
          runStep(idx + 1);
        }, 420);
      });
    };

    runStep(0);
  };

  const handleClose = () => {
    cancelPlayback();
    onClose();
  };

  return createPortal(
    <div
      className="no-print fixed inset-0 z-[120] bg-slate-900/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${localizedTitle} ${copy.qrTitle}`}
    >
      <div
        className="w-full max-w-[680px] max-h-[90vh] bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border-2 border-[#F2AEC4] flex flex-col overflow-hidden font-korean-gothic"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-4 py-3 bg-[#FFF5F8] border-b border-[#F2AEC4] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#BE185D] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Volume2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black text-[#5C1732] truncate">
                {localizedTitle} · {copy.qrTitle}
              </h2>
              <p className="text-[11px] font-bold text-[#8B3A5A] truncate">
                {copy.modalSub}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-lg bg-white border border-[#F2AEC4] text-[#7A2949] hover:bg-[#FFE4EC] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            aria-label={copy.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Playback Controls Bar */}
        <div className="px-4 py-2.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={handleTogglePlayAll}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer shadow-xs ${
              isPlayingAll
                ? 'bg-slate-800 text-white hover:bg-slate-900'
                : 'bg-[#BE185D] text-white hover:bg-[#9D174D]'
            }`}
          >
            {isPlayingAll ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                {copy.stopAll}
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                {copy.playAll} (1~{listItems.length})
              </>
            )}
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Mode Segmented Toggle */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-bold">
              {(
                [
                  { id: 'both', label: copy.modeBoth },
                  { id: 'word', label: copy.modeWord },
                  { id: 'sentence', label: copy.modeSentence },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    playCutePop();
                    setMode(opt.id);
                  }}
                  className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                    mode === opt.id
                      ? 'bg-[#BE185D] text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Speed Toggle */}
            <button
              type="button"
              onClick={() => {
                playCutePop();
                setSpeed((prev) => (prev === 0.8 ? 1.0 : 0.8));
              }}
              className="px-2.5 py-1.5 rounded-lg border border-[#F2AEC4] bg-[#FFF5F8] text-[#7A2949] text-[11px] font-black cursor-pointer hover:bg-[#FFE4EC] transition-colors"
            >
              {speed === 0.8 ? copy.slowSpeed : copy.normalSpeed}
            </button>
          </div>
        </div>

        {/* 10 Vocabulary Audio Rows */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {listItems.map((item, idx) => {
            const isActive = activeIndex === idx;
            const meaningText = (item[primaryLang] as string) || item.en || '';
            return (
              <div
                key={`${item.ch}-${item.ko}-${idx}`}
                onClick={() => handlePlaySingle(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handlePlaySingle(idx);
                  }
                }}
                className={`rounded-xl border-2 p-2.5 flex items-center gap-2.5 transition-all cursor-pointer select-none ${
                  isActive
                    ? 'border-[#BE185D] bg-[#FFF0F6] shadow-md ring-2 ring-[#F2AEC4]/60'
                    : 'border-slate-200 bg-white hover:border-[#E896B3] hover:bg-[#FFF9FB]'
                }`}
              >
                <div className="relative w-12 h-12 rounded-lg bg-[#FFF5F8] border border-[#F2AEC4]/70 flex items-center justify-center shrink-0 overflow-hidden">
                  <VocabVisual item={item} size="sm" className="w-10 h-10 object-contain" />
                  <span className="absolute top-0.5 left-0.5 text-[9px] font-black px-1 rounded bg-white/90 text-[#7A2949] leading-tight">
                    {getCircledNumber(item.ch)}-{idx + 1}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-black text-slate-900 truncate">
                      {item.ko}
                    </span>
                    <span className="text-[10px] font-bold text-amber-800 truncate">
                      [{item.romaja}]
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-700 truncate">
                    "{item.samplePhrase}"
                  </div>
                  <div className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                    {primaryLangMeta.flag} {meaningText}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                      isActive
                        ? 'bg-[#BE185D] text-white'
                        : 'bg-[#FFF5F8] text-[#BE185D] border border-[#F2AEC4]'
                    }`}
                  >
                    <Volume2 className={`w-4 h-4 ${isActive ? 'animate-pulse' : ''}`} />
                  </span>
                  {item.samplePhrase && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlaySingle(idx, 'sentence');
                      }}
                      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 hover:bg-[#FFE4EC] text-[9.5px] font-bold text-slate-600 hover:text-[#7A2949] cursor-pointer transition-colors"
                      title={item.samplePhrase}
                    >
                      <MessageSquare className="w-2.5 h-2.5" />
                      {copy.sentenceBtn}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 text-[10.5px] font-bold text-slate-500 shrink-0">
          <span>{copy.tapHint}</span>
          <span className="text-[#8B3A5A] font-extrabold">
            ko.haebol.com/?a=c{chapter.ch}
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
};
