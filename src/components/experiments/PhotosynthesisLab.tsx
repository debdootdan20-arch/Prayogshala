import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Mic, PlusCircle, RotateCcw, ShieldAlert, Sparkles, Sun, Droplets, Thermometer, Timer, CheckCircle2, ChevronRight, ArrowRight, Lightbulb, BookOpen, FlaskConical, Play, Pause } from 'lucide-react';
import { ExperimentDef, LanguageCode, ObservationTrial } from '../../types';
import { getTranslation } from '../../services/translate';
import { SpeechService } from '../../services/speech';
import { getAudioGuide } from '../../data/audioGuides';
import { ExperimentTheoryView } from '../common/ExperimentTheoryView';
import { LiveStepNarrationCard } from '../common/LiveStepNarrationCard';
import confetti from 'canvas-confetti';

interface Props {
  experiment: ExperimentDef;
  lang: LanguageCode;
  onTrialAdded: (trial: ObservationTrial) => void;
}

export const PhotosynthesisLab: React.FC<Props> = ({ experiment, lang, onTrialAdded }) => {
  // Mode: 'theory' vs 'practical'
  const [activeSubTab, setActiveSubTab] = useState<'theory' | 'practical'>('theory');

  // Step-by-step workflow state (1 to 4)
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Plant & Bicarbonate Setup
  const [bicarbPercent, setBicarbPercent] = useState<number>(1.0); // 0.2% to 2.5% NaHCO3
  const [waterTempC, setWaterTempC] = useState<number>(22); // 10 to 45 °C

  // Step 2: Light Setup
  const [lampDistanceCm, setLampDistanceCm] = useState<number>(20); // 10 to 80 cm
  const [colorFilter, setColorFilter] = useState<'white' | 'red' | 'blue' | 'green'>('white');
  const [lampPowerOn, setLampPowerOn] = useState<boolean>(true);

  // Step 3: Stabilization
  const [isStabilizing, setIsStabilizing] = useState<boolean>(false);
  const [stabilizeSeconds, setStabilizeSeconds] = useState<number>(15);
  const [isStabilized, setIsStabilized] = useState<boolean>(true);

  // Step 4: 60-Second Timed Bubble Counting & Syringe Measurement
  const [isCollecting, setIsCollecting] = useState<boolean>(false);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(60);
  const [bubblesCounted, setBubblesCounted] = useState<number>(0);
  const [gasVolumeMm3, setGasVolumeMm3] = useState<number>(0);

  // Audio & Speech
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [notes, setNotes] = useState<string>('');
  const [voiceNote, setVoiceNote] = useState<string>('');

  // Animated Bubbles Physics State
  const [animatedBubbles, setAnimatedBubbles] = useState<{ id: number; y: number; x: number; size: number }[]>([]);
  const bubbleIntervalRef = useRef<any>(null);
  const timerIntervalRef = useRef<any>(null);

  const t = (key: string) => getTranslation(lang, key);
  const audioGuide = getAudioGuide('exp_photosynthesis', lang);

  // Photosynthetic Rate Model:
  // Light intensity I = (15 / distance)^1.8
  // Action Spectrum: White (1.0), Red (0.95), Blue (0.90), Green (0.16)
  // CO2 kinetics: [CO2] / (0.35 + [CO2])
  // Temp curve: Peak at ~28-32°C
  const calculateRate = (): number => {
    if (!lampPowerOn) return 1.0;

    const relativeLight = Math.min(1.25, Math.pow(15 / lampDistanceCm, 1.7));

    let waveMultiplier = 1.0;
    if (colorFilter === 'red') waveMultiplier = 0.95;
    else if (colorFilter === 'blue') waveMultiplier = 0.88;
    else if (colorFilter === 'green') waveMultiplier = 0.16;

    const co2Multiplier = bicarbPercent / (0.35 + bicarbPercent);

    let tempMultiplier = 1.0;
    if (waterTempC <= 30) {
      tempMultiplier = Math.max(0.1, (waterTempC - 5) / 25);
    } else if (waterTempC <= 36) {
      tempMultiplier = 1.0;
    } else {
      tempMultiplier = Math.max(0.05, 1.0 - (waterTempC - 36) * 0.15);
    }

    const rate = 50 * relativeLight * waveMultiplier * co2Multiplier * tempMultiplier;
    return Math.max(1, rate);
  };

  const currentRateBpm = calculateRate();
  const relativeIntensity = (1 / Math.pow(lampDistanceCm / 10, 2)).toFixed(3);

  // Dynamic bubble production loop
  useEffect(() => {
    if (currentRateBpm <= 0) {
      if (bubbleIntervalRef.current) clearInterval(bubbleIntervalRef.current);
      return;
    }

    const intervalMs = Math.max(100, (60 / currentRateBpm) * 1000);

    bubbleIntervalRef.current = setInterval(() => {
      const newId = Date.now() + Math.random();
      const randOffset = (Math.random() - 0.5) * 5;
      const size = 2.5 + Math.random() * 2;

      setAnimatedBubbles((prev) => [
        ...prev.slice(-24),
        { id: newId, y: 155, x: randOffset, size },
      ]);

      if (isCollecting) {
        setBubblesCounted((prev) => prev + 1);
        setGasVolumeMm3((prev) => parseFloat((prev + 0.65).toFixed(1)));
        SpeechService.playSound('bubble');
      }
    }, intervalMs);

    return () => {
      if (bubbleIntervalRef.current) clearInterval(bubbleIntervalRef.current);
    };
  }, [currentRateBpm, isCollecting]);

  // Bubble animation float tick
  useEffect(() => {
    const floatTimer = setInterval(() => {
      setAnimatedBubbles((prev) =>
        prev
          .map((b) => ({ ...b, y: b.y - 3.8, x: b.x + Math.sin(b.y / 7) * 0.4 }))
          .filter((b) => b.y > 22)
      );
    }, 40);
    return () => clearInterval(floatTimer);
  }, []);

  // 60-Second collection countdown timer
  useEffect(() => {
    if (!isCollecting) {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      return;
    }

    timerIntervalRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          setIsCollecting(false);
          SpeechService.playSound('success');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isCollecting]);

  // Stabilization countdown
  useEffect(() => {
    if (!isStabilizing) return;
    const timer = setInterval(() => {
      setStabilizeSeconds((s) => {
        if (s <= 1) {
          setIsStabilizing(false);
          setIsStabilized(true);
          SpeechService.playSound('beep');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isStabilizing]);

  // Multilingual Audio Guide
  const handleToggleAudioGuide = () => {
    if (isSpeaking) {
      SpeechService.stopSpeaking();
      setIsSpeaking(false);
    } else {
      setIsSpeaking(true);
      const stepNarration = audioGuide.steps[currentStep - 1]?.narration || audioGuide.overview;
      const script = `${audioGuide.overview} ${stepNarration} ${audioGuide.safetyTip}`;
      SpeechService.speak(script, lang, () => setIsSpeaking(false));
    }
  };

  // Voice dictation
  const handleToggleVoiceDictation = () => {
    if (isListening) {
      SpeechService.stopListening();
      setIsListening(false);
    } else {
      setIsListening(true);
      SpeechService.startListening(
        lang,
        (transcript) => setVoiceNote(transcript),
        (err) => {
          console.warn(err);
          setIsListening(false);
        },
        () => setIsListening(false)
      );
    }
  };

  const handleResetLab = () => {
    setIsCollecting(false);
    setSecondsRemaining(60);
    setBubblesCounted(0);
    setGasVolumeMm3(0);
    setLampDistanceCm(20);
    setColorFilter('white');
    setBicarbPercent(1.0);
    setCurrentStep(1);
    SpeechService.playSound('click');
  };

  const handleRecordTrial = () => {
    const calculatedRateBpm = isCollecting || secondsRemaining < 60 ? (bubblesCounted / ((60 - secondsRemaining) / 60 || 1)) : currentRateBpm;

    const trial: ObservationTrial = {
      id: 'photo_' + Date.now(),
      trialNumber: 0,
      timestamp: Date.now(),
      inputs: {
        lampDistanceCm: `${lampDistanceCm} cm`,
        lightFilter: colorFilter.toUpperCase(),
        bicarbonateConc: `${bicarbPercent.toFixed(1)}%`,
        waterTemperature: `${waterTempC}°C`,
      },
      measurements: {
        lightIntensityRel: parseFloat(relativeIntensity),
        bubblesCounted: bubblesCounted || Math.round(currentRateBpm),
        gasVolumeMm3: gasVolumeMm3 || parseFloat((currentRateBpm * 0.65).toFixed(1)),
        durationSeconds: 60 - secondsRemaining || 60,
      },
      uncertainties: {
        deltaDistance: 0.5,
        deltaBubbles: 2,
        deltaRateBpm: parseFloat((calculatedRateBpm * 0.05).toFixed(1)),
      },
      calculatedValues: {
        bubbleRatePerMin: parseFloat(calculatedRateBpm.toFixed(1)),
        oxygenEvolutionRateMm3Min: parseFloat((calculatedRateBpm * 0.65).toFixed(2)),
      },
      notes: notes || t('notes_placeholder_biology'),
      voiceNotes: voiceNote,
    };

    onTrialAdded(trial);
    SpeechService.playSound('success');
    confetti({ particleCount: 30, spread: 60, origin: { y: 0.8 } });
  };

  // Lamp beam opacity & color filter styling
  const getFilterColor = () => {
    if (colorFilter === 'red') return 'rgba(239, 68, 68, 0.45)';
    if (colorFilter === 'blue') return 'rgba(59, 130, 246, 0.45)';
    if (colorFilter === 'green') return 'rgba(34, 197, 94, 0.45)';
    return 'rgba(254, 240, 138, 0.5)';
  };

  const getFilterHex = () => {
    if (colorFilter === 'red') return '#ef4444';
    if (colorFilter === 'blue') return '#3b82f6';
    if (colorFilter === 'green') return '#22c55e';
    return '#fef08a';
  };

  return (
    <div className="space-y-4">
      {/* Top Banner with Inquiry Step, Audio Guide and Sub Tabs */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg border border-emerald-200 dark:border-emerald-800 shrink-0 shadow-inner">
            🌿
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded">
                Biology &bull; Plant Physiology & Energetics
              </span>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {t('exp_title_photosynthesis')}
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Photolysis &bull; Oxygen Evolution &bull; <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">6CO₂ + 6H₂O &rarr; C₆H₁₂O₆ + 6O₂</span>
            </p>
          </div>
        </div>

        {/* Audio, Safety and Sub Tabs */}
        <div className="flex items-center gap-2">
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setActiveSubTab('theory')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeSubTab === 'theory'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{t('tab_theory')}</span>
            </button>

            <button
              onClick={() => setActiveSubTab('practical')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeSubTab === 'practical'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>{t('tab_practical')}</span>
            </button>
          </div>

          <button
            onClick={handleToggleAudioGuide}
            className={`p-2 rounded-xl border transition ${
              isSpeaking
                ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm animate-pulse'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
            title={isSpeaking ? t('btn_stop_audio') : t('btn_listen_guide')}
          >
            {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
          </button>
        </div>
      </div>

      {/* RENDER THEORY */}
      {activeSubTab === 'theory' && (
        <ExperimentTheoryView
          experimentId="exp_photosynthesis"
          lang={lang}
          onStartPractical={() => {
            setActiveSubTab('practical');
            SpeechService.playSound('click');
          }}
        />
      )}

      {/* RENDER PRACTICAL */}
      {activeSubTab === 'practical' && (
        <div className="space-y-4">
          {/* STEP-WISE LIVE NARRATION TEXT APPEARANCE */}
          <LiveStepNarrationCard
            experimentId="exp_photosynthesis"
            stepNumber={currentStep}
            lang={lang}
            extraContextText={`Lamp: ${lampDistanceCm}cm • Filter: ${colorFilter.toUpperCase()} • Rate: ${currentRateBpm.toFixed(0)} bubbles/min`}
          />

          {/* Step Navigation Indicator */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-3 shadow-sm border border-slate-200 dark:border-slate-800">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
              {[
                { step: 1, title: '1. Plant & CO₂ Setup' },
                { step: 2, title: '2. Light & Filter Position' },
                { step: 3, title: '3. Temp Stabilization' },
                { step: 4, title: '4. 60s O₂ Bubble Assay' },
              ].map((s) => (
                <button
                  key={s.step}
                  onClick={() => setCurrentStep(s.step as any)}
                  className={`p-2.5 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                    currentStep === s.step
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 text-emerald-900 dark:text-emerald-200 font-bold'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <span className="truncate">{s.title}</span>
                  {currentStep > s.step && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* Main Visual Rig Simulation Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* LEFT 7 COLS: Highly Realistic Elodea Aquatic Micro-Environment Canvas */}
            <div className="lg:col-span-7 bg-slate-950 rounded-2xl p-4 sm:p-5 shadow-xl border border-slate-800 flex flex-col justify-between relative overflow-hidden min-h-[490px]">
              {/* Top metrics overlay */}
              <div className="flex items-center justify-between text-xs text-slate-300 z-10">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">Light Intensity (1/d²):</span>
                  <span className="font-mono font-bold text-amber-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    {relativeIntensity} rel
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-slate-400">Photosynthetic Rate:</span>
                  <span className="font-mono font-bold text-emerald-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    {currentRateBpm.toFixed(0)} bubbles/min
                  </span>
                </div>
              </div>

              {/* Realistic SVG Photosynthesis Micro-Lab Bench */}
              <div className="relative w-full h-[370px] my-2 flex items-center justify-center select-none">
                <svg viewBox="0 0 540 370" className="w-full h-full drop-shadow-2xl">
                  <defs>
                    {/* Light Beam Gradient */}
                    <linearGradient id="lampBeamGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                      <stop offset="0%" stopColor={getFilterHex()} stopOpacity="0.8" />
                      <stop offset="60%" stopColor={getFilterHex()} stopOpacity="0.35" />
                      <stop offset="100%" stopColor={getFilterHex()} stopOpacity="0.08" />
                    </linearGradient>

                    {/* Water Gradient */}
                    <linearGradient id="beakerWater" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#0284c7" stopOpacity="0.45" />
                    </linearGradient>

                    {/* Leaf Gradient */}
                    <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#4ade80" />
                      <stop offset="50%" stopColor="#22c55e" />
                      <stop offset="100%" stopColor="#15803d" />
                    </linearGradient>

                    {/* Glass Beaker Reflections */}
                    <linearGradient id="glassShine" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
                      <stop offset="25%" stopColor="#ffffff" stopOpacity="0.05" />
                      <stop offset="85%" stopColor="#ffffff" stopOpacity="0.08" />
                      <stop offset="100%" stopColor="#ffffff" stopOpacity="0.3" />
                    </linearGradient>

                    {/* Bulb Glow Filter */}
                    <filter id="bulbGlow" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur stdDeviation="6" result="blur" />
                      <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                  </defs>

                  {/* Bench / Table base with realistic wood/metal rim */}
                  <rect x="20" y="340" width="500" height="22" rx="4" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
                  <line x1="20" y1="344" x2="520" y2="344" stroke="#475569" strokeWidth="1" />

                  {/* Metric Optical Bench Rail */}
                  <rect x="40" y="326" width="460" height="14" rx="3" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
                  {/* Rail centimeter marks */}
                  {[...Array(10)].map((_, i) => (
                    <g key={i} transform={`translate(${55 + i * 42}, 326)`}>
                      <line x1="0" y1="0" x2="0" y2="7" stroke="#94a3b8" strokeWidth="1" />
                      <line x1="21" y1="0" x2="21" y2="4" stroke="#64748b" strokeWidth="0.8" />
                      <text x="0" y="12" fill="#94a3b8" fontSize="6.5" textAnchor="middle" fontFamily="monospace">{(i + 1) * 10}cm</text>
                    </g>
                  ))}

                  {/* ================= REALISTIC VOLUMETRIC LIGHT BEAM ================= */}
                  {lampPowerOn && (
                    <polygon
                      points={`${Math.max(30, 270 - lampDistanceCm * 3.0) + 40},150 330,60 330,290 ${Math.max(30, 270 - lampDistanceCm * 3.0) + 40},210`}
                      fill="url(#lampBeamGrad)"
                      className="transition-all duration-300 pointer-events-none"
                    />
                  )}

                  {/* ================= REALISTIC ADJUSTABLE OPTICAL ILLUMINATOR LAMP ================= */}
                  <g transform={`translate(${Math.max(30, 270 - lampDistanceCm * 3.0)}, 115)`} className="transition-all duration-300">
                    {/* Stand base slider on rail */}
                    <rect x="18" y="210" width="24" height="14" rx="2" fill="#334155" stroke="#64748b" strokeWidth="1" />
                    <circle cx="30" cy="217" r="3" fill="#94a3b8" />

                    {/* Lamp vertical chrome rod */}
                    <rect x="27" y="65" width="6" height="150" fill="#64748b" stroke="#475569" strokeWidth="0.5" />

                    {/* Arm bracket clamp */}
                    <rect x="22" y="65" width="16" height="12" rx="2" fill="#1e293b" stroke="#94a3b8" strokeWidth="1" />
                    <circle cx="30" cy="71" r="2.5" fill="#f8fafc" />

                    {/* Lamp Housing (Parabolic Brushed Aluminum Reflector) */}
                    <path
                      d="M 5 25 Q 25 15 45 40 L 45 100 Q 25 125 5 115 Z"
                      fill="#1e293b"
                      stroke="#94a3b8"
                      strokeWidth="2"
                    />
                    {/* Cooling slots on housing */}
                    <line x1="12" y1="45" x2="28" y2="45" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
                    <line x1="12" y1="58" x2="30" y2="58" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
                    <line x1="12" y1="71" x2="30" y2="71" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
                    <line x1="12" y1="84" x2="28" y2="84" stroke="#475569" strokeWidth="2" strokeLinecap="round" />

                    {/* Inner Reflector Dish Glow */}
                    <path
                      d="M 40 42 Q 28 70 40 98 Z"
                      fill={lampPowerOn ? getFilterHex() : '#334155'}
                      opacity={lampPowerOn ? '0.9' : '0.2'}
                    />

                    {/* Halogen / Tungsten Lamp Bulb */}
                    <circle
                      cx="36"
                      cy="70"
                      r="9"
                      fill={lampPowerOn ? '#fffbeb' : '#64748b'}
                      filter={lampPowerOn ? 'url(#bulbGlow)' : 'none'}
                    />
                    <circle cx="36" cy="70" r="5" fill={lampPowerOn ? '#fef08a' : '#475569'} />

                    {/* Optical Spectrum Filter Holder Slot */}
                    <rect
                      x="44"
                      y="32"
                      width="5"
                      height="76"
                      rx="1"
                      fill={colorFilter === 'red' ? '#ef4444' : colorFilter === 'blue' ? '#3b82f6' : colorFilter === 'green' ? '#22c55e' : '#f8fafc'}
                      stroke="#ffffff"
                      strokeWidth="0.8"
                    />

                    {/* Position Label Tag */}
                    <rect x="14" y="95" width="32" height="14" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" />
                    <text x="30" y="105" fill="#38bdf8" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                      {lampDistanceCm}cm
                    </text>
                  </g>

                  {/* ================= REACTION VESSEL (REALISTIC GLASS BEAKER WITH ELODEA) ================= */}
                  <g transform="translate(330, 60)">
                    {/* Glass Beaker Body */}
                    <rect
                      x="0"
                      y="30"
                      width="145"
                      height="240"
                      rx="10"
                      fill="url(#glassShine)"
                      stroke="#94a3b8"
                      strokeWidth="2"
                    />
                    {/* Beaker Spout Lip */}
                    <path d="M 0 32 Q -6 26 -2 22 L 8 30 Z" fill="#94a3b8" />

                    {/* Aqueous NaHCO3 Solution */}
                    <rect
                      x="4"
                      y="52"
                      width="137"
                      height="214"
                      rx="8"
                      fill="url(#beakerWater)"
                    />
                    {/* Liquid Meniscus Curve */}
                    <path
                      d="M 4 52 Q 72 57 141 52 Q 72 48 4 52 Z"
                      fill="#bae6fd"
                      opacity="0.8"
                    />

                    {/* Beaker Volumetric Markings (100ml to 500ml) */}
                    {[...Array(5)].map((_, i) => (
                      <g key={i} transform={`translate(132, ${220 - i * 36})`}>
                        <line x1="0" y1="0" x2="8" y2="0" stroke="#f1f5f9" strokeWidth="1.2" opacity="0.7" />
                        <text x="-3" y="2.5" fill="#e2e8f0" fontSize="6.5" textAnchor="end" fontFamily="monospace" opacity="0.8">
                          {(i + 1) * 100}ml
                        </text>
                      </g>
                    ))}

                    {/* Dissolved NaHCO3 Micro-bubbles in Water */}
                    {[
                      { cx: 20, cy: 120, r: 1 },
                      { cx: 35, cy: 210, r: 1.2 },
                      { cx: 110, cy: 180, r: 0.9 },
                      { cx: 125, cy: 90, r: 1.1 },
                    ].map((mb, i) => (
                      <circle key={i} cx={mb.cx} cy={mb.cy} r={mb.r} fill="#ffffff" opacity="0.6" />
                    ))}

                    {/* Inverted Glass Funnel over aquatic plant */}
                    <polygon
                      points="18,255 127,255 78,145 67,145"
                      fill="rgba(248, 250, 252, 0.18)"
                      stroke="#cbd5e1"
                      strokeWidth="1.6"
                    />
                    {/* Funnel narrow neck tube */}
                    <rect
                      x="68"
                      y="65"
                      width="9"
                      height="80"
                      fill="rgba(248, 250, 252, 0.22)"
                      stroke="#cbd5e1"
                      strokeWidth="1.6"
                    />

                    {/* ================= REALISTIC ELODEA AQUATIC PLANT SPRIG ================= */}
                    <g transform="translate(72, 255)">
                      {/* Main aquatic stalk with natural curve */}
                      <path
                        d="M 0,0 Q -10,-35 -3,-68 Q 6,-86 0,-98"
                        fill="none"
                        stroke="#15803d"
                        strokeWidth="3.8"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 0,0 Q -10,-35 -3,-68 Q 6,-86 0,-98"
                        fill="none"
                        stroke="#4ade80"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        opacity="0.8"
                      />

                      {/* Angled cut stem emitting site */}
                      <ellipse cx="0" cy="-98" rx="3" ry="1.8" fill="#86efac" stroke="#16a34a" strokeWidth="1" />

                      {/* Realistic Lanceolate Whorled Leaves with Veins */}
                      {[
                        { y: -15, side: -1, length: 22, angle: -25 },
                        { y: -15, side: 1, length: 22, angle: 25 },
                        { y: -30, side: -1, length: 26, angle: -40 },
                        { y: -30, side: 1, length: 25, angle: 38 },
                        { y: -45, side: -1, length: 28, angle: -32 },
                        { y: -45, side: 1, length: 27, angle: 35 },
                        { y: -60, side: -1, length: 24, angle: -48 },
                        { y: -60, side: 1, length: 24, angle: 45 },
                        { y: -75, side: -1, length: 20, angle: -30 },
                        { y: -75, side: 1, length: 19, angle: 32 },
                        { y: -88, side: -1, length: 15, angle: -20 },
                        { y: -88, side: 1, length: 15, angle: 20 },
                      ].map((leaf, idx) => (
                        <g key={idx}>
                          {/* Leaf blade */}
                          <path
                            d={`M 0,${leaf.y} Q ${leaf.side * (leaf.length * 0.6)},${leaf.y - 6} ${leaf.side * leaf.length},${leaf.y + 4} Q ${leaf.side * (leaf.length * 0.5)},${leaf.y + 8} 0,${leaf.y}`}
                            fill="url(#leafGrad)"
                            stroke="#166534"
                            strokeWidth="0.8"
                          />
                          {/* Leaf central midrib vein */}
                          <path
                            d={`M 0,${leaf.y} Q ${leaf.side * (leaf.length * 0.5)},${leaf.y - 2} ${leaf.side * (leaf.length * 0.9)},${leaf.y + 3}`}
                            fill="none"
                            stroke="#86efac"
                            strokeWidth="0.7"
                            opacity="0.9"
                          />
                        </g>
                      ))}
                    </g>

                    {/* ================= GRADUATED GAS COLLECTION TUBE ================= */}
                    <g transform="translate(62, 5)">
                      {/* Glass tube walls */}
                      <rect
                        x="0"
                        y="0"
                        width="21"
                        height="95"
                        rx="4"
                        fill="rgba(241, 245, 249, 0.28)"
                        stroke="#cbd5e1"
                        strokeWidth="1.8"
                      />
                      {/* Accumulated Oxygen Gas pocket at top */}
                      <rect
                        x="2"
                        y="2"
                        width="17"
                        height={Math.min(50, 10 + gasVolumeMm3 * 0.85)}
                        rx="3"
                        fill="#ffffff"
                        opacity="0.88"
                      />
                      {/* Gas Meniscus border */}
                      <line
                        x1="2"
                        y1={Math.min(50, 10 + gasVolumeMm3 * 0.85) + 2}
                        x2="19"
                        y2={Math.min(50, 10 + gasVolumeMm3 * 0.85) + 2}
                        stroke="#38bdf8"
                        strokeWidth="1.5"
                      />

                      {/* Measurement Calibration Marks on Tube (mm³) */}
                      {[...Array(7)].map((_, idx) => (
                        <g key={idx} transform={`translate(2, ${12 + idx * 11})`}>
                          <line x1="0" y1="0" x2="6" y2="0" stroke="#475569" strokeWidth="0.9" />
                          <line x1="0" y1="5.5" x2="3" y2="5.5" stroke="#94a3b8" strokeWidth="0.6" />
                          <text x="7" y="2.5" fill="#334155" fontSize="4.5" fontWeight="bold" fontFamily="monospace">
                            {idx * 10}
                          </text>
                        </g>
                      ))}
                    </g>

                    {/* ================= REALISTIC ASCENDING O₂ BUBBLE STREAM ================= */}
                    {animatedBubbles.map((bubble) => (
                      <g key={bubble.id} transform={`translate(${72 + bubble.x}, ${bubble.y})`}>
                        <circle
                          cx="0"
                          cy="0"
                          r={bubble.size}
                          fill="#ffffff"
                          opacity="0.92"
                          stroke="#38bdf8"
                          strokeWidth="0.7"
                        />
                        {/* Specular highlight shine on bubble */}
                        <circle
                          cx={-bubble.size * 0.3}
                          cy={-bubble.size * 0.3}
                          r={bubble.size * 0.35}
                          fill="#ffffff"
                        />
                      </g>
                    ))}

                    {/* Laboratory Precision Glass Thermometer */}
                    <g transform="translate(122, 38)">
                      <rect x="0" y="0" width="5" height="195" rx="2.5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" />
                      <rect x="1.5" y="90" width="2" height="100" fill="#ef4444" />
                      <circle cx="2.5" cy="190" r="4.5" fill="#ef4444" />
                      <text x="-2" y="20" fill="#ef4444" fontSize="7" fontWeight="bold" fontFamily="monospace">
                        {waterTempC}°C
                      </text>
                    </g>
                  </g>
                </svg>
              </div>

              {/* Bottom Quick Control Summary */}
              <div className="w-full flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                <button
                  onClick={handleResetLab}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold transition border border-slate-800 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('btn_reset')}</span>
                </button>

                <div className="flex items-center gap-3 font-mono text-xs">
                  <span className="text-amber-400 font-bold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800">
                    O₂ Gas: {gasVolumeMm3.toFixed(1)} mm³
                  </span>
                  <span className="text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                    Count: {bubblesCounted} bubbles
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT 5 COLS: Step-by-Step Practical Workbench Controls */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              {/* STEP 1: Plant & Bicarbonate Setup */}
              {currentStep === 1 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Droplets className="w-4 h-4 text-emerald-500" />
                    <span>Step 1: Aquatic Plant & CO₂ Medium</span>
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Set up submerged Elodea sprig under an inverted funnel. Dissolve Sodium Bicarbonate (NaHCO₃) to supply carbon dioxide for carbon fixation.
                  </p>

                  {/* Bicarbonate Slider */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      <span>{t('co2_concentration')}</span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{bicarbPercent.toFixed(1)}% NaHCO₃</span>
                    </div>
                    <input
                      type="range"
                      min="0.2"
                      max="2.5"
                      step="0.1"
                      value={bicarbPercent}
                      onChange={(e) => setBicarbPercent(parseFloat(e.target.value))}
                      className="w-full accent-emerald-500 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Water Temperature Slider */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      <span>{t('temperature')}</span>
                      <span className="font-mono text-rose-500 font-bold">{waterTempC}°C</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="45"
                      step="1"
                      value={waterTempC}
                      onChange={(e) => setWaterTempC(parseInt(e.target.value))}
                      className="w-full accent-rose-500 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                    />
                  </div>

                  <button
                    onClick={() => setCurrentStep(2)}
                    className="w-full mt-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
                  >
                    <span>Proceed to Step 2: Light Setup</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* STEP 2: Light Setup */}
              {currentStep === 2 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Sun className="w-4 h-4 text-amber-500" />
                    <span>Step 2: Optical Bench & Filter Selection</span>
                  </h3>

                  {/* Light Distance Slider */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      <span>{t('light_distance')}</span>
                      <span className="font-mono text-amber-500 font-bold">{lampDistanceCm} cm</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="80"
                      step="5"
                      value={lampDistanceCm}
                      onChange={(e) => setLampDistanceCm(parseInt(e.target.value))}
                      className="w-full accent-amber-500 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Color Filter Selector */}
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      {t('filter_color')}
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { id: 'white', label: 'White Light' },
                        { id: 'red', label: 'Red (680nm)' },
                        { id: 'blue', label: 'Blue (450nm)' },
                        { id: 'green', label: 'Green (530nm)' },
                      ].map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setColorFilter(f.id as any)}
                          className={`py-2 px-1.5 rounded-xl text-xs font-bold transition border cursor-pointer ${
                            colorFilter === f.id
                              ? 'bg-emerald-500/20 border-emerald-500 text-emerald-700 dark:text-emerald-300 shadow-sm'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => setCurrentStep(3)}
                    className="w-full mt-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
                  >
                    <span>Proceed to Step 3: Stabilization</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* STEP 3: Stabilization */}
              {currentStep === 3 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Timer className="w-4 h-4 text-blue-500" />
                    <span>Step 3: Thermal & Photosynthetic Equilibrium</span>
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Allow the aquatic plant 15 seconds to acclimatize to the newly adjusted light intensity and temperature before logging rate measurements.
                  </p>

                  <button
                    onClick={() => {
                      setIsStabilizing(true);
                      setStabilizeSeconds(15);
                      setIsStabilized(false);
                    }}
                    disabled={isStabilizing}
                    className="w-full py-3 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    <Timer className="w-4 h-4" />
                    <span>{isStabilizing ? `Stabilizing... (${stabilizeSeconds}s)` : 'Acclimatize Plant (15s)'}</span>
                  </button>

                  <button
                    onClick={() => setCurrentStep(4)}
                    className="w-full mt-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
                  >
                    <span>Proceed to Step 4: 60-Second Bubble Assay</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* STEP 4: Timed Bubble Counting & Syringe Measurement */}
              {currentStep === 4 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Timer className="w-4 h-4 text-emerald-500" />
                    <span>Step 4: 60-Second Timed Collection Assay</span>
                  </h3>

                  <div className="bg-slate-50 dark:bg-slate-800/80 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Timer Remaining</span>
                      <span className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">{secondsRemaining} s</span>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">O₂ Bubbles Counted</span>
                      <span className="text-2xl font-bold font-mono text-amber-500">{bubblesCounted}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (!isCollecting) {
                        setSecondsRemaining(60);
                        setBubblesCounted(0);
                        setGasVolumeMm3(0);
                        setIsCollecting(true);
                      } else {
                        setIsCollecting(false);
                      }
                    }}
                    className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-md ${
                      isCollecting
                        ? 'bg-rose-600 text-white hover:bg-rose-700'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700'
                    }`}
                  >
                    {isCollecting ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{isCollecting ? 'Pause 60s Assay' : 'Start 60s Timed Bubble Count'}</span>
                  </button>
                </div>
              )}

              {/* Student Observations & Notes Input */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Observation Notes & Voice
                  </span>
                  <button
                    onClick={handleToggleVoiceDictation}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      isListening
                        ? 'bg-rose-500 text-white border-rose-600 animate-pulse'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Mic className="w-3.5 h-3.5 text-rose-500" />
                    <span>{isListening ? 'Listening...' : t('btn_speak_note')}</span>
                  </button>
                </div>

                <input
                  type="text"
                  placeholder={t('notes_placeholder_biology')}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-emerald-500"
                />

                {voiceNote && (
                  <div className="text-[11px] text-emerald-600 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 p-2 rounded-lg border border-emerald-200 dark:border-emerald-900">
                    <strong>{t('voice_recording')}:</strong> {voiceNote}
                  </div>
                )}

                {/* Bottom Actions: Record Trial & Reset */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={handleResetLab}
                    className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition cursor-pointer"
                    title={t('btn_reset')}
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button
                    onClick={handleRecordTrial}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20 transition cursor-pointer active:scale-98"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>{t('btn_record_trial')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
