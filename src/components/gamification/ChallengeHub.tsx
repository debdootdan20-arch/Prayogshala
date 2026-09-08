import React, { useState } from 'react';
import { Award, Flame, Zap, Sparkles, CheckCircle2, Trophy, HelpCircle } from 'lucide-react';
import { Badge, StudentProfile, LanguageCode } from '../../types';
import { INITIAL_BADGES, StorageService } from '../../services/storage';
import { SpeechService } from '../../services/speech';
import confetti from 'canvas-confetti';

interface Props {
  profile: StudentProfile;
  lang: LanguageCode;
  onSelectExperiment: (expId: string) => void;
}

export const ChallengeHub: React.FC<Props> = ({ profile, lang, onSelectExperiment }) => {
  const [selectedQuizIdx, setSelectedQuizIdx] = useState<number | null>(null);
  const [quizAnswered, setQuizAnswered] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);

  // Daily Science Safety Quiz Questions
  const QUIZ_QUESTIONS = [
    {
      q: 'Why should the initial release angle of a simple pendulum be kept under 15 degrees in experimental g determination?',
      options: [
        'To prevent the string from snapping.',
        'To satisfy the small-angle approximation sin(θ) ≈ θ for Simple Harmonic Motion.',
        'To prevent the bob from getting magnetized.',
        'Because air has no friction under 15 degrees.'
      ],
      correct: 1,
      explanation: 'For θ < 15°, sin(θ) deviates from θ (in radians) by less than 1%, ensuring pure SHM where T = 2π√(L/g).'
    },
    {
      q: 'How do you prevent parallax error when reading a liquid meniscus in a chemical burette?',
      options: [
        'Read from the top rim above the glass.',
        'Hold your eye strictly horizontal to the lowest point of the concave meniscus.',
        'Angle your eye 45 degrees from the side.',
        'Read only when the liquid is actively pouring.'
      ],
      correct: 1,
      explanation: 'Aligning your sight-line with the bottom of the curved meniscus eliminates line-of-sight parallax displacement.'
    }
  ];

  const currentQuiz = QUIZ_QUESTIONS[0];

  const handleSelectQuizOption = (idx: number) => {
    if (quizAnswered) return;
    setSelectedQuizIdx(idx);
    setQuizAnswered(true);
    const correct = idx === currentQuiz.correct;
    setIsCorrect(correct);
    if (correct) {
      StorageService.addXP(50, 'Daily Quiz Solved');
      SpeechService.playSound('success');
      confetti({ particleCount: 40, spread: 70 });
    } else {
      SpeechService.playSound('alert');
    }
  };

  const nextLevelXP = profile.level * 200;
  const currentLevelBaseXP = (profile.level - 1) * 200;
  const progressPercent = Math.min(100, Math.max(0, ((profile.xp - currentLevelBaseXP) / (nextLevelXP - currentLevelBaseXP)) * 100));

  return (
    <div className="space-y-4">
      {/* Profile & XP Status Header */}
      <div className="bg-slate-900 text-white rounded-xl p-4 shadow-sm border border-slate-800 relative overflow-hidden">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-xl">
              🎓
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold">{profile.name}</h2>
                <span className="text-[10px] bg-blue-950 text-blue-300 px-2 py-0.5 rounded border border-blue-800 font-bold uppercase tracking-wider">
                  Level {profile.level} Scientist
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{profile.school} &bull; {profile.grade}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700 text-center">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Total XP</span>
              <span className="text-sm font-bold font-mono text-amber-300">{profile.xp} XP</span>
            </div>

            <div className="bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700 text-center">
              <span className="text-[10px] text-rose-300 uppercase tracking-wider flex items-center justify-center gap-1 font-bold">
                <Flame className="w-3 h-3 text-rose-400" />
                <span>Streak</span>
              </span>
              <span className="text-sm font-bold font-mono text-rose-300">{profile.streakDays} Days</span>
            </div>
          </div>
        </div>

        {/* Level Progress Bar */}
        <div className="mt-3.5 pt-3 border-t border-slate-800 relative z-10 space-y-1">
          <div className="flex justify-between text-[11px] text-slate-400">
            <span>Level {profile.level}</span>
            <span>Level {profile.level + 1} ({profile.xp} / {nextLevelXP} XP)</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all duration-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Badges & Achievements Grid */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Trophy className="w-4 h-4 text-amber-500" />
          <span>Earned STEM Badges & Precision Honors</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {INITIAL_BADGES.map((b) => {
            const isUnlocked = profile.badges.includes(b.id);
            return (
              <div
                key={b.id}
                className={`p-3 rounded-lg border transition relative flex flex-col justify-between ${
                  isUnlocked
                    ? 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 shadow-sm'
                    : 'bg-slate-50/50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60 grayscale'
                }`}
              >
                <div>
                  <div className="w-9 h-9 rounded-lg bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-lg mb-2 border border-amber-200 dark:border-amber-800">
                    {b.icon}
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-white">{b.name}</h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{b.description}</p>
                </div>
                <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-[10px]">
                  <span className="font-semibold text-amber-600 dark:text-amber-400">+{b.xpReward} XP</span>
                  {isUnlocked ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-0.5">
                      <CheckCircle2 className="w-3 h-3" /> Unlocked
                    </span>
                  ) : (
                    <span className="text-slate-400 font-semibold">Locked</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily Lab Safety & Science Quiz */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-blue-500" />
            <span>Daily Lab Safety & Error Theory Quiz</span>
          </h3>
          <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
            +50 XP Reward
          </span>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 space-y-2.5">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {currentQuiz.q}
          </p>

          <div className="space-y-1.5">
            {currentQuiz.options.map((opt, idx) => {
              let optStyle = 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400';
              if (quizAnswered) {
                if (idx === currentQuiz.correct) {
                  optStyle = 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-bold';
                } else if (selectedQuizIdx === idx) {
                  optStyle = 'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-800 dark:text-rose-200';
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelectQuizOption(idx)}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs transition ${optStyle}`}
                >
                  <span className="font-bold mr-2">{String.fromCharCode(65 + idx)}.</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {quizAnswered && (
            <div className={`p-2.5 rounded-lg text-xs ${isCorrect ? 'bg-emerald-100/80 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200' : 'bg-amber-100/80 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'}`}>
              <strong>{isCorrect ? '🎉 Correct! ' : '💡 Explanation: '}</strong>
              {currentQuiz.explanation}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
