import React, { useState } from 'react';
import { Sparkles, Volume2, VolumeX, Lightbulb, ChevronRight, HelpCircle, Activity } from 'lucide-react';
import { LanguageCode } from '../../types';
import { getLiveStepGuide } from '../../data/liveStepGuides';
import { SpeechService } from '../../services/speech';

interface Props {
  experimentId: string;
  stepNumber: number;
  lang: LanguageCode;
  extraContextText?: string;
}

export const LiveStepNarrationCard: React.FC<Props> = ({
  experimentId,
  stepNumber,
  lang,
  extraContextText,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const guide = getLiveStepGuide(experimentId, lang, stepNumber);

  const handlePlayVoiceNarration = () => {
    if (isPlayingAudio) {
      SpeechService.stopSpeaking();
      setIsPlayingAudio(false);
    } else {
      const fullSpeech = `${guide.title}. ${guide.explanation} ${guide.scientificInsight} ${guide.actionPrompt}`;
      setIsPlayingAudio(true);
      SpeechService.speak(
        fullSpeech,
        lang,
        () => setIsPlayingAudio(false),
        0.95
      );
    }
  };

  return (
    <div className="bg-gradient-to-r from-blue-900/10 via-indigo-900/10 to-purple-900/10 dark:from-blue-950/40 dark:via-indigo-950/40 dark:to-purple-950/40 border border-blue-200/80 dark:border-blue-800/60 rounded-2xl p-4 shadow-sm transition-all duration-300 animate-fadeIn">
      <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-blue-100 dark:border-blue-900/40">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-100 dark:bg-blue-900/70 text-blue-800 dark:text-blue-300">
            <Activity className="w-3 h-3 text-blue-600 dark:text-blue-400 animate-pulse" />
            <span>{guide.badge}</span>
          </span>
          <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
            {guide.title}
          </h4>
        </div>

        <button
          onClick={handlePlayVoiceNarration}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
            isPlayingAudio
              ? 'bg-blue-600 text-white shadow-sm animate-pulse'
              : 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800'
          }`}
          title="Read aloud in selected language"
        >
          {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          <span className="text-[11px]">{isPlayingAudio ? 'Stop' : 'Listen'}</span>
        </button>
      </div>

      <div className="pt-2.5 space-y-2 text-xs">
        {/* Step Physical Explanation */}
        <p className="text-slate-700 dark:text-slate-200 leading-relaxed font-normal">
          {guide.explanation}
        </p>

        {/* Scientific Principle Highlight */}
        <div className="flex items-start gap-2 bg-white/70 dark:bg-slate-900/70 p-2.5 rounded-xl border border-blue-100/80 dark:border-blue-900/30">
          <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="text-[10px] uppercase font-bold text-indigo-700 dark:text-indigo-400 block tracking-wide">
              Scientific Principle / वैज्ञानिक नियम:
            </span>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-normal">
              {guide.scientificInsight}
            </p>
          </div>
        </div>

        {/* Action Prompt */}
        <div className="flex items-center justify-between gap-2 pt-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
          <div className="flex items-center gap-1.5">
            <ChevronRight className="w-3.5 h-3.5 text-emerald-500" />
            <span>{guide.actionPrompt}</span>
          </div>
          {extraContextText && (
            <span className="font-mono text-[10px] bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300">
              {extraContextText}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
