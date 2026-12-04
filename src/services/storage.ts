import {
  ObservationTrial,
  StudentSubmission,
  TeacherAssignment,
  StudentProfile,
  Badge,
  LanguageCode
} from '../types';

const STORAGE_KEYS = {
  OBSERVATIONS: 'prayogshala_observations_v1',
  PROFILE: 'prayogshala_profile_v1',
  ASSIGNMENTS: 'prayogshala_assignments_v1',
  SUBMISSIONS: 'prayogshala_submissions_v1',
  OFFLINE_QUEUE: 'prayogshala_offline_queue_v1',
  LANG: 'prayogshala_lang_v1',
  THEME: 'prayogshala_theme_v1',
};

export const INITIAL_PROFILE: StudentProfile = {
  name: 'Ananya Sharma',
  role: 'student',
  grade: 'Class 10-A',
  school: 'Govt. Model High School',
  xp: 350,
  level: 3,
  streakDays: 4,
  lastActiveDate: new Date().toISOString().split('T')[0],
  badges: ['badge_first_trial', 'badge_safety_pro', 'badge_pendulum_master'],
  completedExperiments: ['exp_pendulum', 'exp_titration'],
};

export const INITIAL_BADGES: Badge[] = [
  {
    id: 'badge_first_trial',
    name: 'Lab Pioneer',
    description: 'Conducted your very first experimental trial in PrayogShala.',
    icon: '🧪',
    category: 'discovery',
    xpReward: 50,
    unlockedAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'badge_safety_pro',
    name: 'Safety Guardian',
    description: 'Equipped all PPE gear and passed safety checks with zero violations.',
    icon: '🥽',
    category: 'safety',
    xpReward: 100,
    unlockedAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'badge_pendulum_master',
    name: "Newton's Disciple",
    description: 'Measured g within 2% error using 5+ oscillation trials and period curve.',
    icon: '⏱️',
    category: 'precision',
    xpReward: 150,
    unlockedAt: Date.now() - 86400000,
  },
  {
    id: 'badge_titration_expert',
    name: 'Equivalence Alchemist',
    description: 'Achieved concordant titration titres within 0.05 mL margin.',
    icon: '⚗️',
    category: 'precision',
    xpReward: 150,
  },
  {
    id: 'badge_error_buster',
    name: 'Error Buster',
    description: 'Calculated standard error propagation across 10 observations.',
    icon: '📊',
    category: 'precision',
    xpReward: 200,
  },
  {
    id: 'badge_voice_scholar',
    name: 'Multilingual Scholar',
    description: 'Recorded 3+ oral observation notes in your regional mother tongue.',
    icon: '🎙️',
    category: 'discovery',
    xpReward: 100,
  },
  {
    id: 'badge_circuit_guru',
    name: 'Ohmic Master',
    description: 'Determined an unknown resistor with an R² linear fit > 0.99.',
    icon: '⚡',
    category: 'discovery',
    xpReward: 150,
  },
  {
    id: 'badge_streak_7',
    name: '7-Day Science Streak',
    description: 'Logged laboratory experiments for 7 consecutive days.',
    icon: '🔥',
    category: 'streak',
    xpReward: 300,
  },
];

export const INITIAL_ASSIGNMENTS: TeacherAssignment[] = [
  {
    id: 'asg_1',
    experimentId: 'exp_pendulum',
    title: 'Practical 1: Acceleration due to Gravity Determination',
    dueDate: '2026-08-30',
    minTrialsRequired: 5,
    targetTolerancePercent: 4.0,
    instructions: 'Record at least 5 different string lengths (0.3m to 1.0m). Plot T² vs L and determine experimental g from the gradient.',
    assignedClasses: ['Class 10-A', 'Class 10-B'],
    rubric: {
      precisionWeight: 40,
      safetyWeight: 20,
      analysisWeight: 40,
    },
  },
  {
    id: 'asg_2',
    experimentId: 'exp_titration',
    title: 'Practical 2: Standard Acid-Base Neutralisation & Titre Concordance',
    dueDate: '2026-09-05',
    minTrialsRequired: 3,
    targetTolerancePercent: 3.0,
    instructions: 'Perform rough titration followed by two concordant trials (within 0.1 mL). Calculate molarity of the sample HCl.',
    assignedClasses: ['Class 10-A'],
    rubric: {
      precisionWeight: 50,
      safetyWeight: 25,
      analysisWeight: 25,
    },
  },
];

