import React from 'react';
import { I18N } from '../game/i18n';
import { Language } from '../game/types';

interface TitleScreenProps {
  lang: Language;
  isTouchDevice: boolean;
  onStart: () => void;
  onToggleLang: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  lang,
  isTouchDevice,
  onStart,
  onToggleLang,
}) => {
  const t = I18N[lang];

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-30 flex flex-col justify-between pt-[max(1rem,env(safe-area-inset-top))] pb-[max(0.85rem,env(safe-area-inset-bottom))] pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] sm:p-8 md:p-10 overflow-y-auto pointer-events-none [@media(max-height:500px)]:py-2.5"
      style={{
        background:
          'linear-gradient(180deg, rgba(10,16,24,0.72) 0%, rgba(10,16,24,0.22) 48%, rgba(10,16,24,0.82) 100%)',
      }}
    >
      {/* Top Bar: Language Toggle Only */}
      <div className="flex items-center justify-end pointer-events-auto shrink-0">
        <button
          type="button"
          onClick={onToggleLang}
          className="px-4 py-2 rounded-lg bg-[#111924]/90 border border-amber-400/35 text-amber-200 text-sm font-bold hover:bg-[#1a2534] transition-colors whitespace-nowrap shrink-0 cursor-pointer [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-xs"
        >
          {lang === 'ar' ? 'English' : 'العربية'}
        </button>
      </div>

      {/* Center-Lower Lockup: Bespoke SVG Crest + Title + Primary CTA */}
      <div className="max-w-xl mx-auto w-full flex flex-col items-center text-center gap-5 pointer-events-auto my-auto [@media(max-height:500px)]:gap-2">
        {/* Bespoke Beirut Cedar & Raouche Skyline SVG Crest */}
        <svg
          viewBox="0 0 220 92"
          className="w-48 h-20 text-amber-300 [@media(max-height:500px)]:w-28 [@media(max-height:500px)]:h-12"
          fill="none"
          aria-hidden="true"
        >
          {/* Horizon Arch */}
          <path
            d="M22 72C48 72 56 36 82 36C100 36 102 72 122 72"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Beirut Skyline Silhouettes */}
          <path
            d="M128 72V44H142V72M148 72V28H164V72M170 72V38H186V72"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Clock Tower Spire */}
          <path d="M156 28L156 16M152 22H160" stroke="#fbbf24" strokeWidth="2.2" />
          {/* Stylized Cedar Crown */}
          <path
            d="M82 14L68 28H96L82 14ZM82 22L63 36H101L82 22Z"
            fill="#10b981"
            opacity="0.92"
          />
          {/* Sea Horizon Line */}
          <path
            d="M10 74H210"
            stroke="#38bdf8"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>

        <div className="space-y-2 [@media(max-height:500px)]:space-y-1">
          <h1 className="font-display text-4xl sm:text-6xl font-black tracking-tight text-white drop-shadow-md text-balance [@media(max-height:500px)]:text-3xl">
            {t.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-md mx-auto leading-relaxed [@media(max-height:500px)]:text-xs [@media(max-height:500px)]:leading-snug">
            {t.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="mt-2 px-10 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-slate-950 font-extrabold text-lg shadow-xl border border-amber-200 transition-all cursor-pointer whitespace-nowrap [@media(max-height:500px)]:mt-0.5 [@media(max-height:500px)]:px-8 [@media(max-height:500px)]:py-2 [@media(max-height:500px)]:text-base"
        >
          {t.play}
        </button>
      </div>

      {/* Bottom Flat Control Hint Line */}
      <div className="text-center text-xs sm:text-sm text-slate-300 font-medium pb-1 shrink-0 [@media(max-height:500px)]:text-[11px] [@media(max-height:500px)]:pb-0">
        {isTouchDevice ? t.controlsHintMobile : t.controlsHintDesktop}
      </div>
    </div>
  );
};
