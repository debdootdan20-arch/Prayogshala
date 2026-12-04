import { LanguageCode, LanguageMeta } from '../types';

const API_URL = 'http://127.0.0.1:8000/translate';
const CACHE_KEY = 'prayogshala_indictrans2_cache_v2';

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'en', name: 'English', nativeName: 'English', script: 'Latin', flag: '🌐' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', script: 'Devanagari', flag: '🇮🇳' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', script: 'Bengali', flag: '🇮🇳' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', script: 'Devanagari', flag: '🚩' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', script: 'Tamil', flag: '🏛️' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', script: 'Telugu', flag: '🌾' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', script: 'Gujarati', flag: '🦁' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', script: 'Kannada', flag: '🌺' },
];

export const INDIC_LANG_MAP: Record<string, string> = {
  hi: 'hin_Deva',
  bn: 'ben_Beng',
  ta: 'tam_Taml',
  te: 'tel_Telu',
  mr: 'mar_Deva',
  gu: 'guj_Gujr',
  kn: 'kan_Knda',
  ml: 'mal_Mlym',
  pa: 'pan_Guru',
  ur: 'urd_Arab',
};

const EN_STRINGS: Record<string, string> = {
  appName: 'PrayogShala',
  tagline: 'Offline-First Virtual Science Laboratory',
  nav_experiments: 'Experiments',
  nav_notebook: 'Observation Notebook',
  nav_teacher: 'Teacher Dashboard',
  nav_challenges: 'Challenges & Badges',
  nav_sync: 'Sync & Backup',
  role_student: 'Student Mode',
  role_teacher: 'Teacher Mode',
  offline_status: 'Offline Ready',
  synced_status: 'Local Data Saved',
  switch_lang: 'Language',
  active_lab: 'Active Lab',
  toggle_theme: 'Toggle Theme',
  export_report: 'Export Report',

  exp_title_pendulum: 'Simple Pendulum: Measuring g',
  exp_desc_pendulum:
    "Investigate the relationship between pendulum length and oscillation period to determine Earth's acceleration due to gravity (g) with realistic reaction uncertainties.",
  exp_title_titration: 'Acid-Base Titration (HCl + NaOH)',
  exp_desc_titration:
    'Determine the exact concentration of an unknown hydrochloric acid solution using standardized sodium hydroxide and colorimetric indicators.',
  exp_title_photosynthesis: 'Photosynthesis Rate & Light Intensity',
  exp_desc_photosynthesis:
    'Measure oxygen bubble production in submerged aquatic plants (Elodea) across varying light intensities, spectrum wavelengths, and carbon dioxide levels.',
  exp_title_ohmslaw: "Ohm's Law & Resistance Verification",
  exp_desc_ohmslaw:
    'Analyze the linear current-voltage relationship (V = IR), evaluate voltmeter/ammeter internal resistance errors, and identify unknown resistor values.',

  tab_theory: 'Theory & Concepts',
  tab_practical: 'Practical Simulation',
  btn_start_practical: 'Start Interactive Practical Experiment',
  theory_aim: 'Experimental Aim & Objective',
  theory_principle: 'Governing Law & Scientific Principle',
  theory_formula: 'Mathematical Formula & Derivations',
  theory_variables: 'Experimental Variables & Controls',
  theory_apparatus: 'Apparatus Schematic & Setup',
  theory_precautions: 'Safety Precautions & Guidelines',
  theory_errors: 'Sources of Systematic & Random Errors',
  theory_procedure: 'Step-by-Step Practical Protocol',
  notes_placeholder_physics: 'Enter qualitative observations, circuit distribution notes, or experimental remarks...',
  notes_placeholder_ohmslaw: 'Record circuit observations (e.g., V-I linearity, temperature rise, needle drift)...',
  notes_placeholder_pendulum: 'Record swing notes (e.g., slight air drift, photogate alignment, angle stability)...',
  notes_placeholder_chemistry: 'Record titration notes (e.g., droplet size, transient pink persistence, meniscus alignment)...',
  notes_placeholder_biology:
    'Record photosynthesis notes (e.g., bubble stream continuity, syringe displacement, color filter effect)...',
  notes_circuit_distribution: 'Circuit active: Series current flowing through ammeter and resistor under test.',
  btn_start_experiment: 'Enter Laboratory',
  btn_record_trial: 'Record in Notebook',
  btn_reset: 'Reset Apparatus',
  btn_listen_guide: 'Listen Audio Guide',
  btn_stop_audio: 'Stop Audio',
  btn_speak_note: 'Voice Dictate Note',
  btn_export_pdf: 'Export PDF Report',
  btn_export_csv: 'Export CSV',
  safety_check_title: 'Laboratory Safety Check',
  safety_gear_required: 'Wear Required Safety Gear Before Starting:',
  safety_gear_goggles: 'Safety Goggles',
  safety_gear_gloves: 'Nitrile Gloves',
  safety_gear_coat: 'Lab Coat',
  safety_gear_fuse: 'Circuit Fuse & Switch Off',
  safety_pass: 'Safety Protocols Verified. You may begin the experiment.',
  safety_fail: 'Please put on all required safety gear first!',

  length: 'Pendulum Length (L)',
  bob_mass: 'Bob Mass',
  release_angle: 'Release Angle (θ)',
  damping: 'Air Resistance',
  planet: 'Environment Gravity',
  stopwatch: 'Stopwatch Timer',
  photogate: 'Laser Photogate Sensor',
  reaction_error_notice: 'Includes human reaction time variance (±0.15s)',
  timer_start: 'Start Stopwatch',
  timer_stop: 'Stop Stopwatch',
  timer_lap: 'Count 10 Oscillations',
  calc_period_t: 'Period (T) = Time / 10',
  calc_g: 'Calculated g = 4π²·L / T²',
  theoretical_g: 'Theoretical g = 9.81 m/s²',
  error_percent: 'Error %',

  burette_reading: 'Burette Reading (mL)',
  initial_reading: 'Initial Volume (V₁)',
  final_reading: 'Final Volume (V₂)',
  titre_volume: 'Titre Used (ΔV)',
  indicator: 'Chemical Indicator',
  phenolphthalein: 'Phenolphthalein (pH 8.2-10: Colorless -> Pink)',
  methyl_orange: 'Methyl Orange (pH 3.1-4.4: Red -> Yellow)',
  stopcock_control: 'Burette Stopcock Valve',
  valve_closed: 'Closed',
  valve_dropwise: 'Drop-by-Drop (Fine)',
  valve_stream: 'Fast Flow (Coarse)',
  swirl_flask: 'Swirl Conical Flask',
  ph_meter: 'Digital pH Electrode',
  concordant_alert: 'Concordant titres must be within 0.10 mL of each other.',
  endpoint_reached: 'Equivalence Endpoint Reached! Solution color changed.',
  acid_spill_warning: 'Caution: Acid splash hazard! Always swirl gently.',

  lamp_distance: 'Lamp Distance (cm)',
  light_intensity: 'Relative Light Intensity (1/d²)',
  color_filter: 'Wavelength Filter',
  bicarb_conc: 'Sodium Bicarbonate (CO₂ %)',
  co2_concentration: 'CO₂ Concentration',
  temperature: 'Temperature',
  water_temp: 'Water Bath Temperature (°C)',
  bubble_counter: 'Count Oxygen Bubbles',
  gas_syringe: 'Micro Gas Syringe (mm³ O₂)',
  trial_timer: '60s Collection Period',
  counting_uncertainty: 'Human visual bubble count may vary ±2 bubbles.',

  voltage_source: 'DC Voltage Supply (V)',
  rheostat_position: 'Rheostat Resistance (Ω)',
  voltmeter_reading: 'Voltmeter (V)',
  ammeter_reading: 'Ammeter (mA)',
  unknown_resistor: 'Unknown Resistor Mode',
  circuit_closed: 'Circuit Switched ON',
  circuit_open: 'Circuit Switched OFF',
  fuse_blown: 'OVERLOAD! Fuse blown due to excessive current. Reset circuit.',
  heating_effect: 'Joule heating active: Wire resistance slightly drifts at high I.',

  notebook_title: 'Laboratory Observation Notebook',
  trials_count_label: 'Trials Recorded',
  tab_observations: 'Observation Table',
  tab_graph: 'Dynamic Graph Analysis',
  tab_error_analysis: 'Error & Uncertainty Propagation',
  tab_report: 'Final Lab Report',
  col_trial: 'Trial #',
  col_date: 'Time',
  col_uncertainty: 'Uncertainty (±Δ)',
  mean_val: 'Mean Value (x̄)',
  std_dev: 'Standard Deviation (σ)',
  std_error: 'Standard Error (SE)',
  linear_fit: 'Linear Best-Fit Line (y = mx + c)',
  slope: 'Slope (m)',
  r_squared: 'Coefficient of Determination (R²)',
  student_notes: 'Experimental Observations & Qualitative Notes',
  voice_recording: 'Voice Note Dictated in Local Language',

  teacher_dash_title: 'Teacher Assessment & Class Analytics',
  class_progress: 'Classroom Completion Overview',
  students_submitted: 'Lab Submissions',
  avg_accuracy: 'Average Precision Rate',
  safety_compliance: 'Safety Protocol Compliance',
  create_assignment: 'Assign New Practical Lab',
  gradebook: 'Student Evaluation Gradebook',
  auto_report_summary: 'Generate Automated Class Analytics PDF/CSV',
  tolerance_band: 'Allowable Experimental Tolerance (±%)',

  offline_banner: '100% Offline-Enabled. No internet required for running experiments, recording data, or local backups.',
  export_backup: 'Export Class Backup (JSON)',
  import_backup: 'Import Offline Backup Package',
  storage_used: 'Local Storage Cache',
  clear_local: 'Reset Local Cache',

  section_inputs: 'Inputs',
  section_measurements: 'Measurements',
  section_uncertainty: 'Uncertainty',
  section_calculated_output: 'Calculated Output',
  section_observation_notes: 'Observation Notes & Circuit Data',
  section_actions: 'Actions',
  btn_play_audio: 'Play Audio',
  btn_delete_trial: 'Delete Trial',
  btn_clear_trials: 'Clear All Trials',
  label_x_axis: 'X-Axis',
  label_y_axis: 'Y-Axis',
  label_slope: 'Slope',
  label_error_propagation: 'Uncertainty & Error Propagation Model',
  label_experimental_constant: 'Experimental constant calculated from dataset',
  label_percentage_uncertainty: 'Percentage relative uncertainty',
  label_formal_report: 'Formal Practical Lab Report',
  label_student: 'Student',
  label_date: 'Date',
  label_aim_principle: 'Aim & Scientific Principle',
  label_student_conclusion: 'Student Conclusion & Analysis',
  btn_generate_pdf: 'Generate & Export Official PDF',
  Ready_to_Begin_Practical_Laboratory_Work: 'Ready to Begin Practical Laboratory Work?',
  Switch_to_the_interactive_simulation_workbench_to_calibrate_variables_and_log_data:
    'Switch to the interactive simulation workbench to calibrate variables and log data.',
};

