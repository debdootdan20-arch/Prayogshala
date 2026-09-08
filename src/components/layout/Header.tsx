import React from 'react';
import { Globe, Sun, Moon, Award, Download, ShieldCheck, RefreshCw, Layers } from 'lucide-react';
import { ExperimentDef, LanguageCode, StudentProfile } from '../../types';
import { SUPPORTED_LANGUAGES, getTranslation } from '../../services/i18n';

interface Props {
  lang: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  activeNav: 'experiments' | 'notebook' | 'teacher' | 'challenges' | 'sync';
  selectedExperiment?: ExperimentDef;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  profile: StudentProfile;
  onExportLabReport?: () => void;
}

export const Header: React.FC<Props> = ({
  lang,
  onLanguageChange,
  activeNav,
  selectedExperiment,
  isDarkMode,
  onToggleDarkMode,
  profile,
  onExportLabReport,
}) => {
  const t = (key: string) => getTranslation(lang, key);

  const majorLanguages: LanguageCode[] = ['en', 'hi', 'bn', 'te', 'ta', 'mr', 'gu'];

  return (
    <header className="h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 shrink-0 transition-colors z-20">
      {/* Left Breadcrumb & Unit Pill */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
            {activeNav === 'experiments' ? 'Active Lab' : activeNav.toUpperCase()}
          </span>
          <span className="text-slate-300 dark:text-slate-700">&bull;</span>
          <div className="font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm flex items-center gap-1.5">
            {activeNav === 'experiments' && selectedExperiment ? (
              <span>{t(selectedExperiment.titleKey)}</span>
            ) : activeNav === 'notebook' ? (
              <span>{t('nav_notebook')}</span>
            ) : activeNav === 'teacher' ? (
              <span>{t('nav_teacher')}</span>
            ) : activeNav === 'challenges' ? (
              <span>{t('nav_challenges')}</span>
            ) : (
              <span>{t('nav_sync')}</span>
            )}
          </div>
        </div>

        {activeNav === 'experiments' && selectedExperiment && (
          <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            {selectedExperiment.curriculumTopic}
          </span>
        )}
      </div>

      {/* Right Controls: Languages, XP, Theme, Export */}
      <div className="flex items-center gap-3">
        {/* Compact Multilingual Switcher */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700">
          <div className="hidden xl:flex items-center">
            {majorLanguages.map((code) => {
              const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === code);
              if (!langObj) return null;
              const isCurrent = lang === code;
              return (
                <button
                  key={code}
                  onClick={() => onLanguageChange(code)}
                  className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-all ${
                    isCurrent
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title={`${langObj.nativeName} (${langObj.name})`}
                >
                  {langObj.nativeName}
                </button>
              );
            })}
          </div>

          <div className="relative flex items-center px-2 py-1">
            <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 mr-1" />
            <select
              value={lang}
              onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
              className="bg-transparent text-slate-800 dark:text-slate-200 text-xs font-semibold focus:outline-none cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option
                  key={l.code}
                  value={l.code}
                  className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  {l.flag} {l.nativeName} ({l.name})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Gamification XP Badge */}
        <div className="hidden sm:flex items-center gap-1.5 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60 px-2.5 py-1 rounded-full text-xs font-bold shadow-sm">
          <span>★</span>
          <span>{profile.xp.toLocaleString()} XP</span>
        </div>

        {/* Dark Mode Toggle */}
        <button
          onClick={onToggleDarkMode}
          className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          title="Toggle Theme"
        >
          {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
        </button>

        {/* Export / Quick Action */}
        {onExportLabReport && (
          <button
            onClick={onExportLabReport}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Report</span>
          </button>
        )}
      </div>
    </header>
  );
};
