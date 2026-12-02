/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { PendulumLab } from './components/experiments/PendulumLab';
import { TitrationLab } from './components/experiments/TitrationLab';
import { PhotosynthesisLab } from './components/experiments/PhotosynthesisLab';
import { OhmsLawLab } from './components/experiments/OhmsLawLab';
import { NotebookWorkbench } from './components/notebook/NotebookWorkbench';
import { TeacherDashboard } from './components/teacher/TeacherDashboard';
import { ChallengeHub } from './components/gamification/ChallengeHub';
import { OfflineSyncPanel } from './components/sync/OfflineSyncPanel';

import { EXPERIMENTS } from './data/experiments';
import { LanguageCode, ObservationTrial, StudentProfile, ExperimentDef } from './types';
import { getTranslation } from './services/i18n';
import { StorageService } from './services/storage';
import { PDFReportGenerator } from './services/pdfReport';
import { Menu, X, Download, FlaskConical, BookOpen, Award, Users, HardDrive } from 'lucide-react';

export default function App() {
  const [lang, setLang] = useState<LanguageCode>(
    () => StorageService.getLanguage()
  );
  const [activeNav, setActiveNav] = useState<'experiments' | 'notebook' | 'teacher' | 'challenges' | 'sync'>('experiments');
  const [selectedExpId, setSelectedExpId] = useState<string>('exp_pendulum');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [profile, setProfile] = useState<StudentProfile>(() => StorageService.getProfile());

  // Trials state for selected experiment
  const [trials, setTrials] = useState<ObservationTrial[]>(() => StorageService.getObservations('exp_pendulum'));

  // Handle language selection and save the preference
  const handleLanguageChange = (newLang: LanguageCode) => {
    StorageService.setLanguage(newLang);
    setLang(newLang);
  };

  // Sync trials when experiment selection changes
  useEffect(() => {
    setTrials(StorageService.getObservations(selectedExpId));
  }, [selectedExpId]);

  // Sync Dark mode with HTML document class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const activeExperiment: ExperimentDef = EXPERIMENTS.find((e) => e.id === selectedExpId) || EXPERIMENTS[0];

  const handleTrialAdded = (trial: ObservationTrial) => {
    trial.trialNumber = trials.length + 1;
    const updated = StorageService.saveObservation(selectedExpId, trial);
    setTrials(updated);
    // Award XP
    StorageService.addXP(25, 'Recorded Quantitative Trial');
    setProfile(StorageService.getProfile());
  };

  const handleDeleteTrial = (trialId: string) => {
    const updated = StorageService.deleteObservation(selectedExpId, trialId);
    setTrials(updated);
  };

  const handleClearAll = () => {
    StorageService.clearObservations(selectedExpId);
    setTrials([]);
  };

  const handleToggleRole = () => {
    const newRole = profile.role === 'student' ? 'teacher' : 'student';
    const updated = { ...profile, role: newRole as any };
    StorageService.saveProfile(updated);
    setProfile(updated);
    if (newRole === 'teacher') {
      setActiveNav('teacher');
    } else {
      setActiveNav('experiments');
    }
  };

  const handleExportLabReport = () => {
    PDFReportGenerator.downloadPDF({
      experiment: activeExperiment,
      trials,
      profile,
      lang,
    });
  };

  const t = (key: string) => getTranslation(lang, key);

  return (
    <div className="flex h-screen w-screen bg-slate-100 dark:bg-slate-950 text-slate-800 dark:text-slate-200 font-sans overflow-hidden">
      {/* High Density Desktop Sidebar */}
      <div className="hidden md:flex shrink-0">
        <Sidebar
          lang={lang}
          activeNav={activeNav}
          onNavChange={setActiveNav}
          selectedExpId={selectedExpId}
          onSelectExperiment={setSelectedExpId}
          profile={profile}
          onToggleRole={handleToggleRole}
        />
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-black/60 backdrop-blur-sm">
          <div className="w-72 h-full bg-slate-900 shadow-2xl flex flex-col">
            <div className="p-4 flex items-center justify-between border-b border-slate-800">
              <span className="font-bold text-white text-sm">Navigation</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <Sidebar
                lang={lang}
                activeNav={activeNav}
                onNavChange={(nav) => {
                  setActiveNav(nav);
                  setMobileMenuOpen(false);
                }}
                selectedExpId={selectedExpId}
                onSelectExperiment={(id) => {
                  setSelectedExpId(id);
                  setMobileMenuOpen(false);
                }}
                profile={profile}
                onToggleRole={handleToggleRole}
              />
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main High Density Viewport Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden p-3 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <Header
              lang={lang}
              onLanguageChange={handleLanguageChange}
              activeNav={activeNav}
              selectedExperiment={activeExperiment}
              isDarkMode={isDarkMode}
              onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
              profile={profile}
              onExportLabReport={handleExportLabReport}
            />
          </div>
        </div>

        {/* Scrollable Main Content Space */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* VIEW 1: EXPERIMENTS SIMULATION & WORKBENCH */}
          {activeNav === 'experiments' && (
            <div className="space-y-6 max-w-7xl mx-auto">
              {/* Active Lab Component */}
              {selectedExpId === 'exp_pendulum' && (
                <PendulumLab
                  experiment={activeExperiment}
                  lang={lang}
                  onTrialAdded={handleTrialAdded}
                />
              )}

              {selectedExpId === 'exp_titration' && (
                <TitrationLab
                  experiment={activeExperiment}
                  lang={lang}
                  onTrialAdded={handleTrialAdded}
                />
              )}

              {selectedExpId === 'exp_photosynthesis' && (
                <PhotosynthesisLab
                  experiment={activeExperiment}
                  lang={lang}
                  onTrialAdded={handleTrialAdded}
                />
              )}

              {selectedExpId === 'exp_ohmslaw' && (
                <OhmsLawLab
                  experiment={activeExperiment}
                  lang={lang}
                  onTrialAdded={handleTrialAdded}
                />
              )}

              {/* Observation Notebook directly embedded below active simulation */}
              <NotebookWorkbench
                experiment={activeExperiment}
                trials={trials}
                lang={lang}
                profile={profile}
                onDeleteTrial={handleDeleteTrial}
                onClearAll={handleClearAll}
              />
            </div>
          )}

          {/* VIEW 2: FULL NOTEBOOK WORKBENCH */}
          {activeNav === 'notebook' && (
            <div className="space-y-6 max-w-7xl mx-auto">
              <div className="flex items-center gap-3 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Experiment Dataset:
                </span>
                <select
                  value={selectedExpId}
                  onChange={(e) => setSelectedExpId(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold focus:outline-none"
                >
                  {EXPERIMENTS.map((e) => (
                    <option key={e.id} value={e.id}>
                      {t(e.titleKey)}
                    </option>
                  ))}
                </select>
              </div>

              <NotebookWorkbench
                experiment={activeExperiment}
                trials={trials}
                lang={lang}
                profile={profile}
                onDeleteTrial={handleDeleteTrial}
                onClearAll={handleClearAll}
              />
            </div>
          )}

          {/* VIEW 3: TEACHER DASHBOARD */}
          {activeNav === 'teacher' && (
            <div className="max-w-7xl mx-auto">
              <TeacherDashboard lang={lang} />
            </div>
          )}

          {/* VIEW 4: CHALLENGES & BADGES */}
          {activeNav === 'challenges' && (
            <div className="max-w-7xl mx-auto">
              <ChallengeHub
                profile={profile}
                lang={lang}
                onSelectExperiment={(id) => {
                  setSelectedExpId(id);
                  setActiveNav('experiments');
                }}
              />
            </div>
          )}

          {/* VIEW 5: OFFLINE SYNC & BACKUP */}
          {activeNav === 'sync' && (
            <div className="max-w-7xl mx-auto">
              <OfflineSyncPanel
                lang={lang}
                onDataRestored={() => {
                  setProfile(StorageService.getProfile());
                  setTrials(StorageService.getObservations(selectedExpId));
                }}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
