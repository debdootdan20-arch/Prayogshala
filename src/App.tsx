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
import { getTranslation, translateText, INDIC_LANG_MAP, cleanSourceText } from './services/translate';
import { StorageService } from './services/storage';
import { OfflineDB } from './services/offlineDb';
import { syncUserObservations } from './services/cloudSync';
import { PDFReportGenerator } from './services/pdfReport';
import { Menu, X } from 'lucide-react';
import { AuthScreen } from './components/auth/AuthScreen';
import { supabase } from './lib/supabase';
import { getCurrentUser, getUserProfile, signOut } from './lib/auth';
import type { AuthProfile } from './types/index';


const originalTextMap = new WeakMap<Text, string>();
const appliedTranslationMap = new WeakMap<Text, string>();
let lastDomTranslationLang: LanguageCode | null = null;

export default function App() {
  const [lang, setLang] = useState<LanguageCode>(() => StorageService.getLanguage());
  const [translationVersion, setTranslationVersion] = useState<number>(0);
  const [activeNav, setActiveNav] = useState<'experiments' | 'notebook' | 'teacher' | 'challenges' | 'sync'>('experiments');
  const [selectedExpId, setSelectedExpId] = useState<string>('exp_pendulum');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [profile, setProfile] = useState<StudentProfile>(() => StorageService.getProfile());
  const [trials, setTrials] = useState<ObservationTrial[]>([]);
  const [authProfile, setAuthProfile] = useState<AuthProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  

  const handleLanguageChange = (newLang: LanguageCode) => {
    StorageService.setLanguage(newLang);
    setLang(newLang);
  };

  // Re-render components whenever IndicTrans2 returns a batch
  useEffect(() => {
    const onTranslated = () => setTranslationVersion((v) => v + 1);
    window.addEventListener('indic-translations-updated', onTranslated);
    return () => window.removeEventListener('indic-translations-updated', onTranslated);
  }, []);
  useEffect(() => {
  let mounted = true;

  const loadAuthenticatedProfile = async (userId: string) => {
    try {
      const data = await getUserProfile(userId);

      if (mounted) {
        setAuthProfile(data);
        setProfile((current) => ({
          ...current,
          name: data.full_name || current.name,
          role: data.role,
        }));

        setActiveNav(
          data.role === 'teacher' ? 'teacher' : 'experiments'
        );
      }
    } catch (error) {
      console.error('Failed to load authenticated profile:', error);

      if (mounted) {
        setAuthProfile(null);
      }
    } finally {
      if (mounted) {
        setAuthLoading(false);
      }
    }
  };

  const initializeAuth = async () => {
    try {
      const user = await getCurrentUser();

      if (user) {
        await loadAuthenticatedProfile(user.id);
      } else if (mounted) {
        setAuthProfile(null);
        setAuthLoading(false);
      }
    } catch (error) {
      console.error('Authentication initialization failed:', error);

      if (mounted) {
        setAuthProfile(null);
        setAuthLoading(false);
      }
    }
  };

  void initializeAuth();

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' && session?.user) {
      setAuthLoading(true);
      void loadAuthenticatedProfile(session.user.id);
    } else if (event === 'SIGNED_OUT') {
      setAuthProfile(null);
      setAuthLoading(false);
    }
  });

  return () => {
    mounted = false;
    subscription.unsubscribe();
  };
}, []);

   useEffect(() => {
  let cancelled = false;

  if (!authProfile?.id) {
    setTrials([]);
    return () => {
      cancelled = true;
    };
  }

  OfflineDB.getUserObservations(authProfile.id, selectedExpId)
    .then((data) => {
      if (!cancelled) {
        setTrials(data);
      }
    })
    .catch((error) => {
      console.error('Failed to load user observations:', error);
    });

  return () => {
    cancelled = true;
  };
}, [selectedExpId, authProfile?.id]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Translate all remaining English text nodes, placeholders, titles, and aria-labels
  useEffect(() => {
    let isCancelled = false;
    let throttleTimer: ReturnType<typeof setTimeout> | null = null;
    let isApplying = false;

    const collectTextNodes = (): Text[] => {
      const nodes: Text[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let current = walker.nextNode();
      while (current) {
        const textNode = current as Text;
        const parentTag = textNode.parentElement?.tagName;
        if (
          parentTag &&
          !['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'PRE'].includes(parentTag)
        ) {
          nodes.push(textNode);
        }
        current = walker.nextNode();
      }
      return nodes;
    };

    const shouldTranslate = (text: string): boolean => {
      const trimmed = text.trim();
      if (!trimmed || trimmed.length < 2) return false;
      if (!/[A-Za-z]{2,}/.test(trimmed)) return false;
      if (/[=√π∫∑]/.test(trimmed) && !/[A-Za-z]{4,}/.test(trimmed)) return false;
      return true;
    };

    const runPageTranslation = async () => {
      if (isCancelled || isApplying) return;
      isApplying = true;

      try {
        const nodes = collectTextNodes();
        const attrElements = Array.from(
          document.querySelectorAll<HTMLElement>(
            'input[placeholder], textarea[placeholder], [title], [aria-label]'
          )
        );

        // Restore previously translated text when the selected language changes.
if (lastDomTranslationLang !== lang) {
  for (const node of nodes) {
    const previousTranslation = appliedTranslationMap.get(node);

    if (previousTranslation !== undefined && node.nodeValue === previousTranslation) {
      const original = originalTextMap.get(node);

      if (original !== undefined) {
        node.nodeValue = original;
      }
    }

    appliedTranslationMap.delete(node);
  }

  for (const el of attrElements) {
    for (const attr of ['placeholder', 'title', 'aria-label'] as const) {
      const original = el.getAttribute(`data-orig-${attr}`);

      if (original !== null) {
        el.setAttribute(attr, original);
      }
    }
  }

  lastDomTranslationLang = lang;
}

        // Restore original English when English is active
        if (lang === 'en' || !INDIC_LANG_MAP[lang]) {
          for (const node of nodes) {
            const orig = originalTextMap.get(node);
            if (orig !== undefined && node.nodeValue !== orig) {
              node.nodeValue = orig;
            }
            appliedTranslationMap.delete(node);
          }
          for (const el of attrElements) {
            for (const attr of ['placeholder', 'title', 'aria-label'] as const) {
              const saved = el.getAttribute(`data-orig-${attr}`);
              if (saved !== null) el.setAttribute(attr, saved);
            }
          }
          return;
        }

        const targetCode = INDIC_LANG_MAP[lang];
        const textItems: { node: Text; orig: string; trimmed: string }[] = [];
        const attrItems: {
          el: HTMLElement;
          attr: 'placeholder' | 'title' | 'aria-label';
          orig: string;
        }[] = [];

        for (const node of nodes) {
  let currentVal = node.nodeValue ?? '';

  // Restore the original text before translating into another language.
  if (appliedTranslationMap.get(node) === currentVal) {
    const original = originalTextMap.get(node);

    if (original !== undefined) {
      node.nodeValue = original;
      currentVal = original;
    }

    appliedTranslationMap.delete(node);
  }

  // Save the original only once. Never overwrite it with translated text.
  if (!originalTextMap.has(node)) {
    originalTextMap.set(node, currentVal);
  }

  const orig = originalTextMap.get(node) ?? currentVal;
  const trimmed = cleanSourceText(orig);

  if (!shouldTranslate(trimmed)) continue;

  textItems.push({ node, orig: trimmed, trimmed });
}
        for (const el of attrElements) {
          for (const attr of ['placeholder', 'title', 'aria-label'] as const) {
            const val = el.getAttribute(attr);
            if (!val) continue;

            if (!el.hasAttribute(`data-orig-${attr}`) || /[A-Za-z]{2,}/.test(val)) {
              el.setAttribute(`data-orig-${attr}`, val);
            }
            const origVal = el.getAttribute(`data-orig-${attr}`) ?? val;
            if (shouldTranslate(origVal) && val === origVal) {
              attrItems.push({ el, attr, orig: cleanSourceText(origVal) });
            }
          }
        }

        const uniqueTexts = Array.from(
          new Set([
            ...textItems.map((i) => i.trimmed),
            ...attrItems.map((i) => i.orig),
          ])
        );

        if (uniqueTexts.length === 0) return;

        const translatedList = await translateText(uniqueTexts, targetCode);
        if (isCancelled) return;

        const lookup = new Map<string, string>();
        uniqueTexts.forEach((src, idx) => {
          lookup.set(src, translatedList[idx]);
        });

        for (const { node, orig, trimmed } of textItems) {
          const translated = lookup.get(trimmed);
          const updatedVal =
            translated && translated !== trimmed ? orig.replace(trimmed, translated) : orig;
          node.nodeValue = updatedVal;
          appliedTranslationMap.set(node, updatedVal);
        }

        for (const { el, attr, orig } of attrItems) {
          const translated = lookup.get(orig);
          if (translated && translated !== orig) {
            el.setAttribute(attr, translated);
          }
        }
      } catch (err) {
        console.warn('IndicTrans2 DOM translation skipped:', err);
      } finally {
        isApplying = false;
      }
    };

    runPageTranslation();

    // Throttle instead of debounce so running timers do not block translation
    const observer = new MutationObserver(() => {
      if (isApplying || lang === 'en' || throttleTimer) return;
      throttleTimer = setTimeout(() => {
        throttleTimer = null;
        runPageTranslation();
      }, 150);
    });

    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    return () => {
      isCancelled = true;
      observer.disconnect();
      if (throttleTimer) clearTimeout(throttleTimer);
    };
  }, [lang, activeNav, selectedExpId, translationVersion]);

  const activeExperiment: ExperimentDef = EXPERIMENTS.find((e) => e.id === selectedExpId) || EXPERIMENTS[0];

const handleTrialAdded = async (trial: ObservationTrial) => {
  if (!authProfile?.id) return;

  trial.trialNumber = trials.length + 1;

  try {
    const updated = await OfflineDB.saveUserObservation(
      authProfile.id,
      selectedExpId,
      trial
    );

    setTrials(updated);
    StorageService.addXP(25, 'Recorded Quantitative Trial');
    setProfile(StorageService.getProfile());

    if (navigator.onLine) {
      void syncUserObservations(authProfile.id).catch((error) => {
        console.warn('Cloud sync pending:', error);
      });
    }
  } catch (error) {
    console.error('Failed to save observation:', error);
  }
};
 
 

const handleDeleteTrial = async (trialId: string) => {
  if (!authProfile?.id) return;

  try {
    const updated = await OfflineDB.deleteUserObservation(
      authProfile.id,
      selectedExpId,
      trialId
    );

    setTrials(updated);

    if (navigator.onLine) {
      void syncUserObservations(authProfile.id).catch((error) => {
        console.warn('Cloud deletion pending:', error);
      });
    }
  } catch (error) {
    console.error('Failed to delete observation:', error);
  }
};

const handleClearAll = async () => {
  try {
    await OfflineDB.clearObservations(selectedExpId);

    StorageService.clearObservations(selectedExpId);
    setTrials([]);
  } catch (error) {
    console.error('Failed to clear observations:', error);
  }const handleClearAll = async () => {
  if (!authProfile?.id) return;

  try {
    await OfflineDB.clearUserObservations(
      authProfile.id,
      selectedExpId
    );

    setTrials([]);

    if (navigator.onLine) {
      void syncUserObservations(authProfile.id).catch((error) => {
        console.warn('Cloud clear pending:', error);
      });
    }
  } catch (error) {
    console.error('Failed to clear observations:', error);
  }
};
};

  const handleLogout = async () => {
  try {
    await signOut();
    setAuthProfile(null);
    setActiveNav('experiments');
  } catch (error) {
    console.error('Logout failed:', error);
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
  

  if (authLoading) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950">
      <p className="text-slate-600 dark:text-slate-300">
        Loading PrayogShala...
      </p>
    </div>
  );
}



if (!authProfile) {
  return <AuthScreen onAuthenticated={() => undefined} />;
}
return (
    <div className="flex h-screen w-screen bg-slate-100 dark:bg-slate-950 text-slate-800 dark:text-slate-200 font-sans overflow-hidden">
      <div className="hidden md:flex shrink-0">
        <Sidebar
          lang={lang}
          activeNav={activeNav}
          onNavChange={setActiveNav}
          selectedExpId={selectedExpId}
          onSelectExperiment={setSelectedExpId}
          profile={profile}
        />
      </div>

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
              />
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="flex items-center">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden p-3 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1">
            
<div className="flex items-center gap-3">
  <div className="flex-1 min-w-0">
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

  <button
    onClick={handleLogout}
    className="mr-3 px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
  >
    Logout
 </button>
</div>
</div>
</div>

<main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {activeNav === 'experiments' && (
            <div className="space-y-6 max-w-7xl mx-auto">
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

          {activeNav === 'teacher' && (
            <div className="max-w-7xl mx-auto">
              <TeacherDashboard lang={lang} />
            </div>
          )}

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

          {activeNav === 'sync' && (
            <div className="max-w-7xl mx-auto">
                          <OfflineSyncPanel
                lang={lang}
                onSync={async () => {
                  if (!authProfile?.id) {
                    throw new Error('Please sign in to synchronize.');
                  }

                  const result = await syncUserObservations(authProfile.id);

                  const refreshedTrials = await OfflineDB.getUserObservations(
                    authProfile.id,
                    selectedExpId
                  );

                  setTrials(refreshedTrials);

                  return result;
                }}
                onDataRestored={async () => {
                  setProfile(StorageService.getProfile());

                  const restoredTrials = await OfflineDB.getObservations(
                    selectedExpId
                  );

                  setTrials(restoredTrials);
                }}
              />
                          </div>
          )}
        </main>
      </div>
    </div>
  );
}  