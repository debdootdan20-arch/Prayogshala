export type LanguageCode = 'en' | 'hi' | 'bn' | 'mr' | 'ta' | 'te' | 'gu' | 'kn';

export interface LanguageMeta {
  code: LanguageCode;
  name: string;
  nativeName: string;
  script: string;
  flag: string;
}

export type ExperimentCategory = 'physics' | 'chemistry' | 'biology';

export interface UncertaintyParam {
  name: string;
  symbol: string;
  unit: string;
  instrumentalError: number;
  humanErrorRange: number;
  description: string;
}

export interface ExperimentSafetyGear {
  id: string;
  name: string;
  required: boolean;
  hazardPrevented: string;
}

export interface ExperimentDef {
  id: string;
  category: ExperimentCategory;
  titleKey: string;
  defaultTitle: string;
  gradeLevel: string;
  curriculumTopic: string;
  descriptionKey: string;
  defaultDescription: string;
  durationMinutes: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  safetyGear: ExperimentSafetyGear[];
  hazards: string[];
  formula: {
    latex: string;
    description: string;
  };
  variables: {
    independent: string;
    dependent: string;
    controlled: string[];
  };
  uncertainties: UncertaintyParam[];
}

export interface ObservationTrial {
  id: string;
  trialNumber: number;
  timestamp: number;
  inputs: Record<string, number | string>;
  measurements: Record<string, number>;
  uncertainties: Record<string, number>;
  calculatedValues: Record<string, number>;
  notes?: string;
  voiceNotes?: string;
  isOutlier?: boolean;
}

export interface StudentSubmission {
  id: string;
  studentName: string;
  studentId: string;
  gradeClass: string;
  experimentId: string;
  submittedAt: number;
  trials: ObservationTrial[];
  hypothesis: string;
  analysisAnswer: string;
  calculatedConstant: number;
  theoreticalConstant: number;
  percentageError: number;
  safetyScore: number;
  precisionScore: number;
  totalScore: number;
  teacherFeedback?: string;
  graded: boolean;
}

export interface TeacherAssignment {
  id: string;
  experimentId: string;
  title: string;
  dueDate: string;
  minTrialsRequired: number;
  targetTolerancePercent: number;
  instructions: string;
  assignedClasses: string[];
  rubric: {
    precisionWeight: number;
    safetyWeight: number;
    analysisWeight: number;
  };
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: number;
  category: 'precision' | 'safety' | 'discovery' | 'streak';
  xpReward: number;
}

export interface StudentProfile {
  name: string;
  role: 'student' | 'teacher';
  grade: string;
  school: string;
  xp: number;
  level: number;
  streakDays: number;
  lastActiveDate: string;
  badges: string[];
  completedExperiments: string[];
}
export interface AuthProfile {
  id: string;
  full_name: string | null;
  role: 'student' | 'teacher';
  created_at: string;
  institution: string | null;
  subjects: string | null;
  qualification: string | null;
}