export const INITIAL_SUBMISSIONS: StudentSubmission[] = [
  {
    id: 'sub_1',
    studentName: 'Aarav Patel',
    studentId: 'STU-1021',
    gradeClass: 'Class 10-A',
    experimentId: 'exp_pendulum',
    submittedAt: Date.now() - 86400000 * 2,
    trials: [
      { id: 't1', trialNumber: 1, timestamp: Date.now() - 170000000, inputs: { length: 0.4 }, measurements: { time10: 12.72, period: 1.272 }, uncertainties: { timeUncertainty: 0.15 }, calculatedValues: { g: 9.76 } },
      { id: 't2', trialNumber: 2, timestamp: Date.now() - 160000000, inputs: { length: 0.6 }, measurements: { time10: 15.54, period: 1.554 }, uncertainties: { timeUncertainty: 0.15 }, calculatedValues: { g: 9.81 } },
      { id: 't3', trialNumber: 3, timestamp: Date.now() - 150000000, inputs: { length: 0.8 }, measurements: { time10: 17.96, period: 1.796 }, uncertainties: { timeUncertainty: 0.15 }, calculatedValues: { g: 9.79 } },
      { id: 't4', trialNumber: 4, timestamp: Date.now() - 140000000, inputs: { length: 1.0 }, measurements: { time10: 20.08, period: 2.008 }, uncertainties: { timeUncertainty: 0.15 }, calculatedValues: { g: 9.79 } },
    ],
    hypothesis: 'The square of period T² increases proportionally with pendulum length L.',
    analysisAnswer: 'Gradient of T² vs L yielded 4.02 s²/m, resulting in g = 9.80 m/s² with 0.1% error.',
    calculatedConstant: 9.80,
    theoreticalConstant: 9.81,
    percentageError: 0.10,
    safetyScore: 100,
    precisionScore: 98,
    totalScore: 98,
    teacherFeedback: 'Outstanding precision and thorough uncertainty analysis.',
    graded: true,
  },
  {
    id: 'sub_2',
    studentName: 'Pooja Iyer',
    studentId: 'STU-1028',
    gradeClass: 'Class 10-A',
    experimentId: 'exp_titration',
    submittedAt: Date.now() - 86400000,
    trials: [
      { id: 't1', trialNumber: 1, timestamp: Date.now() - 80000000, inputs: { flaskVol: 25 }, measurements: { v1: 0.0, v2: 24.8, titre: 24.8 }, uncertainties: { buretteError: 0.05 }, calculatedValues: { molarity: 0.0992 } },
      { id: 't2', trialNumber: 2, timestamp: Date.now() - 70000000, inputs: { flaskVol: 25 }, measurements: { v1: 24.8, v2: 49.7, titre: 24.9 }, uncertainties: { buretteError: 0.05 }, calculatedValues: { molarity: 0.0996 } },
    ],
    hypothesis: 'Equivalence point will occur near pH 7 with sharp pink color change.',
    analysisAnswer: 'Average titre = 24.85 mL. Acid concentration calculated to be 0.0994 M.',
    calculatedConstant: 0.0994,
    theoreticalConstant: 0.1000,
    percentageError: 0.60,
    safetyScore: 95,
    precisionScore: 94,
    totalScore: 94,
    teacherFeedback: 'Great meniscus reading and color judgment.',
    graded: true,
  },
  {
    id: 'sub_3',
    studentName: 'Rohan Deshmukh',
    studentId: 'STU-1044',
    gradeClass: 'Class 10-A',
    experimentId: 'exp_pendulum',
    submittedAt: Date.now() - 40000000,
    trials: [
      { id: 't1', trialNumber: 1, timestamp: Date.now() - 35000000, inputs: { length: 0.5 }, measurements: { time10: 14.1, period: 1.41 }, uncertainties: { timeUncertainty: 0.2 }, calculatedValues: { g: 9.92 } },
      { id: 't2', trialNumber: 2, timestamp: Date.now() - 30000000, inputs: { length: 0.7 }, measurements: { time10: 16.6, period: 1.66 }, uncertainties: { timeUncertainty: 0.2 }, calculatedValues: { g: 10.02 } },
    ],
    hypothesis: 'Mass of bob does not affect period of pendulum.',
    analysisAnswer: 'Observed slight reaction time delay during stopwatch release.',
    calculatedConstant: 9.97,
    theoreticalConstant: 9.81,
    percentageError: 1.63,
    safetyScore: 90,
    precisionScore: 88,
    totalScore: 89,
    teacherFeedback: 'Good effort. Try recording 5 trials for improved regression fit.',
    graded: true,
  }
];