// Strip hardcoded Hindi (/ वैज्ञानिक नियम:) and normalize whitespace before sending to IndicTrans2
export function cleanSourceText(text: string): string {
  return text
    .replace(/\s*\/\s*[\u0900-\u097F\s:]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function humanizeKey(key: string): string {
  if (/^[a-z0-9_]+$/.test(key)) {
    return key
      .replace(/_label$/, '')
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  }
  return key;
}

function loadCache(): Record<string, string> {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCache(cache: Record<string, string>) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}

const memoryCache: Record<string, string> = loadCache();
const pendingByLang = new Map<string, Set<string>>();
const inFlight = new Set<string>();
let flushTimer: ReturnType<typeof setTimeout> | null = null;

async function sendBatch(tgtLang: string, batch: string[]): Promise<void> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sentences: batch,
      tgt_lang: tgtLang,
    }),
  });

  if (!response.ok) {
    throw new Error(`IndicTrans2 HTTP ${response.status}`);
  }

  const data: { translations: string[] } = await response.json();
  batch.forEach((src, idx) => {
    if (data.translations[idx]) {
      memoryCache[`${tgtLang}::${src}`] = data.translations[idx];
    }
  });
  saveCache(memoryCache);
}

async function flushQueues() {
  flushTimer = null;
  let updated = false;

  for (const [tgtLang, set] of pendingByLang.entries()) {
    const items = Array.from(set);
    set.clear();
    if (items.length === 0) continue;

    for (let i = 0; i < items.length; i += 20) {
      const chunk = items.slice(i, i + 20);
      chunk.forEach((s) => inFlight.add(`${tgtLang}::${s}`));
      try {
        await sendBatch(tgtLang, chunk);
        updated = true;
      } catch (err) {
        console.error('[IndicTrans2] Server unreachable at http://127.0.0.1:8000/translate:', err);
      } finally {
        chunk.forEach((s) => inFlight.delete(`${tgtLang}::${s}`));
      }
    }
  }

  if (updated && typeof window !== 'undefined') {
    window.dispatchEvent(new Event('indic-translations-updated'));
  }
}

