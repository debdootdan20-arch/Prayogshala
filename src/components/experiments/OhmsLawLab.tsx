import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Mic, PlusCircle, RotateCcw, ShieldAlert, Sparkles, Zap, AlertTriangle, BookOpen, FlaskConical, HelpCircle } from 'lucide-react';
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

export const OhmsLawLab: React.FC<Props> = ({ experiment, lang, onTrialAdded }) => {
  // Mode: 'theory' vs 'practical'
  const [activeSubTab, setActiveSubTab] = useState<'theory' | 'practical'>('theory');

  // Step-by-step guidance inside practical
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Circuit components state
  const [powerVoltage, setPowerVoltage] = useState<number>(6.0); // 0 to 12 V
  const [rheostatResistance, setRheostatResistance] = useState<number>(20.0); // 0 to 100 ohms
  const [isSwitchClosed, setIsSwitchClosed] = useState<boolean>(false);
  const [selectedResistorMode, setSelectedResistorMode] = useState<'10' | '22' | '47' | 'unknown'>('22');
  const [unknownTrueR] = useState<number>(33.0); // True hidden value 33 ohms

  // Meter zero-error and internal resistance
  const [ammeterZeroError, setAmmeterZeroError] = useState<number>(0.0);
  const [fuseBlown, setFuseBlown] = useState<boolean>(false);

  // Audio and notes
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [notes, setNotes] = useState<string>('');
  const [voiceNote, setVoiceNote] = useState<string>('');
  const [showSafetyModal, setShowSafetyModal] = useState<boolean>(false);

  const t = (key: string) => getTranslation(lang, key);
  const audioGuide = getAudioGuide('exp_ohmslaw', lang);

  // Determine active resistance
  const getNominalResistance = (): number => {
    if (selectedResistorMode === '10') return 10.0;
    if (selectedResistorMode === '22') return 22.0;
    if (selectedResistorMode === '47') return 47.0;
    return unknownTrueR;
  };

  const activeR = getNominalResistance();

  // Circuit Physics Calculation:
  // Total series resistance R_tot = R_resistor + R_rheostat + R_ammeter (0.6 ohm)
  // Current I = V_supply / R_tot
  // Voltage across resistor V_R = I * R_resistor
  const ammeterInternalR = 0.6;
  const totalResistance = activeR + rheostatResistance + ammeterInternalR;
  
  let currentAmps = 0;
  let voltageVolts = 0;

  if (isSwitchClosed && !fuseBlown && powerVoltage > 0) {
    currentAmps = powerVoltage / totalResistance;
    voltageVolts = currentAmps * activeR;
  }

  // Trigger overload if current is dangerously high (> 0.85 A)
  useEffect(() => {
    if (isSwitchClosed && currentAmps > 0.85) {
      setFuseBlown(true);
      SpeechService.playSound('alert');
    }
  }, [isSwitchClosed, currentAmps]);

  const currentMilliAmps = currentAmps * 1000 + (isSwitchClosed ? ammeterZeroError : 0);
  const powerWatts = voltageVolts * currentAmps;

  // Audio Guide & Speech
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
        (transcript) => setVoiceNote(transcript),
        (err) => {
          console.warn(err);
          setIsListening(false);
        },
        () => setIsListening(false)
      );
    }
  };

  const resetCircuit = () => {
    setFuseBlown(false);
    setPowerVoltage(6.0);
    setRheostatResistance(20.0);
    setIsSwitchClosed(false);
    SpeechService.playSound('click');
  };

  const handleRecordTrial = () => {
    if (!isSwitchClosed || fuseBlown) return;

    const experimentalR = currentMilliAmps > 0 ? (voltageVolts / (currentMilliAmps / 1000)) : 0;
    const errorPct = Math.abs((experimentalR - activeR) / activeR) * 100;

    const defaultNotesText = t('notes_circuit_distribution') + ` (V = ${voltageVolts.toFixed(2)}V, I = ${currentMilliAmps.toFixed(1)}mA)`;

    const trial: ObservationTrial = {
      id: 'ohm_' + Date.now(),
      trialNumber: 0,
      timestamp: Date.now(),
      inputs: {
        supplyVoltage: `${powerVoltage.toFixed(1)} V`,
        rheostatSetting: `${rheostatResistance.toFixed(1)} Ω`,
        resistorType: selectedResistorMode === 'unknown' ? 'Unknown Resistor X' : `${selectedResistorMode} Ω`,
      },
      measurements: {
        potentialDifferenceV: parseFloat(voltageVolts.toFixed(3)),
        currentMilliAmps: parseFloat(currentMilliAmps.toFixed(1)),
        currentAmperes: parseFloat((currentMilliAmps / 1000).toFixed(4)),
      },
      uncertainties: {
        deltaV: 0.02,
        deltaI: 1.0, // 1 mA
        deltaR: parseFloat((experimentalR * Math.sqrt(Math.pow(0.02 / (voltageVolts || 0.1), 2) + Math.pow(1.0 / (currentMilliAmps || 1), 2))).toFixed(2)),
      },
      calculatedValues: {
        experimentalResistance: parseFloat(experimentalR.toFixed(2)),
        errorPercent: parseFloat(errorPct.toFixed(2)),
      },
      notes: notes || defaultNotesText,
      voiceNotes: voiceNote,
    };

    onTrialAdded(trial);
    SpeechService.playSound('success');
    confetti({ particleCount: 30, spread: 60, origin: { y: 0.85 } });
  };

  // Needle angles for meters (-45 deg to +45 deg)
  const ammeterAngle = Math.min(45, -45 + (currentMilliAmps / 500) * 90);
  const voltmeterAngle = Math.min(45, -45 + (voltageVolts / 15) * 90);

  return (
    <div className="space-y-4">
      {/* Top Header & Sub-Tab Navigation */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-lg border border-amber-200 dark:border-amber-800 shadow-inner">
            ⚡
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded">
                Physics &bull; Current Electricity
              </span>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {t('exp_title_ohmslaw')}
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Ohmic Conductor &bull; V = I &times; R &bull; Potential Difference vs Current Linear Characteristics
            </p>
          </div>
        </div>

        {/* Tab switchers: Theory vs Practical */}
        <div className="flex items-center gap-2">
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setActiveSubTab('theory')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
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
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeSubTab === 'practical'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{t('tab_practical')}</span>
            </button>
          </div>

          <button
            onClick={handleToggleAudioGuide}
            className={`p-2 rounded-xl border transition ${
              isSpeaking
                ? 'bg-amber-500 text-white border-amber-600 animate-pulse'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
            }`}
            title={isSpeaking ? t('btn_stop_audio') : t('btn_listen_guide')}
          >
            {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* RENDER THEORY TAB */}
      {activeSubTab === 'theory' && (
        <ExperimentTheoryView
          experimentId="exp_ohmslaw"
          lang={lang}
          onStartPractical={() => {
            setActiveSubTab('practical');
            SpeechService.playSound('click');
          }}
        />
      )}

      {/* RENDER PRACTICAL SIMULATION TAB */}
      {activeSubTab === 'practical' && (
        <div className="space-y-4">
          {/* STEP-WISE LIVE NARRATION TEXT APPEARANCE */}
          <LiveStepNarrationCard
            experimentId="exp_ohmslaw"
            stepNumber={currentStep}
            lang={lang}
            extraContextText={`V = ${voltageVolts.toFixed(2)}V • I = ${(currentAmps * 1000).toFixed(1)}mA • R = ${activeR.toFixed(1)}Ω`}
          />

          {/* Step Indicator Bar */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-3 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              {[
                { step: 1, title: 'Select Resistor & Power' },
                { step: 2, title: 'Adjust Rheostat' },
                { step: 3, title: 'Close Circuit Key' },
                { step: 4, title: 'Record V-I Data' },
              ].map((s) => (
                <button
                  key={s.step}
                  onClick={() => setCurrentStep(s.step as any)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium transition ${
                    currentStep === s.step
                      ? 'bg-amber-500 text-white font-bold shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-black/20 flex items-center justify-center text-[10px]">
                    {s.step}
                  </span>
                  <span className="hidden sm:inline">{s.title}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                isSwitchClosed && !fuseBlown
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
              }`}>
                <span className={`w-2 h-2 rounded-full ${isSwitchClosed && !fuseBlown ? 'bg-emerald-400 animate-ping' : 'bg-rose-400'}`} />
                {isSwitchClosed && !fuseBlown ? t('circuit_closed') : t('circuit_open')}
              </span>
            </div>
          </div>

          {/* Main Apparatus Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left: Realistic Physical Circuit Board Simulation */}
            <div className="lg:col-span-7 bg-slate-950 rounded-2xl p-4 sm:p-5 shadow-xl border border-slate-800 flex flex-col items-center justify-between min-h-[510px] relative overflow-hidden">
              {/* Circuit Header info bar */}
              <div className="w-full flex items-center justify-between text-xs text-slate-300 z-10">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setIsSwitchClosed(!isSwitchClosed);
                      SpeechService.playSound('click');
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition text-xs shadow-md cursor-pointer ${
                      isSwitchClosed && !fuseBlown
                        ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                        : 'bg-rose-600 text-white hover:bg-rose-500'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>{isSwitchClosed && !fuseBlown ? t('circuit_closed') : t('circuit_open')} (Click Key)</span>
                  </button>

                  {fuseBlown && (
                    <div className="flex items-center gap-1 text-rose-400 font-bold bg-rose-950 px-2.5 py-1 rounded-lg border border-rose-800 text-xs animate-bounce">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{t('fuse_blown')}</span>
                    </div>
                  )}
                </div>

                <div className="bg-slate-900/90 backdrop-blur-md px-3 py-1 rounded-xl border border-slate-800 text-slate-300 font-mono text-xs shadow-inner">
                  Resistor: <span className="text-amber-400 font-bold">{selectedResistorMode === 'unknown' ? 'Unknown Rx' : `${selectedResistorMode} Ω`}</span>
                </div>
              </div>

              {/* Realistic SVG Lab Bench Apparatus */}
              <div className="relative w-full flex-1 flex items-center justify-center my-3">
                <svg viewBox="0 0 540 400" className="w-full max-h-[380px] drop-shadow-2xl select-none">
                  {/* Definitions for Gradients, Shadows, Filters */}
                  <defs>
                    {/* Metallic Chassis Gradient */}
                    <linearGradient id="chassisGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#334155" />
                      <stop offset="50%" stopColor="#1e293b" />
                      <stop offset="100%" stopColor="#0f172a" />
                    </linearGradient>

                    {/* Copper Wire Gradient */}
                    <linearGradient id="copperWire" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#f59e0b" />
                      <stop offset="50%" stopColor="#d97706" />
                      <stop offset="100%" stopColor="#b45309" />
                    </linearGradient>

                    {/* Meter Bezel Gradient */}
                    <radialGradient id="meterBezel" cx="50%" cy="50%" r="50%">
                      <stop offset="70%" stopColor="#f8fafc" />
                      <stop offset="90%" stopColor="#e2e8f0" />
                      <stop offset="100%" stopColor="#94a3b8" />
                    </radialGradient>

                    {/* Glowing Wire Filter */}
                    <filter id="glowEffect" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="3" result="blur" />
                      <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>

                    {/* Animated current dash pattern */}
                    <pattern id="currentDots" width="20" height="20" patternUnits="userSpaceOnUse">
                      <circle cx="10" cy="10" r="2" fill="#38bdf8" />
                    </pattern>
                  </defs>

                  {/* Physics Lab Bench Wooden Board Base */}
                  <rect x="10" y="10" width="520" height="380" rx="16" fill="#181e29" stroke="#334155" strokeWidth="2.5" />
                  {/* Subtle bench grid lines */}
                  <line x1="20" y1="200" x2="520" y2="200" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />
                  <line x1="270" y1="20" x2="270" y2="380" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />

                  {/* ================= JUMPER WIRES (REALISTIC CURVES) ================= */}
                  {/* Wire 1: Power Supply (+) [105, 105] to Rheostat Left [80, 275] */}
                  <path
                    d="M 105,105 C 105,170 80,200 80,275"
                    fill="none"
                    stroke={isSwitchClosed && !fuseBlown ? '#ef4444' : '#7f1d1d'}
                    strokeWidth="5"
                    strokeLinecap="round"
                    filter={isSwitchClosed && !fuseBlown ? 'url(#glowEffect)' : undefined}
                  />

                  {/* Wire 2: Rheostat Slider [150, 285] to Resistor Left [220, 285] */}
                  <path
                    d="M 150,285 C 175,285 195,285 220,285"
                    fill="none"
                    stroke={isSwitchClosed && !fuseBlown ? '#ef4444' : '#7f1d1d'}
                    strokeWidth="5"
                    strokeLinecap="round"
                  />

                  {/* Wire 3: Resistor Right [300, 285] to Ammeter (+) [370, 285] */}
                  <path
                    d="M 300,285 C 325,285 345,285 370,285"
                    fill="none"
                    stroke={isSwitchClosed && !fuseBlown ? '#ef4444' : '#7f1d1d'}
                    strokeWidth="5"
                    strokeLinecap="round"
                  />

                  {/* Wire 4: Ammeter (-) [430, 285] to Key Switch [465, 275] */}
                  <path
                    d="M 430,285 C 445,285 455,275 465,275"
                    fill="none"
                    stroke={isSwitchClosed && !fuseBlown ? '#0284c7' : '#1e293b'}
                    strokeWidth="5"
                    strokeLinecap="round"
                  />

                  {/* Wire 5: Key Switch [465, 240] back to Power Supply (-) [65, 105] */}
                  <path
                    d="M 465,240 C 465,90 250,55 65,105"
                    fill="none"
                    stroke={isSwitchClosed && !fuseBlown ? '#0284c7' : '#1e293b'}
                    strokeWidth="5"
                    strokeLinecap="round"
                  />

                  {/* Parallel Voltmeter Wires */}
                  {/* Lead 1: Resistor Left [220, 285] to Voltmeter (+) [235, 150] */}
                  <path
                    d="M 220,285 C 210,210 235,180 235,150"
                    fill="none"
                    stroke={isSwitchClosed && !fuseBlown ? '#38bdf8' : '#334155'}
                    strokeWidth="3.5"
                    strokeDasharray="4 2"
                    strokeLinecap="round"
                  />

                  {/* Lead 2: Resistor Right [300, 285] to Voltmeter (-) [285, 150] */}
                  <path
                    d="M 300,285 C 310,210 285,180 285,150"
                    fill="none"
                    stroke={isSwitchClosed && !fuseBlown ? '#38bdf8' : '#334155'}
                    strokeWidth="3.5"
                    strokeDasharray="4 2"
                    strokeLinecap="round"
                  />

                  {/* ================= 1. REGULATED DC POWER SUPPLY ================= */}
                  <g transform="translate(35, 50)">
                    {/* Metal Enclosure */}
                    <rect x="0" y="0" width="105" height="85" rx="8" fill="url(#chassisGrad)" stroke="#475569" strokeWidth="2" />
                    {/* Air vents */}
                    <line x1="12" y1="12" x2="45" y2="12" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
                    <line x1="12" y1="18" x2="45" y2="18" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
                    {/* LED Display Screen */}
                    <rect x="52" y="10" width="45" height="22" rx="3" fill="#000000" stroke="#334155" strokeWidth="1" />
                    <text x="74" y="25" fill={isSwitchClosed && !fuseBlown ? '#38bdf8' : '#64748b'} fontSize="10" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
                      {powerVoltage.toFixed(1)} V
                    </text>
                    {/* Branding label */}
                    <text x="28" y="32" fill="#94a3b8" fontSize="7" fontWeight="bold" fontFamily="sans-serif">DC POWER</text>
                    {/* Power ON Switch toggle */}
                    <circle cx="25" cy="48" r="6" fill={isSwitchClosed && !fuseBlown ? '#22c55e' : '#ef4444'} stroke="#cbd5e1" strokeWidth="1.5" />
                    {/* Voltage knob */}
                    <circle cx="75" cy="48" r="10" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
                    <line x1="75" y1="48" x2="82" y2="43" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
                    {/* Output Binding Posts: Red (+), Black (-) */}
                    <circle cx="30" cy="70" r="6" fill="#0f172a" stroke="#0284c7" strokeWidth="2" />
                    <circle cx="30" cy="70" r="3" fill="#38bdf8" />
                    <text x="30" y="82" fill="#38bdf8" fontSize="8" fontWeight="bold" textAnchor="middle">-</text>

                    <circle cx="70" cy="70" r="6" fill="#0f172a" stroke="#ef4444" strokeWidth="2" />
                    <circle cx="70" cy="70" r="3" fill="#f87171" />
                    <text x="70" y="82" fill="#f87171" fontSize="8" fontWeight="bold" textAnchor="middle">+</text>
                  </g>

                  {/* ================= 2. LABORATORY RHEOSTAT ================= */}
                  <g transform="translate(45, 260)">
                    {/* Rheostat base stand */}
                    <rect x="0" y="20" width="130" height="24" rx="4" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
                    {/* Ceramic Tube with wound coils */}
                    <rect x="15" y="6" width="100" height="20" rx="3" fill="#78350f" stroke="#92400e" strokeWidth="1" />
                    {/* Coils texture */}
                    {[...Array(18)].map((_, i) => (
                      <line key={i} x1={18 + i * 5.2} y1="6" x2={18 + i * 5.2} y2="26" stroke="#d97706" strokeWidth="1.5" />
                    ))}
                    {/* Brass top guide rod */}
                    <rect x="10" y="0" width="110" height="4" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" rx="1" />
                    {/* Sliding Contact Handle */}
                    <g transform={`translate(${15 + (rheostatResistance / 100) * 85}, -6)`}>
                      <rect x="0" y="0" width="14" height="18" rx="3" fill="#1e293b" stroke="#e2e8f0" strokeWidth="1.2" />
                      <circle cx="7" cy="6" r="3" fill="#f59e0b" />
                      <line x1="7" y1="12" x2="7" y2="24" stroke="#fbbf24" strokeWidth="2.5" />
                    </g>
                    {/* Binding Terminals */}
                    <circle cx="15" cy="32" r="5" fill="#ef4444" stroke="#cbd5e1" strokeWidth="1.5" />
                    <circle cx="115" cy="32" r="5" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.5" />
                    <text x="65" y="40" fill="#94a3b8" fontSize="8" fontWeight="bold" textAnchor="middle">Rheostat ({rheostatResistance.toFixed(0)}Ω)</text>
                  </g>

                  {/* ================= 3. PRECISION CARBON RESISTOR BOARD ================= */}
                  <g transform="translate(210, 260)">
                    {/* Mounting block */}
                    <rect x="0" y="10" width="100" height="40" rx="6" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                    {/* Ceramic Resistor Body */}
                    <rect x="25" y="20" width="50" height="18" rx="4" fill="#fed7aa" stroke="#ea580c" strokeWidth="1" />
                    {/* Color Bands (e.g. Red, Red, Black, Gold for 22 ohm) */}
                    <rect x="33" y="20" width="4" height="18" fill="#dc2626" />
                    <rect x="42" y="20" width="4" height="18" fill="#dc2626" />
                    <rect x="51" y="20" width="4" height="18" fill="#000000" />
                    <rect x="62" y="20" width="3" height="18" fill="#eab308" />

                    {/* Resistor thermal heat glow if power is high */}
                    {isSwitchClosed && powerWatts > 0.4 && (
                      <rect x="25" y="20" width="50" height="18" rx="4" fill="#f97316" opacity="0.35" filter="url(#glowEffect)" />
                    )}

                    {/* Terminals */}
                    <circle cx="12" cy="25" r="5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
                    <circle cx="88" cy="25" r="5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
                    <text x="50" y="44" fill="#f8fafc" fontSize="8" fontWeight="bold" textAnchor="middle">
                      {selectedResistorMode === 'unknown' ? 'Mystery Rx' : `${selectedResistorMode} Ω Resistor`}
                    </text>
                  </g>

                  {/* ================= 4. ANALOG MOVING-COIL VOLTMETER (TOP CENTER) ================= */}
                  <g transform="translate(215, 45)">
                    {/* Outer round casing */}
                    <circle cx="45" cy="45" r="44" fill="url(#meterBezel)" stroke="#334155" strokeWidth="3" />
                    <circle cx="45" cy="45" r="38" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
                    {/* Mirrored Parallax Arc */}
                    <path d="M 22,48 A 30 30 0 0 1 68,48" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                    {/* Scale Calibration Ticks */}
                    <path d="M 24,44 A 28 28 0 0 1 66,44" fill="none" stroke="#0f172a" strokeWidth="1.2" strokeDasharray="1 3.5" />
                    <text x="20" y="52" fill="#0f172a" fontSize="6" fontWeight="bold">0</text>
                    <text x="45" y="30" fill="#0f172a" fontSize="6" fontWeight="bold" textAnchor="middle">7.5</text>
                    <text x="68" y="52" fill="#0f172a" fontSize="6" fontWeight="bold">15V</text>
                    <text x="45" y="42" fill="#0284c7" fontSize="12" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">V</text>

                    {/* Deflecting Needle with pivot */}
                    <g transform={`rotate(${voltmeterAngle}, 45, 62)`}>
                      <line x1="45" y1="62" x2="45" y2="22" stroke="#dc2626" strokeWidth="1.5" strokeLinecap="round" />
                    </g>
                    <circle cx="45" cy="62" r="4" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1" />

                    {/* Binding Posts */}
                    <circle cx="20" cy="85" r="4" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
                    <circle cx="70" cy="85" r="4" fill="#0284c7" stroke="#ffffff" strokeWidth="1" />
                    <text x="45" y="93" fill="#38bdf8" fontSize="8" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                      {voltageVolts.toFixed(2)} V
                    </text>
                  </g>

                  {/* ================= 5. ANALOG MOVING-COIL AMMETER ================= */}
                  <g transform="translate(365, 235)">
                    {/* Outer round casing */}
                    <circle cx="45" cy="45" r="44" fill="url(#meterBezel)" stroke="#334155" strokeWidth="3" />
                    <circle cx="45" cy="45" r="38" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
                    {/* Mirrored Arc */}
                    <path d="M 22,48 A 30 30 0 0 1 68,48" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                    {/* Scale Ticks (0 to 500 mA) */}
                    <path d="M 24,44 A 28 28 0 0 1 66,44" fill="none" stroke="#0f172a" strokeWidth="1.2" strokeDasharray="1 3.5" />
                    <text x="18" y="52" fill="#0f172a" fontSize="6" fontWeight="bold">0</text>
                    <text x="45" y="30" fill="#0f172a" fontSize="6" fontWeight="bold" textAnchor="middle">250</text>
                    <text x="65" y="52" fill="#0f172a" fontSize="6" fontWeight="bold">500</text>
                    <text x="45" y="42" fill="#059669" fontSize="11" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">mA</text>

                    {/* Deflecting Needle */}
                    <g transform={`rotate(${ammeterAngle}, 45, 62)`}>
                      <line x1="45" y1="62" x2="45" y2="22" stroke="#dc2626" strokeWidth="1.5" strokeLinecap="round" />
                    </g>
                    <circle cx="45" cy="62" r="4" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1" />

                    {/* Binding Posts */}
                    <circle cx="10" cy="45" r="4" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
                    <circle cx="80" cy="45" r="4" fill="#0284c7" stroke="#ffffff" strokeWidth="1" />
                    <text x="45" y="93" fill="#34d399" fontSize="8" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                      {currentMilliAmps.toFixed(1)} mA
                    </text>
                  </g>

                  {/* ================= 6. ONE-WAY PLUG KEY / KNIFE SWITCH ================= */}
                  <g
                    transform="translate(455, 230)"
                    className="cursor-pointer"
                    onClick={() => {
                      setIsSwitchClosed(!isSwitchClosed);
                      SpeechService.playSound('click');
                    }}
                  >
                    {/* Bakelite base */}
                    <rect x="0" y="0" width="45" height="55" rx="5" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
                    {/* Brass contact blocks */}
                    <circle cx="22" cy="12" r="4" fill="#eab308" stroke="#ca8a04" strokeWidth="1" />
                    <circle cx="22" cy="42" r="4" fill="#eab308" stroke="#ca8a04" strokeWidth="1" />

                    {/* Switch Knife Blade */}
                    {isSwitchClosed && !fuseBlown ? (
                      <g>
                        <line x1="22" y1="12" x2="22" y2="42" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />
                        <circle cx="22" cy="27" r="5" fill="#22c55e" stroke="#ffffff" strokeWidth="1" />
                      </g>
                    ) : (
                      <g>
                        <line x1="22" y1="42" x2="36" y2="16" stroke="#ca8a04" strokeWidth="4" strokeLinecap="round" />
                        <circle cx="36" cy="16" r="5" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
                      </g>
                    )}
                    <text x="22" y="64" fill="#94a3b8" fontSize="7" fontWeight="bold" textAnchor="middle">Key Switch</text>
                  </g>
                </svg>
              </div>

              {/* Bottom Live Values & Quick Reset */}
              <div className="w-full flex items-center justify-between pt-2 border-t border-slate-800/80 z-10">
                <button
                  onClick={resetCircuit}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition border border-slate-800"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('btn_reset')}</span>
                </button>

                <div className="flex items-center gap-4 font-mono text-xs">
                  <span className="text-sky-400 font-bold bg-sky-950/60 px-2 py-0.5 rounded border border-sky-800/50">
                    V = {voltageVolts.toFixed(2)} V
                  </span>
                  <span className="text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/50">
                    I = {currentMilliAmps.toFixed(1)} mA
                  </span>
                  <span className="text-amber-400 font-bold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/50">
                    R = {currentMilliAmps > 0 ? (voltageVolts / (currentMilliAmps / 1000)).toFixed(2) : '0.00'} Ω
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Variable Controls & Calculation Workbench */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              {/* Circuit Controls Panel */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>Circuit Parameters & Rheostat</span>
                </h3>

                {/* Resistor Selector Mode */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Resistor Under Test (R)
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { id: '10', label: '10 Ω' },
                      { id: '22', label: '22 Ω' },
                      { id: '47', label: '47 Ω' },
                      { id: 'unknown', label: 'Mystery Rx' },
                    ].map((r) => (
                      <button
                        key={r.id}
                        onClick={() => {
                          setSelectedResistorMode(r.id as any);
                          SpeechService.playSound('click');
                        }}
                        className={`py-1.5 px-2 rounded-xl text-xs font-bold transition border ${
                          selectedResistorMode === r.id
                            ? 'bg-amber-500/20 border-amber-500 text-amber-700 dark:text-amber-300 shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Voltage Supply Slider */}
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    <span>{t('voltage_source')}</span>
                    <span className="font-mono text-amber-600 dark:text-amber-400 font-bold">{powerVoltage.toFixed(1)} V</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="12"
                    step="0.5"
                    value={powerVoltage}
                    onChange={(e) => setPowerVoltage(parseFloat(e.target.value))}
                    className="w-full accent-amber-500 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                    <span>0 V (Off)</span>
                    <span>6 V (Standard)</span>
                    <span>12 V (Max)</span>
                  </div>
                </div>

                {/* Rheostat Resistance Slider */}
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    <span>{t('rheostat_position')}</span>
                    <span className="font-mono text-blue-600 dark:text-blue-400 font-bold">{rheostatResistance.toFixed(1)} Ω</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="2"
                    value={rheostatResistance}
                    onChange={(e) => setRheostatResistance(parseFloat(e.target.value))}
                    className="w-full accent-blue-600 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                    <span>0 Ω (Max Current)</span>
                    <span>50 Ω</span>
                    <span>100 Ω (High R)</span>
                  </div>
                </div>
              </div>

              {/* Calculated Outputs & Ohm's Law Output */}
              <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-sm border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Ohmic Verification: V = I &times; R
                  </span>
                  <span className="text-[10px] bg-amber-950 text-amber-300 px-2.5 py-0.5 rounded-full border border-amber-800 font-mono">
                    Linear Regime
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-slate-800/80 rounded-xl p-3 border border-slate-700">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Experimental R</span>
                    <span className="text-lg font-bold font-mono text-amber-300">
                      {currentMilliAmps > 0 ? (voltageVolts / (currentMilliAmps / 1000)).toFixed(2) : '0.00'} Ω
                    </span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      Nominal: {selectedResistorMode === 'unknown' ? 'Hidden Rx' : `${activeR} Ω`}
                    </span>
                  </div>

                  <div className="bg-slate-800/80 rounded-xl p-3 border border-slate-700">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Joule Power (I²R)</span>
                    <span className="text-lg font-bold font-mono text-emerald-300">
                      {powerWatts.toFixed(3)} W
                    </span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      Safe &lt; 0.5 W limit
                    </span>
                  </div>
                </div>

                {/* Localized Note-Taking Box (Per User Request) */}
                <div className="pt-1 space-y-2">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      placeholder={t('notes_placeholder_ohmslaw')}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="flex-1 bg-slate-800 text-white placeholder-slate-500 text-xs px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-amber-400 transition"
                    />
                    <button
                      onClick={handleToggleVoiceDictation}
                      className={`p-2 rounded-xl text-xs transition ${
                        isListening
                          ? 'bg-rose-500 text-white animate-pulse'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
                      }`}
                      title={t('btn_speak_note')}
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  </div>

                  {voiceNote && (
                    <div className="text-[11px] text-emerald-400 bg-slate-950 p-2 rounded-lg border border-emerald-900/50">
                      <strong>{t('voice_recording')}:</strong> {voiceNote}
                    </div>
                  )}

                  {/* Record Trial Button */}
                  <button
                    onClick={handleRecordTrial}
                    disabled={!isSwitchClosed || fuseBlown}
                    className={`w-full py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition shadow-md cursor-pointer ${
                      isSwitchClosed && !fuseBlown
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-amber-500/20 active:scale-98'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                    }`}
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