export class StorageService {
  static getObservations(experimentId: string): ObservationTrial[] {
    try {
      const data = localStorage.getItem(`${STORAGE_KEYS.OBSERVATIONS}_${experimentId}`);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  static saveObservation(experimentId: string, trial: ObservationTrial): ObservationTrial[] {
    const current = this.getObservations(experimentId);
    const updated = [...current, trial];
    try {
      localStorage.setItem(`${STORAGE_KEYS.OBSERVATIONS}_${experimentId}`, JSON.stringify(updated));
    } catch (e) {
      console.warn('Storage quota exceeded or disabled', e);
    }
    return updated;
  }

  static deleteObservation(experimentId: string, trialId: string): ObservationTrial[] {
    const current = this.getObservations(experimentId);
    const updated = current.filter(t => t.id !== trialId);
    try {
      localStorage.setItem(`${STORAGE_KEYS.OBSERVATIONS}_${experimentId}`, JSON.stringify(updated));
    } catch (e) {
      console.warn('Storage error', e);
    }
    return updated;
  }

  static clearObservations(experimentId: string): void {
    localStorage.removeItem(`${STORAGE_KEYS.OBSERVATIONS}_${experimentId}`);
  }

  static getProfile(): StudentProfile {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
      return data ? JSON.parse(data) : INITIAL_PROFILE;
    } catch {
      return INITIAL_PROFILE;
    }
  }

  static saveProfile(profile: StudentProfile): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    } catch (e) {
      console.warn('Storage error', e);
    }
  }

  static addXP(amount: number, reason?: string): { newXP: number; newLevel: number; leveledUp: boolean } {
    const profile = this.getProfile();
    const oldLevel = profile.level;
    const newXP = profile.xp + amount;
    const newLevel = Math.floor(newXP / 200) + 1;
    profile.xp = newXP;
    profile.level = newLevel;
    this.saveProfile(profile);
    return { newXP, newLevel, leveledUp: newLevel > oldLevel };
  }

  static unlockBadge(badgeId: string): boolean {
    const profile = this.getProfile();
    if (!profile.badges.includes(badgeId)) {
      profile.badges.push(badgeId);
      this.saveProfile(profile);
      return true;
    }
    return false;
  }

  static getSubmissions(): StudentSubmission[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SUBMISSIONS);
      return data ? JSON.parse(data) : INITIAL_SUBMISSIONS;
    } catch {
      return INITIAL_SUBMISSIONS;
    }
  }

  static saveSubmission(sub: StudentSubmission): void {
    const current = this.getSubmissions();
    const index = current.findIndex(s => s.id === sub.id);
    let updated;
    if (index >= 0) {
      updated = [...current];
      updated[index] = sub;
    } else {
      updated = [sub, ...current];
    }
    try {
      localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(updated));
    } catch (e) {
      console.warn(e);
    }
  }

  static getAssignments(): TeacherAssignment[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ASSIGNMENTS);
      return data ? JSON.parse(data) : INITIAL_ASSIGNMENTS;
    } catch {
      return INITIAL_ASSIGNMENTS;
    }
  }

  static saveAssignment(asg: TeacherAssignment): void {
    const current = this.getAssignments();
    const updated = [asg, ...current.filter(a => a.id !== asg.id)];
    localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(updated));
  }

  // Export full JSON Backup package for USB pen drive exchange in rural schools
  static generateOfflineBackup(): string {
    const backup = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      profile: this.getProfile(),
      submissions: this.getSubmissions(),
      assignments: this.getAssignments(),
      experimentsData: {
        exp_pendulum: this.getObservations('exp_pendulum'),
        exp_titration: this.getObservations('exp_titration'),
        exp_photosynthesis: this.getObservations('exp_photosynthesis'),
        exp_ohmslaw: this.getObservations('exp_ohmslaw'),
      }
    };
    return JSON.stringify(backup, null, 2);
  }

  static restoreOfflineBackup(jsonStr: string): boolean {
    try {
      const parsed = JSON.parse(jsonStr);
      if (parsed.profile) this.saveProfile(parsed.profile);
      if (parsed.submissions) localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(parsed.submissions));
      if (parsed.assignments) localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(parsed.assignments));
      if (parsed.experimentsData) {
        Object.entries(parsed.experimentsData).forEach(([expId, data]) => {
          localStorage.setItem(`${STORAGE_KEYS.OBSERVATIONS}_${expId}`, JSON.stringify(data));
        });
      }
      return true;
    } catch (err) {
      console.error('Failed to parse backup', err);
      return false;
    }
  }

  