function queueForModel(text: string, tgtLang: string) {
  const cleaned = cleanSourceText(text);
  if (!cleaned) return;

  const cacheKey = `${tgtLang}::${cleaned}`;
  if (cacheKey in memoryCache || inFlight.has(cacheKey)) return;

  let set = pendingByLang.get(tgtLang);
  if (!set) {
    set = new Set<string>();
    pendingByLang.set(tgtLang, set);
  }
  set.add(cleaned);

  if (!flushTimer) {
    flushTimer = setTimeout(flushQueues, 50);
  }
}

export async function translateText(
  sentences: string | string[],
  tgtLang: string = 'ben_Beng'
): Promise<string[]> {
  const list = (Array.isArray(sentences) ? sentences : [sentences]).map(cleanSourceText);
  if (list.length === 0) return [];

  const uncached: string[] = [];
  for (const text of list) {
    if (!text) continue;
    const key = `${tgtLang}::${text}`;
    if (!(key in memoryCache) && !uncached.includes(text)) {
      uncached.push(text);
    }
  }

  if (uncached.length > 0) {
    for (let i = 0; i < uncached.length; i += 20) {
      await sendBatch(tgtLang, uncached.slice(i, i + 20));
    }
  }

  return list.map((text) => memoryCache[`${tgtLang}::${text}`] || text);
}

export function getTranslation(lang: LanguageCode, key: string): string {
  const rawEn = EN_STRINGS[key] || humanizeKey(key);
  const enText = cleanSourceText(rawEn);
  if (lang === 'en') return enText;

  const tgtLang = INDIC_LANG_MAP[lang];
  if (!tgtLang) return enText;

  const cached = memoryCache[`${tgtLang}::${enText}`];
  if (cached) return cached;

  queueForModel(enText, tgtLang);
  return enText;
}