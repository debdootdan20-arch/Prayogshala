import React, { useState } from 'react';
import { StorageService } from '../../services/storage';
import { getTranslation } from '../../services/translate';
import { getExperimentTheory } from '../../data/experimentTheory';
import { LanguageCode } from '../../types';
import {
  BookOpen,
  Target,
  Sparkles,
  Binary,
  Cpu,
  ShieldCheck,
  AlertTriangle,
  ListOrdered,
  ArrowRight,
  Lightbulb,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  Atom,
} from 'lucide-react';

interface ExperimentTheoryViewProps {
  experimentId: string;
  lang?: LanguageCode;
  onStartPractical: () => void;
}

export const ExperimentTheoryView: React.FC<ExperimentTheoryViewProps> = ({
  experimentId,
  lang,
  onStartPractical,
}) => {
  const currentLang: LanguageCode = (lang || StorageService.getLanguage() || 'en') as LanguageCode;
  const t = (key: string) => getTranslation(currentLang, key);
  const theory = getExperimentTheory(experimentId, currentLang);
  const [showFullDerivation, setShowFullDerivation] = useState<boolean>(true);

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-purple-700 to-blue-700 text-white rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-x-8 translate-y-8">
          <BookOpen className="w-64 h-64" />
        </div>

        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold uppercase tracking-wider text-white">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            <span>{t('tab_theory')} &bull; {theory.gradeCurriculum}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {theory.title}
          </h2>

          {/* Aim / Objective Card */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 flex items-start gap-3">
            <Target className="w-6 h-6 text-amber-300 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-100">
                {t('theory_aim')}
              </h3>
              <p className="text-sm sm:text-base text-white/95 mt-1 font-medium leading-relaxed">
                {theory.aim}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Principle & Main Governing Formula */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Principle */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-md border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100 dark:border-slate-700">
              <div className="p-2 bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-lg">
                <Lightbulb className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                {t('theory_principle')}
              </h3>
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
              {theory.principle}
            </p>
          </div>

          {/* Variables Legend */}
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
              {t('theory_variables')}:
            </h4>
            <div className="space-y-2 text-xs">
              <div className="bg-slate-50 dark:bg-slate-700/50 p-2.5 rounded-lg border border-slate-100 dark:border-slate-600/50">
                <span className="font-bold text-indigo-600 dark:text-indigo-400">Independent Variable: </span>
                <span className="text-slate-700 dark:text-slate-300">{theory.variables.independent}</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-700/50 p-2.5 rounded-lg border border-slate-100 dark:border-slate-600/50">
                <span className="font-bold text-emerald-600 dark:text-emerald-400">Dependent Variable: </span>
                <span className="text-slate-700 dark:text-slate-300">{theory.variables.dependent}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Primary Formula, Word Equation & Chemical Equation */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-md border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-700">
              <div className="p-2 bg-purple-50 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 rounded-lg">
                <Binary className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                {t('theory_formula')}
              </h3>
            </div>

            {/* Primary Equation Badge */}
            <div className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-950/40 dark:to-indigo-950/40 border border-purple-200 dark:border-purple-800/60 rounded-xl p-4 text-center">
              <div className="text-xs uppercase font-bold text-purple-600 dark:text-purple-400 tracking-wider mb-1">
                Governing Equation:
              </div>
              <div className="text-base sm:text-lg font-bold text-purple-900 dark:text-purple-200 font-sans tracking-wide">
                {theory.formulaDisplay.primaryEquation}
              </div>
            </div>

            {/* Word Equation (Clean & Human-Readable) */}
            {theory.formulaDisplay.wordEquation && (
              <div className="bg-slate-50 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5">
                <span className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 block mb-1">
                  Equation in Words:
                </span>
                <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                  {theory.formulaDisplay.wordEquation}
                </p>
              </div>
            )}

            {/* Balanced Chemical Equation (Crucial for Photosynthesis & Chemistry) */}
            {theory.formulaDisplay.chemicalEquation && (
              <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-400 mb-1">
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>Balanced Chemical Reaction Formula:</span>
                </div>
                <p className="text-xs sm:text-sm font-mono font-bold text-emerald-900 dark:text-emerald-200 bg-white/70 dark:bg-slate-900/70 p-2 rounded-lg border border-emerald-200 dark:border-emerald-800">
                  {theory.formulaDisplay.chemicalEquation}
                </p>
              </div>
            )}
          </div>

          <div className="mt-4">
            <button
              onClick={() => setShowFullDerivation(!showFullDerivation)}
              className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 transition cursor-pointer"
            >
              <span>{theory.formulaDisplay.derivationTitle}</span>
              {showFullDerivation ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Understandable Step-by-Step Derivation Section (Non-Code, Human Readable) */}
      {showFullDerivation && theory.formulaDisplay.derivationSteps && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-md border border-slate-200 dark:border-slate-700 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-700">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <Atom className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                {theory.formulaDisplay.derivationTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Clear conceptual breakdown without confusing code syntax
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {theory.formulaDisplay.derivationSteps.map((dStep, idx) => (
              <div
                key={idx}
                className="bg-slate-50 dark:bg-slate-700/40 rounded-xl p-4 border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-2.5"
              >
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-wide">
                    {dStep.step}
                  </span>
                  <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-800 font-mono text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 text-center">
                    {dStep.math}
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                  {dStep.explanation}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Circuit / Rig Diagram Overview */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-md border border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100 dark:border-slate-700">
          <div className="p-2 bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 rounded-lg">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              {theory.diagramTitle}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {theory.diagramDescription}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {theory.variables.controlled.map((item, idx) => (
            <div
              key={idx}
              className="bg-slate-50 dark:bg-slate-700/40 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Controlled: {item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Step-by-Step Practical Procedure */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-md border border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100 dark:border-slate-700">
          <div className="p-2 bg-amber-50 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 rounded-lg">
            <ListOrdered className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            {t('theory_procedure')}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {theory.stepSummaries.map((step) => (
            <div
              key={step.stepNumber}
              className="bg-slate-50 dark:bg-slate-700/30 rounded-xl p-4 border border-slate-200/80 dark:border-slate-700 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-6 h-6 rounded-full bg-amber-500 text-white font-bold text-xs flex items-center justify-center">
                    {step.stepNumber}
                  </span>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    {step.title}
                  </h4>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {step.explanation}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center gap-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{step.visualHint}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Precautions & Sources of Error */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Safety & Precautions */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-md border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100 dark:border-slate-700">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              {t('theory_precautions')}
            </h3>
          </div>

          <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
            {theory.precautions.map((prec, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold mt-0.5">•</span>
                <span>{prec}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Error Sources */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-md border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100 dark:border-slate-700">
            <div className="p-2 bg-rose-50 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 rounded-lg">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              {t('theory_errors')}
            </h3>
          </div>

          <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
            {theory.errorSources.map((err, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-rose-500 font-bold mt-0.5">•</span>
                <span>{err}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Start Practical CTA Button */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 rounded-2xl p-6 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold">
            Ready to Begin Practical Laboratory Work?
          </h3>
          <p className="text-xs text-emerald-100 mt-0.5">
            Switch to the interactive simulation workbench to calibrate variables and log data.
          </p>
        </div>

        <button
          onClick={onStartPractical}
          className="flex items-center gap-2 px-6 py-3 bg-white text-emerald-700 hover:bg-emerald-50 font-bold rounded-xl shadow-md transition transform hover:scale-[1.02] cursor-pointer shrink-0 text-sm"
        >
          <span>{t('btn_start_practical')}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