static getLanguage(): LanguageCode {
    const supportedLanguages: LanguageCode[] = ['en', 'hi', 'bn'];

    try {
      if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
        return 'en';
      }

      const savedLanguage = window.localStorage.getItem(STORAGE_KEYS.LANG);

      if (
        savedLanguage === 'en' ||
        savedLanguage === 'hi' ||
        savedLanguage === 'bn'
      ) {
        return savedLanguage;
      }

      // Clear unsupported values so they cannot cause inconsistent
      // language selection on later visits.
      if (savedLanguage !== null) {
        window.localStorage.removeItem(STORAGE_KEYS.LANG);
      }

      return 'en';
    } catch (error) {
      console.warn('Unable to read language preference', error);
      return 'en';
    }
  }

  static setLanguage(lang: LanguageCode): void {
    const supportedLanguage: LanguageCode =
      lang === 'hi' || lang === 'bn' || lang === 'en' ? lang : 'en';

    try {
      if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
        console.warn('Language preference cannot be saved outside the browser');
        return;
      }

      window.localStorage.setItem(STORAGE_KEYS.LANG, supportedLanguage);

    } catch (error) {
      console.warn('Unable to save language preference', error);
    }
     } catch (e: unknown) {
    console.warn('Unable to save language preference', e);
  }

  static getTheme(): 'dark' | 'light' {
    try {
      return (localStorage.getItem(STORAGE_KEYS.THEME) as 'dark' | 'light') || 'light';
    } catch {
      return 'light';
    }
  }

  static setTheme(theme: 'dark' | 'light'): void {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
     } catch (e: unknown) {
      console.warn(e);
    }
  }

  static exportObservationsCSV(experimentId: string): string {
    const trials = this.getObservations(experimentId);
    if (trials.length === 0) return 'No trials recorded yet.';

    const first = trials[0];
    const inputKeys = Object.keys(first.inputs || {});
    const measureKeys = Object.keys(first.measurements || {});
    const calcKeys = Object.keys(first.calculatedValues || {});

    const headers = ['Trial #', 'Timestamp', ...inputKeys, ...measureKeys, ...calcKeys, 'Notes', 'Voice Note'];
    const rows = trials.map(t => [
      t.trialNumber,
      new Date(t.timestamp).toLocaleTimeString(),
      ...inputKeys.map(k => t.inputs[k] ?? ''),
      ...measureKeys.map(k => t.measurements[k] ?? ''),
      ...calcKeys.map(k => t.calculatedValues[k] ?? ''),
      `"${(t.notes || '').replace(/"/g, '""')}"`,
      `"${(t.voiceNotes || '').replace(/"/g, '""')}"`
    ]);

    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  }

  static exportClassReportCSV(): string {
    const subs = this.getSubmissions();
    const headers = ['Student Name', 'Student ID', 'Class', 'Experiment', 'Trials Count', 'Error %', 'Safety Score', 'Precision Score', 'Total Grade', 'Submission Date', 'Graded Status'];
    const rows = subs.map(s => [
      `"${s.studentName}"`,
      s.studentId,
      `"${s.gradeClass}"`,
      s.experimentId,
      s.trials.length,
      `${s.percentageError.toFixed(2)}%`,
      `${s.safetyScore}%`,
      `${s.precisionScore}%`,
      `${s.totalScore}%`,
      new Date(s.submittedAt).toLocaleDateString(),
      s.graded ? 'Graded' : 'Pending'
    ]);
    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  }
}
