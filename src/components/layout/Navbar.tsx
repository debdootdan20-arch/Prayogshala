import React from 'react';
import { FlaskConical, Globe, Sun, Moon, ShieldCheck, WifiOff, Award, BookOpen, Users, HardDrive, RefreshCw } from 'lucide-react';
import { LanguageCode, StudentProfile } from '../../types';
import { SUPPORTED_LANGUAGES, getTranslation } from '../../services/translate';

interface Props {
  lang: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  activeNav: 'experiments' | 'notebook' | 'teacher' | 'challenges' | 'sync';
  onNavChange: (nav: 'experiments' | 'notebook' | 'teacher' | 'challenges' | 'sync') => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  profile: StudentProfile;
  onToggleRole: () => void;
}

export const Navbar: React.FC<Props> = ({
  lang,
  onLanguageChange,
  activeNav,
  onNavChange,
  isDarkMode,
  onToggleDarkMode,
  profile,
  onToggleRole,
}) => {
  const t = (key: string) => getTranslation(lang, key);

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo & Offline Badge */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavChange('experiments')}
              className="flex items-center gap-2.5 group text-left"
            >
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-amber-500 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition transform">
                <FlaskConical className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 via-purple-600 to-amber-600 bg-clip-text text-transparent">
                  {t('appName')}
                </h1>
                <span className="text-[10px] text-slate-400 block font-medium">
                  {t('tagline')}
                </span>
              </div>
            </button>

            {/* Offline-Ready Live Tag */}
            <div className="hidden md:flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 px-2.5 py-1 rounded-full text-[11px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>{t('offline_status')}</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-semibold">
            <button
              onClick={() => onNavChange('experiments')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl transition ${
                activeNav === 'experiments'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>{t('nav_experiments')}</span>
            </button>

            <button
              onClick={() => onNavChange('notebook')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl transition ${
                activeNav === 'notebook'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{t('nav_notebook')}</span>
            </button>

            <button
              onClick={() => onNavChange('teacher')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl transition ${
                activeNav === 'teacher'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{t('nav_teacher')}</span>
            </button>

            <button
              onClick={() => onNavChange('challenges')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl transition ${
                activeNav === 'challenges'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>{t('nav_challenges')}</span>
            </button>

            <button
              onClick={() => onNavChange('sync')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl transition ${
                activeNav === 'sync'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600'
              }`}
            >
              <HardDrive className="w-3.5 h-3.5" />
              <span>{t('nav_sync')}</span>
            </button>
          </nav>

          {/* Right Tools: Language Dropdown, Dark Mode, Role Toggle */}
          <div className="flex items-center gap-2">
            {/* Language Selector */}
            <div className="relative flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 text-xs">
              <Globe className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 mr-1.5" />
              <select
                value={lang}
                onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                className="bg-transparent text-slate-800 dark:text-slate-200 font-semibold focus:outline-none cursor-pointer"
                title={t('switch_lang')}
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">
                    {l.flag} {l.nativeName} ({l.name})
                  </option>
                ))}
              </select>
            </div>

            {/* Dark Mode Toggle */}
            <button
              onClick={onToggleDarkMode}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              title="Toggle Dark / Light Mode"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>

            {/* Role Toggle Student / Teacher */}
            <button
              onClick={onToggleRole}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                profile.role === 'teacher'
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-sm'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm'
              }`}
            >
              <span>{profile.role === 'teacher' ? '👩‍🏫 ' + t('role_teacher') : '🎓 ' + t('role_student')}</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Row */}
        <div className="flex lg:hidden overflow-x-auto py-2 border-t border-slate-100 dark:border-slate-800 gap-2 no-scrollbar text-xs font-semibold">
          <button
            onClick={() => onNavChange('experiments')}
            className={`px-3 py-1 rounded-lg shrink-0 ${activeNav === 'experiments' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
          >
            {t('nav_experiments')}
          </button>
          <button
            onClick={() => onNavChange('notebook')}
            className={`px-3 py-1 rounded-lg shrink-0 ${activeNav === 'notebook' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
          >
            {t('nav_notebook')}
          </button>
          <button
            onClick={() => onNavChange('teacher')}
            className={`px-3 py-1 rounded-lg shrink-0 ${activeNav === 'teacher' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
          >
            {t('nav_teacher')}
          </button>
          <button
            onClick={() => onNavChange('challenges')}
            className={`px-3 py-1 rounded-lg shrink-0 ${activeNav === 'challenges' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
          >
            {t('nav_challenges')}
          </button>
          <button
            onClick={() => onNavChange('sync')}
            className={`px-3 py-1 rounded-lg shrink-0 ${activeNav === 'sync' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
          >
            {t('nav_sync')}
          </button>
        </div>
      </div>
    </header>
  );
};
