import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Mic, PlusCircle, CheckCircle2, ShieldAlert, Info, Sparkles, BookOpen, Activity } from 'lucide-react';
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

export const PendulumLab: React.FC<Props> = ({ experiment, lang, onTrialAdded }) => {
  // Mode: 'theory' vs 'practical'
  const [activeSubTab, setActiveSubTab] = useState<'theory' | 'practical'>('theory');

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Physical parameters
  const [lengthM, setLengthM] = useState<number>(0.60); // 0.2m to 1.5m
  const [bobMassG, setBobMassG] = useState<number>(100); // 50g to 250g
  const [initialAngleDeg, setInitialAngleDeg] = useState<number>(10); // 2 to 20 deg
  const [gravity, setGravity] = useState<number>(9.81); // Earth
  const [planetName, setPlanetName] = useState<string>('Earth');
  const [damping, setDamping] = useState<number>(0.005); // Air resistance
  const [humanReactionErrorEnabled, setHumanReactionErrorEnabled] = useState<boolean>(true);

  // Simulation State
  const [isSwinging, setIsSwinging] = useState<boolean>(false);
  const [angle, setAngle] = useState<number>(10 * (Math.PI / 180));
  const [angularVelocity, setAngularVelocity] = useState<number>(0);
  const [oscillationsCount, setOscillationsCount] = useState<number>(0);
  const [oscillationHistory, setOscillationHistory] = useState<{ t: number; theta: number }[]>([]);

  // Stopwatch state
  const [stopwatchRunning, setStopwatchRunning] = useState<boolean>(false);
  const [stopwatchTime, setStopwatchTime] = useState<number>(0);
  const [lastRecorded10T, setLastRecorded10T] = useState<number | null>(null);

  // Audio Guide & Voice Notes
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [voiceNote, setVoiceNote] = useState<string>('');
  const [studentNote, setStudentNote] = useState<string>('');

  // Safety checks
  const [safetyWorn, setSafetyWorn] = useState<{ [id: string]: boolean }>({
    clear_bench: true,
  });
  const [showSafetyModal, setShowSafetyModal] = useState<boolean>(false);

  // Refs for animation loop
  const animRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const simAngleRef = useRef<number>(10 * (Math.PI / 180));
  const simVelRef = useRef<number>(0);
  const prevAngleSignRef = useRef<number>(1);
  const zeroCrossingsRef = useRef<number>(0);

  const t = (key: string) => getTranslation(lang, key);
  const audioGuide = getAudioGuide('exp_pendulum', lang);

  // Spoken narrative in local language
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

  const handleToggleVoiceDictation = () => {
    if (isListening) {
      SpeechService.stopListening();
      setIsListening(false);
    } else {
      setIsListening(true);
      SpeechService.startListening(
        lang,
        (transcript) => {
          setVoiceNote(transcript);
        },
        (err) => {
          console.warn(err);
          setIsListening(false);
        },
        () => setIsListening(false)
      );
    }
  };

  // Reset physics
  const resetSimulation = () => {
    setIsSwinging(false);
    const rad = initialAngleDeg * (Math.PI / 180);
    simAngleRef.current = rad;
    simVelRef.current = 0;
    setAngle(rad);
    setAngularVelocity(0);
    setOscillationsCount(0);
    setOscillationHistory([]);
    setStopwatchRunning(false);
    setStopwatchTime(0);
    zeroCrossingsRef.current = 0;
    SpeechService.playSound('click');
  };

  // Start/pause swing
  const toggleSwing = () => {
    if (!isSwinging) {
      setIsSwinging(true);
      lastTimeRef.current = performance.now();
      SpeechService.playSound('click');
    } else {
      setIsSwinging(false);
    }
  };

  // Runge-Kutta / Euler-Cromer physics integration loop
  useEffect(() => {
    if (!isSwinging) {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      return;
    }

    const updatePhysics = (timeNow: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timeNow;
      const dt = Math.min(0.04, (timeNow - lastTimeRef.current) / 1000);
      lastTimeRef.current = timeNow;

      // Equation of Motion: d²θ/dt² = - (g / L) * sin(θ) - (damping * dθ/dt)
      const angularAcceleration = -(gravity / lengthM) * Math.sin(simAngleRef.current) - damping * simVelRef.current;
      simVelRef.current += angularAcceleration * dt;
      simAngleRef.current += simVelRef.current * dt;

      setAngle(simAngleRef.current);
      setAngularVelocity(simVelRef.current);

      // Detect zero crossings for oscillation count
      const currentSign = Math.sign(simAngleRef.current);
      if (currentSign !== prevAngleSignRef.current && currentSign !== 0) {
        zeroCrossingsRef.current += 1;
        if (zeroCrossingsRef.current % 2 === 0) {
          setOscillationsCount((prev) => prev + 1);
          SpeechService.playSound('beep');
        }
        prevAngleSignRef.current = currentSign;
      }

      animRef.current = requestAnimationFrame(updatePhysics);
    };

    animRef.current = requestAnimationFrame(updatePhysics);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isSwinging, lengthM, gravity, damping]);

  // Stopwatch timer ticker
  useEffect(() => {
    let interval: any = null;
    if (stopwatchRunning) {
      interval = setInterval(() => {
        setStopwatchTime((prev) => parseFloat((prev + 0.05).toFixed(2)));
      }, 50);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [stopwatchRunning]);

  // Theoretical period: T = 2π * sqrt(L / g) * [ 1 + (1/16)*θ₀² ]
  const thetaRad = initialAngleDeg * (Math.PI / 180);
  const theoreticalPeriod = 2 * Math.PI * Math.sqrt(lengthM / gravity) * (1 + (1 / 16) * Math.pow(thetaRad, 2));

  // Determine measured experimental period from stopwatch or physics
  const simulatedMeasurement = theoreticalPeriod * (1 + (humanReactionErrorEnabled ? (Math.random() - 0.5) * 0.02 : 0));
  const currentPeriodMeasured = lastRecorded10T ? lastRecorded10T / 10 : simulatedMeasurement;
  const currentExpG = (4 * Math.pow(Math.PI, 2) * lengthM) / Math.pow(currentPeriodMeasured, 2);
  const errorPct = Math.abs((currentExpG - gravity) / gravity) * 100;

  // Add observation record
  const handleRecordTrial = () => {
    const period = currentPeriodMeasured;
    const periodSq = Math.pow(period, 2);
    const calculatedG = (4 * Math.pow(Math.PI, 2) * lengthM) / periodSq;
    const deltaL = 0.001; // 1mm vernier uncertainty
    const deltaT = humanReactionErrorEnabled ? 0.02 : 0.005;
    const deltaG = calculatedG * Math.sqrt(Math.pow(deltaL / lengthM, 2) + Math.pow((2 * deltaT) / period, 2));

    const trial: ObservationTrial = {
      id: 'trial_' + Date.now(),
      trialNumber: 0,
      timestamp: Date.now(),
      inputs: {
        length: lengthM,
        mass: bobMassG,
        angle: initialAngleDeg,
        environment: planetName,
      },
      measurements: {
        time10Oscillations: parseFloat((period * 10).toFixed(2)),
        periodT: parseFloat(period.toFixed(3)),
        periodSquared: parseFloat(periodSq.toFixed(4)),
      },
      uncertainties: {
        deltaL,
        deltaT,
        deltaG: parseFloat(deltaG.toFixed(3)),
      },
      calculatedValues: {
        experimentalG: parseFloat(calculatedG.toFixed(2)),
        errorPercent: parseFloat((Math.abs((calculatedG - gravity) / gravity) * 100).toFixed(2)),
      },
      notes: studentNote || t('notes_placeholder_pendulum'),
      voiceNotes: voiceNote,
    };

    onTrialAdded(trial);
    SpeechService.playSound('success');
    confetti({ particleCount: 30, spread: 60, origin: { y: 0.85 } });
  };

  // SVG Coordinates for pendulum swing
  const originX = 180;
  const originY = 40;
  const visualLengthPx = 70 + lengthM * 130;
  const bobX = originX + visualLengthPx * Math.sin(angle);
  const bobY = originY + visualLengthPx * Math.cos(angle);
  const bobRadiusPx = 10 + (bobMassG / 250) * 10;

  return (
    <div className="space-y-4">
      {/* Top Banner with Navigation & Audio */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-lg border border-blue-200 dark:border-blue-800 shadow-inner">
            ⏳
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded">
                Physics &bull; Mechanics & Harmonic Motion
              </span>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {t('exp_title_pendulum')}
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Determination of g &bull; <span className="font-mono text-blue-600 dark:text-blue-400 font-semibold">T = 2π &radic;(L / g)</span>
            </p>
          </div>
        </div>

        {/* Sub-Tabs & Actions */}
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
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>{t('tab_practical')}</span>
            </button>
          </div>

          <button
            onClick={handleToggleAudioGuide}
            className={`p-2 rounded-xl border transition ${
              isSpeaking
                ? 'bg-blue-600 text-white border-blue-700 shadow-sm animate-pulse'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
            title={isSpeaking ? t('btn_stop_audio') : t('btn_listen_guide')}
          >
            {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
          </button>
        </div>
      </div>

      {/* RENDER THEORY TAB */}
      {activeSubTab === 'theory' && (
        <ExperimentTheoryView
          experimentId="exp_pendulum"
          lang={lang}
          onStartPractical={() => {
            setActiveSubTab('practical');
            SpeechService.playSound('click');
          }}
        />
      )}

      {/* RENDER PRACTICAL SIMULATION */}
      {activeSubTab === 'practical' && (
        <div className="space-y-4">
          {/* STEP-WISE LIVE NARRATION TEXT APPEARANCE */}
          <LiveStepNarrationCard
            experimentId="exp_pendulum"
            stepNumber={currentStep}
            lang={lang}
            extraContextText={`L = ${lengthM.toFixed(2)}m • T = ${(2 * Math.PI * Math.sqrt(lengthM / gravity)).toFixed(3)}s • Planet = ${planetName}`}
          />

          {/* Step Workflow Quick Bar */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-3 shadow-sm border border-slate-200 dark:border-slate-800">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
              {[
                { step: 1, title: `1. ${t('pendulum_step_1')}` },
                { step: 2, title: `2. ${t('pendulum_step_2')}` },
                { step: 3, title: `3. ${t('pendulum_step_3')}` },
                { step: 4, title: `4. ${t('pendulum_step_4')}` },
              ].map((s) => (
                <button
                  key={s.step}
                  onClick={() => setCurrentStep(s.step as any)}
                  className={`p-2.5 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                    currentStep === s.step
                      ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-400 text-blue-900 dark:text-blue-200 font-bold'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <span className="truncate">{s.title}</span>
                  {currentStep > s.step && <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left 7 Columns: Pendulum Rig Simulation Canvas */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col justify-between relative overflow-hidden min-h-[460px]">
              {/* Header metrics inside canvas */}
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 z-10">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Environment:</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-bold border border-slate-200 dark:border-slate-700">
                    {planetName} (g = {gravity} m/s²)
                  </span>
                </div>
                <div className="flex items-center gap-2 font-mono">
                  <span>Oscillations:</span>
                  <span className="font-bold text-base text-slate-800 dark:text-white bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                    {oscillationsCount}
                  </span>
                </div>
              </div>

              {/* Realistic SVG Pendulum Apparatus Rig */}
              <div className="relative w-full h-[320px] my-2 flex items-center justify-center select-none">
                <svg viewBox="0 0 360 320" className="w-full h-full drop-shadow-md">
                  {/* Heavy Lab Stand & Clamp Base */}
                  <rect x="50" y="295" width="260" height="15" rx="3" fill="#334155" stroke="#1e293b" strokeWidth="1" />
                  <rect x="75" y="20" width="10" height="280" fill="#64748b" stroke="#475569" strokeWidth="1" />
                  <rect x="80" y="35" width="105" height="10" rx="2" fill="#475569" />

                  {/* Suspension Clamp Cork Jaw (Split Cork) */}
                  <rect x="172" y="32" width="16" height="16" rx="2" fill="#d97706" stroke="#92400e" strokeWidth="1" />
                  <circle cx={originX} cy={originY} r="3" fill="#1e293b" />

                  {/* Protractor Angle Arc in Background */}
                  <path d="M 120,40 A 60 60 0 0 0 240,40" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2 2" opacity="0.6" />
                  <line x1={originX} y1={originY} x2={originX} y2={originY + 120} stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 4" opacity="0.4" />

                  {/* High tensile inextensible pendulum thread */}
                  <line
                    x1={originX}
                    y1={originY}
                    x2={bobX}
                    y2={bobY}
                    stroke="#0284c7"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />

                  {/* Spherical Metallic Bob with Specular Reflection */}
                  <circle
                    cx={bobX}
                    cy={bobY}
                    r={bobRadiusPx}
                    fill="url(#bobGrad)"
                    stroke="#1e293b"
                    strokeWidth="1.5"
                  />

                  {/* Gradient for metallic bob shine */}
                  <defs>
                    <radialGradient id="bobGrad" cx="35%" cy="35%" r="65%">
                      <stop offset="0%" stopColor="#f8fafc" />
                      <stop offset="40%" stopColor="#94a3b8" />
                      <stop offset="100%" stopColor="#334155" />
                    </radialGradient>
                  </defs>
                </svg>
              </div>

              {/* Bottom Live Controls Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 z-10">
                <div className="flex items-center gap-2">
                  <button
                    onClick={toggleSwing}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold text-xs shadow-sm transition cursor-pointer ${
                      isSwinging
                        ? 'bg-amber-500 hover:bg-amber-600 text-white'
                        : 'bg-blue-600 hover:bg-blue-500 text-white'
                    }`}
                  >
                    {isSwinging ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isSwinging ? 'Pause Swing' : 'Release & Swing'}</span>
                  </button>

                  <button
                    onClick={resetSimulation}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t('btn_reset')}</span>
                  </button>
                </div>

                {/* Digital Stopwatch Integration */}
                <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 bg-white dark:bg-slate-900 rounded-lg text-blue-600 dark:text-blue-400 border border-slate-200 dark:border-slate-800">
                    ⏱️ {stopwatchTime.toFixed(2)}s
                  </span>
                  <button
                    onClick={() => setStopwatchRunning(!stopwatchRunning)}
                    className="px-2 py-1 rounded-lg bg-blue-600 text-white text-[10px] font-bold hover:bg-blue-500 transition cursor-pointer"
                  >
                    {stopwatchRunning ? 'Stop' : 'Start'}
                  </button>
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Variable Adjustments & Live Calculation */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              {/* Parameters Slider Box */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                  <span>Physical Variables</span>
                </h3>

                {/* Length Slider */}
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    <span>{t('length')}</span>
                    <span className="font-mono text-blue-600 dark:text-blue-400 font-bold">{lengthM.toFixed(2)} m</span>
                  </div>
                  <input
                    type="range"
                    min="0.20"
                    max="1.20"
                    step="0.05"
                    value={lengthM}
                    onChange={(e) => {
                      setLengthM(parseFloat(e.target.value));
                      resetSimulation();
                    }}
                    className="w-full accent-blue-600 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Bob Mass Slider */}
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    <span>{t('bob_mass')}</span>
                    <span className="font-mono text-amber-500 font-bold">{bobMassG} g</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="250"
                    step="10"
                    value={bobMassG}
                    onChange={(e) => setBobMassG(parseInt(e.target.value))}
                    className="w-full accent-amber-500 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Release Angle Slider */}
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    <span>{t('release_angle')}</span>
                    <span className="font-mono text-emerald-500 font-bold">{initialAngleDeg}°</span>
                  </div>
                  <input
                    type="range"
                    min="4"
                    max="20"
                    step="1"
                    value={initialAngleDeg}
                    onChange={(e) => {
                      setInitialAngleDeg(parseInt(e.target.value));
                      resetSimulation();
                    }}
                    className="w-full accent-emerald-500 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* Live Calculated Physics Results Card */}
              <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-sm border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Calculated Constant</span>
                  <span className="text-[10px] bg-blue-950 text-blue-300 px-2 py-0.5 rounded-full border border-blue-800 font-mono">
                    g = 4π²L / T²
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-slate-800/80 rounded-xl p-3 border border-slate-700">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Measured Period (T)</span>
                    <span className="text-lg font-bold font-mono text-amber-300">
                      {currentPeriodMeasured.toFixed(3)}s
                    </span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      Theo: {theoreticalPeriod.toFixed(3)}s
                    </span>
                  </div>

                  <div className="bg-slate-800/80 rounded-xl p-3 border border-slate-700">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Calculated g</span>
                    <span className="text-lg font-bold font-mono text-emerald-300">
                      {currentExpG.toFixed(2)} m/s²
                    </span>
                    <span className="text-[10px] text-emerald-400/80 block mt-0.5">
                      Error: {errorPct.toFixed(2)}%
                    </span>
                  </div>
                </div>

                {/* Note & Voice Note dictation input */}
                <div className="pt-1 space-y-2">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      placeholder={t('notes_placeholder_pendulum')}
                      value={studentNote}
                      onChange={(e) => setStudentNote(e.target.value)}
                      className="flex-1 bg-slate-800 text-white placeholder-slate-500 text-xs px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-blue-400 transition"
                    />
                    <button
                      onClick={handleToggleVoiceDictation}
                      className={`p-2 rounded-xl text-xs transition cursor-pointer ${
                        isListening ? 'bg-rose-500 text-white animate-pulse' : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                      }`}
                      title={t('btn_speak_note')}
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  </div>

                  {voiceNote && (
                    <div className="text-[11px] bg-slate-800 p-2 rounded-lg border border-slate-700 text-blue-300">
                      🎙️ {voiceNote}
                    </div>
                  )}

                  {/* Record Trial Button */}
                  <button
                    onClick={handleRecordTrial}
                    className="w-full flex items-center justify-center gap-1.5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition cursor-pointer active:scale-98"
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
