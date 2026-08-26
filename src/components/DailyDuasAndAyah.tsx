import React, { useState } from 'react';
import { BookOpen, Sparkles, HeartHandshake, RotateCcw, Volume2 } from 'lucide-react';
import { DAILY_HADITHS_ON_SALAH, DUAS_AFTER_PRAYER } from '../data/cities';
import { playBeepChime } from '../services/audioService';

export const DailyDuasAndAyah: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'duas' | 'tasbih' | 'hadith'>('tasbih');
  const [tasbihCount, setTasbihCount] = useState<number>(0);
  const [tasbihPhraseIndex, setTasbihPhraseIndex] = useState<number>(0);

  const TASBIH_PHRASES = [
    { arabic: 'سُبْحَانَ اللَّهِ', transliteration: 'SubhanAllah', target: 33, meaning: 'Glory be to Allah' },
    { arabic: 'الْحَمْدُ لِلَّهِ', transliteration: 'Alhamdulillah', target: 33, meaning: 'All praise is due to Allah' },
    { arabic: 'اللَّهُ أَكْبَرُ', transliteration: 'Allahu Akbar', target: 33, meaning: 'Allah is the Greatest' },
    {
      arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
      transliteration: 'La ilaha illallah...',
      target: 1,
      meaning: 'None has the right to be worshipped but Allah alone',
    },
  ];

  const currentPhrase = TASBIH_PHRASES[tasbihPhraseIndex];

  const handleTasbihTap = () => {
    // Vibrate device
    if ('vibrate' in navigator) {
      navigator.vibrate(40);
    }

    const next = tasbihCount + 1;
    if (next >= currentPhrase.target) {
      playBeepChime();
      setTasbihCount(0);
      setTasbihPhraseIndex((prev) => (prev + 1) % TASBIH_PHRASES.length);
    } else {
      setTasbihCount(next);
    }
  };

  const handleResetTasbih = () => {
    setTasbihCount(0);
    setTasbihPhraseIndex(0);
  };

  return (
    <div className="rounded-[2rem] bg-[#062a22] border border-white/5 p-6 sm:p-7 shadow-xl space-y-5">
      {/* Tab Switcher */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('tasbih')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === 'tasbih'
                ? 'bg-[#d4af37] text-[#041e19] shadow-sm'
                : 'text-emerald-400/60 hover:text-[#e5e7eb] hover:bg-white/5'
            }`}
          >
            Digital Tasbih
          </button>
          <button
            onClick={() => setActiveTab('duas')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === 'duas'
                ? 'bg-[#d4af37] text-[#041e19] shadow-sm'
                : 'text-emerald-400/60 hover:text-[#e5e7eb] hover:bg-white/5'
            }`}
          >
            Supplications (أذكار)
          </button>
          <button
            onClick={() => setActiveTab('hadith')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === 'hadith'
                ? 'bg-[#d4af37] text-[#041e19] shadow-sm'
                : 'text-emerald-400/60 hover:text-[#e5e7eb] hover:bg-white/5'
            }`}
          >
            Hadith Reflections
          </button>
        </div>
      </div>

      {/* Tab 1: Digital Tasbih */}
      {activeTab === 'tasbih' && (
        <div className="text-center space-y-5 py-2">
          <div className="space-y-1">
            <span className="font-arabic text-3xl sm:text-4xl text-[#d4af37] font-bold block">
              {currentPhrase.arabic}
            </span>
            <span className="text-lg font-serif font-medium text-[#e5e7eb]">
              {currentPhrase.transliteration}
            </span>
            <p className="text-xs text-emerald-400/70">{currentPhrase.meaning}</p>
          </div>

          {/* Large Tap Counter Button */}
          <div className="flex flex-col items-center justify-center">
            <button
              id="tasbih-tap-button"
              onClick={handleTasbihTap}
              className="relative w-36 h-36 rounded-full bg-[#041e19] border-4 border-[#d4af37] text-[#e5e7eb] flex flex-col items-center justify-center shadow-2xl shadow-[#d4af37]/20 active:scale-95 transition-transform group select-none cursor-pointer"
            >
              <span className="font-mono text-5xl font-medium text-[#d4af37]">
                {tasbihCount}
              </span>
              <span className="text-[10px] text-emerald-400/60 uppercase tracking-widest mt-1">
                of {currentPhrase.target}
              </span>
              <div className="absolute inset-2 rounded-full border border-dashed border-[#d4af37]/30 pointer-events-none" />
            </button>
          </div>

          <div className="flex items-center justify-center gap-4 text-xs">
            <button
              onClick={handleResetTasbih}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-emerald-400/70 hover:text-[#d4af37] transition-colors uppercase tracking-wider text-[11px] font-bold"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Tasbih</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Duas After Prayer */}
      {activeTab === 'duas' && (
        <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
          {DUAS_AFTER_PRAYER.map((dua, i) => (
            <div
              key={i}
              className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#d4af37] flex items-center gap-1.5 uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{dua.title}</span>
                </span>
                <span className="text-[10px] text-emerald-400/50 uppercase tracking-wider">{dua.reference}</span>
              </div>
              <div className="font-arabic text-xl sm:text-2xl text-[#e5e7eb] text-right leading-relaxed">
                {dua.arabic}
              </div>
              <div className="text-xs italic text-emerald-200/80">{dua.transliteration}</div>
              <div className="text-xs text-emerald-400/70">{dua.translation}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Hadith on Salah */}
      {activeTab === 'hadith' && (
        <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
          {DAILY_HADITHS_ON_SALAH.map((hadith, i) => (
            <div
              key={i}
              className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2.5"
            >
              <div className="font-arabic text-lg sm:text-xl text-[#d4af37] text-right leading-relaxed">
                {hadith.arabic}
              </div>
              <p className="text-xs text-[#e5e7eb] leading-relaxed">"{hadith.text}"</p>
              <div className="text-[11px] font-semibold text-emerald-400/60 uppercase tracking-wider">— {hadith.narrator}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
