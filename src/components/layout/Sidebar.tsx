import React, { useState } from 'react';
import { FlaskConical, BookOpen, Users, Award, HardDrive, Atom, TestTube, Leaf, ChevronDown, ChevronRight } from 'lucide-react';
import { ExperimentDef, LanguageCode, StudentProfile, ExperimentCategory } from '../../types';
import { EXPERIMENTS } from '../../data/experiments';
import { getTranslation } from '../../services/translate';

interface Props {
  lang: LanguageCode;
  activeNav: 'experiments' | 'notebook' | 'teacher' | 'challenges' | 'sync';
  onNavChange: (nav: 'experiments' | 'notebook' | 'teacher' | 'challenges' | 'sync') => void;
  selectedExpId: string;
  onSelectExperiment: (id: string) => void;
  profile: StudentProfile;
  onToggleRole: () => void;
}

export const Sidebar: React.FC<Props> = ({
  lang,
  activeNav,
  onNavChange,
  selectedExpId,
  onSelectExperiment,
  profile,
  onToggleRole,
}) => {
  const t = (key: string) => getTranslation(lang, key);
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<'all' | ExperimentCategory>('all');

  const physicsExps = EXPERIMENTS.filter((e) => e.category === 'physics');
  const chemistryExps = EXPERIMENTS.filter((e) => e.category === 'chemistry');
  const biologyExps = EXPERIMENTS.filter((e) => e.category === 'biology');

  const subjectMeta: Record<ExperimentCategory, { label: string; icon: any; color: string; bg: string; border: string }> = {
    physics: {
      label: lang === 'hi' ? 'भौतिक विज्ञान (Physics)' : lang === 'bn' ? 'পদার্থবিজ্ঞান (Physics)' : 'Physics',
      icon: Atom,
      color: 'text-sky-400',
      bg: 'bg-sky-500/10',
      border: 'border-sky-500/30',
    },
    chemistry: {
      label: lang === 'hi' ? 'रसायन विज्ञान (Chemistry)' : lang === 'bn' ? 'রসায়ন (Chemistry)' : 'Chemistry',
      icon: TestTube,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
    },
    biology: {
      label: lang === 'hi' ? 'जीव विज्ञान (Biology)' : lang === 'bn' ? 'জীববিজ্ঞান (Biology)' : 'Biology',
      icon: Leaf,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/30',
    },
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const renderExperimentList = (exps: ExperimentDef[], category: ExperimentCategory) => {
    const meta = subjectMeta[category];
    const Icon = meta.icon;

    return (
      <div key={category} className="space-y-1">
        <div className="flex items-center justify-between px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          <div className="flex items-center gap-1.5">
            <Icon className={`w-3.5 h-3.5 ${meta.color}`} />
            <span>{meta.label}</span>
          </div>
          <span className="text-[10px] font-mono text-slate-500 bg-slate-800 px-1.5 py-0.2 rounded">
            {exps.length}
          </span>
        </div>

        <div className="space-y-0.5 pl-1.5">
          {exps.map((exp) => {
            const isSelected = activeNav === 'experiments' && selectedExpId === exp.id;
            return (
              <button
                key={exp.id}
                onClick={() => {
                  onSelectExperiment(exp.id);
                  onNavChange('experiments');
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition text-left group ${
                  isSelected
                    ? 'bg-blue-600 text-white font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/70'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      isSelected ? 'bg-white' : 'bg-slate-600 group-hover:bg-slate-400'
                    }`}
                  />
                  <span className="truncate">{t(exp.titleKey)}</span>
                </div>
                <span className={`text-[9px] font-mono px-1 rounded uppercase shrink-0 ${
                  isSelected ? 'text-blue-100 bg-blue-700/60' : 'text-slate-500'
                }`}>
                  {exp.gradeLevel.split(' ')[1] || '10'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 shrink-0 select-none overflow-y-auto h-full">
      {/* Brand Header */}
      <div className="p-3.5 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-md shadow-blue-500/20 shrink-0">
            PS
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-white tracking-tight flex items-center gap-1">
              <span>{t('appName')}</span>
            </h1>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
              STEM Virtual Labs
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sections */}
      <div className="p-3 space-y-4 flex-1">
        {/* Subject Filter Pills */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-[10px] font-bold">
          <button
            onClick={() => setSelectedSubjectFilter('all')}
            className={`flex-1 py-1 rounded text-center transition ${
              selectedSubjectFilter === 'all' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Subjects
          </button>
          <button
            onClick={() => setSelectedSubjectFilter('physics')}
            className={`px-2 py-1 rounded text-center transition ${
              selectedSubjectFilter === 'physics' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-sky-400'
            }`}
            title="Physics"
          >
            Phy
          </button>
          <button
            onClick={() => setSelectedSubjectFilter('chemistry')}
            className={`px-2 py-1 rounded text-center transition ${
              selectedSubjectFilter === 'chemistry' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-amber-400'
            }`}
            title="Chemistry"
          >
            Chem
          </button>
          <button
            onClick={() => setSelectedSubjectFilter('biology')}
            className={`px-2 py-1 rounded text-center transition ${
              selectedSubjectFilter === 'biology' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-emerald-400'
            }`}
            title="Biology"
          >
            Bio
          </button>
        </div>

        {/* Section 1: Subject Categories */}
        <div className="space-y-3">
          {(selectedSubjectFilter === 'all' || selectedSubjectFilter === 'physics') &&
            renderExperimentList(physicsExps, 'physics')}

          {(selectedSubjectFilter === 'all' || selectedSubjectFilter === 'chemistry') &&
            renderExperimentList(chemistryExps, 'chemistry')}

          {(selectedSubjectFilter === 'all' || selectedSubjectFilter === 'biology') &&
            renderExperimentList(biologyExps, 'biology')}
        </div>

        {/* Section 2: Laboratory Tools */}
        <div className="pt-2 border-t border-slate-800/80">
          <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Student & Teacher Tools
          </div>
          <nav className="space-y-0.5">
            <button
              onClick={() => onNavChange('notebook')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition text-left ${
                activeNav === 'notebook'
                  ? 'bg-blue-600 text-white font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/70'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>{t('nav_notebook')}</span>
            </button>

            <button
              onClick={() => onNavChange('challenges')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition text-left ${
                activeNav === 'challenges'
                  ? 'bg-blue-600 text-white font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/70'
              }`}
            >
              <Award className="w-3.5 h-3.5 shrink-0" />
              <span>{t('nav_challenges')}</span>
            </button>

            <button
              onClick={() => onNavChange('teacher')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition text-left ${
                activeNav === 'teacher'
                  ? 'bg-blue-600 text-white font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/70'
              }`}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>{t('nav_teacher')}</span>
            </button>

            <button
              onClick={() => onNavChange('sync')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition text-left ${
                activeNav === 'sync'
                  ? 'bg-blue-600 text-white font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/70'
              }`}
            >
              <HardDrive className="w-3.5 h-3.5 shrink-0" />
              <span>{t('nav_sync')}</span>
            </button>
          </nav>
        </div>
      </div>

      {/* Bottom Sync Status & User Profile */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/60 space-y-2.5">
        {/* Offline Ready Indicator */}
        <div className="flex items-center justify-between text-[10px] text-slate-400 bg-slate-800/80 px-2.5 py-1.5 rounded-md border border-slate-700/60">
          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Offline Ready</span>
          </div>
          <span className="font-mono text-slate-400">v1.2</span>
        </div>

        {/* Profile & Role Card */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-md bg-blue-700 border border-blue-600 flex items-center justify-center text-[10px] font-bold text-white shrink-0">
              {getInitials(profile.name)}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">{profile.name}</div>
              <div className="text-[9px] text-slate-400 truncate uppercase">
                {profile.grade} &bull; {profile.school.split(' ')[0]}
              </div>
            </div>
          </div>

          <button
            onClick={onToggleRole}
            className={`px-2 py-1 rounded text-[9px] font-bold border transition shrink-0 ${
              profile.role === 'teacher'
                ? 'bg-purple-950/80 text-purple-300 border-purple-800 hover:bg-purple-900'
                : 'bg-blue-950/80 text-blue-300 border-blue-800 hover:bg-blue-900'
            }`}
            title={`Switch to ${profile.role === 'student' ? 'Teacher' : 'Student'} mode`}
          >
            {profile.role === 'student' ? 'STUDENT' : 'TEACHER'}
          </button>
        </div>
      </div>
    </aside>
  );
};
