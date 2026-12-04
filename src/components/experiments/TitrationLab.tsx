import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Mic, PlusCircle, RotateCcw, ShieldAlert, Sparkles, AlertTriangle, Eye, FlaskConical, CheckCircle2, ChevronRight, Droplet, ArrowRight, BookOpen, TestTube, Beaker } from 'lucide-react';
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

export const TitrationLab: React.FC<Props> = ({ experiment, lang, onTrialAdded }) => {
  // Mode: 'theory' vs 'practical'
  const [activeSubTab, setActiveSubTab] = useState<'theory' | 'practical'>('theory');

  // Step-by-step workflow state (1 to 4)
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Reagents Preparation
  const [pipettedHCl, setPipettedHCl] = useState<boolean>(false);
  const [rinsedBurette, setRinsedBurette] = useState<boolean>(false);
  const [flaskAliquot, setFlaskAliquot] = useState<number>(25.0); // 25.0 mL HCl
  const [isPipetting, setIsPipetting] = useState<boolean>(false);

  // Step 2: Indicator
  const [indicatorDye, setIndicatorDye] = useState<'phenolphthalein' | 'methyl_orange'>('phenolphthalein');
  const [indicatorDropsAdded, setIndicatorDropsAdded] = useState<number>(0);
  const [isDropping, setIsDropping] = useState<boolean>(false);

  // Step 3: Burette Filling & Zeroing
  const [buretteFilled, setBuretteFilled] = useState<boolean>(false);
  const [initialReading, setInitialReading] = useState<number>(0.0);

  // Step 4: Titration & Stopcock
  const [buretteVolume, setBuretteVolume] = useState<number>(0.0); // 0 to 50 mL added
  const [trueAcidMolarity, setTrueAcidMolarity] = useState<number>(0.100);
  const [baseMolarity, setBaseMolarity] = useState<number>(0.100); // 0.100 M NaOH
  const [stopcockState, setStopcockState] = useState<'closed' | 'dropwise' | 'stream'>('closed');
  const [isSwirling, setIsSwirling] = useState<boolean>(true);
  const [magnifierOpen, setMagnifierOpen] = useState<boolean>(false);

  // Student Notes
  const [notes, setNotes] = useState<string>('');
  const [voiceNote, setVoiceNote] = useState<string>('');

  // Audio / Speech
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [showSafetyModal, setShowSafetyModal] = useState<boolean>(false);

  // Animation Refs
  const flowIntervalRef = useRef<any>(null);
  const t = (key: string) => getTranslation(lang, key);
  const audioGuide = getAudioGuide('exp_titration', lang);

  // Equivalence volume
  const equivalenceVolume = (trueAcidMolarity * flaskAliquot) / baseMolarity; // ~ 25.0 mL
  const currentTitreAdded = Math.max(0, buretteVolume - initialReading);

  // pH Curve Model
  const calculateCurrentPH = (volAdded: number): number => {
    if (indicatorDropsAdded === 0 && currentStep < 3) return 1.0;
    const totalVolume = flaskAliquot + volAdded;
    const initialMolesAcid = (trueAcidMolarity * flaskAliquot) / 1000;
    const molesBaseAdded = (baseMolarity * volAdded) / 1000;

    if (volAdded < equivalenceVolume - 0.001) {
      const remainingMolesAcid = initialMolesAcid - molesBaseAdded;
      const hConc = remainingMolesAcid / (totalVolume / 1000);
      return Math.max(1.0, -Math.log10(Math.max(hConc, 1e-7)));
    } else if (Math.abs(volAdded - equivalenceVolume) <= 0.02) {
      return 7.0;
    } else {
      const excessMolesBase = molesBaseAdded - initialMolesAcid;
      const ohConc = excessMolesBase / (totalVolume / 1000);
      const pOH = -Math.log10(Math.max(ohConc, 1e-7));
      return Math.min(13.5, 14 - pOH);
    }
  };

  const currentPH = calculateCurrentPH(currentTitreAdded);

  // Colorimetric calculations
  const getSolutionColor = (): { bg: string; text: string; isEndpoint: boolean } => {
    if (indicatorDropsAdded === 0) {
      return { bg: 'rgba(240, 249, 255, 0.2)', text: 'Colorless (No Indicator)', isEndpoint: false };
    }

    if (indicatorDye === 'phenolphthalein') {
      if (currentPH < 8.2) {
        return { bg: 'rgba(240, 249, 255, 0.4)', text: 'Colorless (Acidic)', isEndpoint: false };
      } else if (currentPH >= 8.2 && currentPH <= 9.2) {
        return { bg: 'rgba(244, 114, 182, 0.55)', text: 'Faint Persistent Pink (Optimal Endpoint!)', isEndpoint: true };
      } else {
        return { bg: 'rgba(219, 39, 119, 0.85)', text: 'Deep Magenta (Overtitrated)', isEndpoint: false };
      }
    } else {
      if (currentPH < 3.1) {
        return { bg: 'rgba(239, 68, 68, 0.75)', text: 'Red (Acidic)', isEndpoint: false };
      } else if (currentPH >= 3.1 && currentPH <= 4.4) {
        return { bg: 'rgba(245, 158, 11, 0.75)', text: 'Orange (Endpoint)', isEndpoint: true };
      } else {
        return { bg: 'rgba(234, 179, 8, 0.75)', text: 'Yellow (Basic)', isEndpoint: false };
      }
    }
  };

  const solutionStatus = getSolutionColor();

  // Stopcock valve flow interval
  useEffect(() => {
    if (stopcockState === 'closed') {
      if (flowIntervalRef.current) clearInterval(flowIntervalRef.current);
      return;
    }

    const flowRate = stopcockState === 'dropwise' ? 0.05 : 0.45; // mL per tick
    const intervalMs = stopcockState === 'dropwise' ? 180 : 120;

    flowIntervalRef.current = setInterval(() => {
      setBuretteVolume((prev) => {
        if (prev >= 50.0) {
          setStopcockState('closed');
          return 50.0;
        }
        if (stopcockState === 'dropwise') {
          SpeechService.playSound('drop');
        }
        return Math.min(50.0, parseFloat((prev + flowRate).toFixed(2)));
      });
    }, intervalMs);

    return () => {
      if (flowIntervalRef.current) clearInterval(flowIntervalRef.current);
    };
  }, [stopcockState]);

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

  // Reset titration apparatus
  const handleResetLab = () => {
    setStopcockState('closed');
    setBuretteVolume(0.0);
    setInitialReading(0.0);
    setIndicatorDropsAdded(0);
    setPipettedHCl(false);
    setRinsedBurette(false);
    setBuretteFilled(false);
    setCurrentStep(1);
    SpeechService.playSound('click');
  };

  // Record trial in observation table
  const handleRecordTrial = () => {
    const titreUsed = parseFloat(currentTitreAdded.toFixed(2));
    const calculatedAcidMolarity = titreUsed > 0 ? (baseMolarity * titreUsed) / flaskAliquot : 0;
    const errorPct = Math.abs((calculatedAcidMolarity - trueAcidMolarity) / trueAcidMolarity) * 100;

    const trial: ObservationTrial = {
      id: 'trial_' + Date.now(),
      trialNumber: 0,
      timestamp: Date.now(),
      inputs: {
        analyteHCl: `${flaskAliquot.toFixed(1)} mL`,
        titrantNaOH: `${baseMolarity.toFixed(3)} M`,
        indicator: indicatorDye === 'phenolphthalein' ? 'Phenolphthalein' : 'Methyl Orange',
      },
      measurements: {
        initialBuretteReading: initialReading,
        finalBuretteReading: parseFloat(buretteVolume.toFixed(2)),
        titreVolume: titreUsed,
        endpointPH: parseFloat(currentPH.toFixed(2)),
      },
      uncertainties: {
        deltaBurette: 0.05,
        deltaDrop: 0.04,
        deltaMolarity: parseFloat((calculatedAcidMolarity * 0.02).toFixed(4)),
      },
      calculatedValues: {
        molarityAcidM: parseFloat(calculatedAcidMolarity.toFixed(4)),
        errorPercent: parseFloat(errorPct.toFixed(2)),
      },
      notes: notes || t('notes_placeholder_chemistry'),
      voiceNotes: voiceNote,
    };

    onTrialAdded(trial);
    SpeechService.playSound('success');
    confetti({ particleCount: 30, spread: 60, origin: { y: 0.8 } });
  };

  return (
    <div className="space-y-4">
      {/* Top Banner with Inquiry Step, Audio Guide and Sub Tabs */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-lg border border-purple-200 dark:border-purple-800 shrink-0 shadow-inner">
            🧪
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-300 px-2 py-0.5 rounded">
                Chemistry &bull; Volumetric Quantitative Analysis
              </span>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {t('exp_title_titration')}
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Acid-Base Neutralization &bull; <span className="font-mono text-purple-600 dark:text-purple-400 font-semibold">M₁ &times; V₁ = M₂ &times; V₂</span>
            </p>
          </div>
        </div>

        {/* Audio, Safety and Sub Tabs */}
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
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>{t('tab_practical')}</span>
            </button>
          </div>

          <button
            onClick={handleToggleAudioGuide}
            className={`p-2 rounded-xl border transition ${
              isSpeaking
                ? 'bg-purple-600 text-white border-purple-700 shadow-sm animate-pulse'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
            title={isSpeaking ? t('btn_stop_audio') : t('btn_listen_guide')}
          >
            {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />}
          </button>

          <button
            onClick={() => setShowSafetyModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 transition"
          >
            <ShieldAlert className="w-4 h-4" />
            <span className="hidden sm:inline">Safety</span>
          </button>
        </div>
      </div>

      {/* RENDER THEORY */}
      {activeSubTab === 'theory' && (
        <ExperimentTheoryView
          experimentId="exp_titration"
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
            experimentId="exp_titration"
            stepNumber={currentStep}
            lang={lang}
            extraContextText={`NaOH Added: ${currentTitreAdded.toFixed(2)} mL • pH: ${currentPH.toFixed(2)} • Indicator: ${indicatorDye === 'phenolphthalein' ? 'Phenolphthalein' : 'Methyl Orange'}`}
          />

          {/* Step-by-Step Workflow Navigation Header */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-3 shadow-sm border border-slate-200 dark:border-slate-800">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
              {/* Step 1 */}
              <button
                onClick={() => setCurrentStep(1)}
                className={`p-2.5 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                  currentStep === 1
                    ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-400 text-purple-900 dark:text-purple-200 font-bold'
                    : pipettedHCl && rinsedBurette
                    ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300 text-emerald-800 dark:text-emerald-300 font-medium'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <div>
                  <span className="text-[10px] uppercase block tracking-wider text-slate-400">Step 1</span>
                  <span className="truncate block">1. Take HCl in Test Tube & Pipette</span>
                </div>
                {pipettedHCl && rinsedBurette && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
              </button>

              {/* Step 2 */}
              <button
                onClick={() => setCurrentStep(2)}
                className={`p-2.5 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                  currentStep === 2
                    ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-400 text-purple-900 dark:text-purple-200 font-bold'
                    : indicatorDropsAdded > 0
                    ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300 text-emerald-800 dark:text-emerald-300 font-medium'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <div>
                  <span className="text-[10px] uppercase block tracking-wider text-slate-400">Step 2</span>
                  <span className="truncate block">2. Add Indicator Drops</span>
                </div>
                {indicatorDropsAdded > 0 && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
              </button>

              {/* Step 3 */}
              <button
                onClick={() => setCurrentStep(3)}
                className={`p-2.5 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                  currentStep === 3
                    ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-400 text-purple-900 dark:text-purple-200 font-bold'
                    : buretteFilled
                    ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300 text-emerald-800 dark:text-emerald-300 font-medium'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <div>
                  <span className="text-[10px] uppercase block tracking-wider text-slate-400">Step 3</span>
                  <span className="truncate block">3. Fill NaOH in Burette</span>
                </div>
                {buretteFilled && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
              </button>

              {/* Step 4 */}
              <button
                onClick={() => setCurrentStep(4)}
                className={`p-2.5 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                  currentStep === 4
                    ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-400 text-purple-900 dark:text-purple-200 font-bold'
                    : currentTitreAdded > 0
                    ? 'bg-blue-50/60 dark:bg-blue-950/30 border-blue-300 text-blue-800 dark:text-blue-300 font-medium'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <div>
                  <span className="text-[10px] uppercase block tracking-wider text-slate-400">Step 4</span>
                  <span className="truncate block">4. Titrate & Record Endpoint</span>
                </div>
                {solutionStatus.isEndpoint && <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />}
              </button>
            </div>
          </div>

          {/* Main Dual-Column Workbench View */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* LEFT 7 COLS: Realistic Apparatus Visualization Canvas */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col justify-between relative overflow-hidden">
              {/* Top Stage Indicators */}
              <div className="flex items-center justify-between text-xs z-10">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Digital pH:
                  </span>
                  <span className="px-2.5 py-1 rounded-lg font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                    pH {currentPH.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400">Status:</span>
                  <span className={`font-semibold px-2 py-0.5 rounded text-xs ${
                    solutionStatus.isEndpoint ? 'bg-pink-100 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 font-bold animate-pulse' : 'text-slate-700 dark:text-slate-300'
                  }`}>
                    {solutionStatus.text}
                  </span>
                </div>
              </div>

              {/* Realistic SVG Titration Rig Simulation */}
              <div className="relative w-full h-[400px] my-2 flex items-center justify-center select-none">
                <svg viewBox="0 0 440 400" className="w-full h-full drop-shadow-md">
                  {/* Lab Table Stand & Heavy Cast-Iron Base */}
                  <rect x="40" y="365" width="360" height="18" rx="4" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
                  <rect x="80" y="20" width="12" height="345" fill="#475569" stroke="#334155" strokeWidth="1" />
                  
                  {/* Bossheads & Retort Clamp Arms */}
                  <rect x="85" y="70" width="70" height="9" rx="2" fill="#334155" />
                  <rect x="85" y="200" width="70" height="9" rx="2" fill="#334155" />

                  {/* STEP 1 VISUALIZATION: Test Tube Rack with HCl and NaOH, plus Pipette */}
                  {currentStep === 1 && (
                    <g transform="translate(240, 240)">
                      {/* Test tube rack */}
                      <rect x="0" y="60" width="150" height="60" rx="4" fill="#334155" stroke="#475569" strokeWidth="1" />
                      
                      {/* Test Tube 1: HCl (Analyte) */}
                      <g transform="translate(20, 10)">
                        <rect x="0" y="0" width="18" height="90" rx="8" fill="rgba(240, 249, 255, 0.4)" stroke="#94a3b8" strokeWidth="1.5" />
                        <rect x="2" y="30" width="14" height="56" rx="6" fill="#38bdf8" opacity="0.4" />
                        <text x="9" y="105" fill="#f8fafc" fontSize="7" fontWeight="bold" textAnchor="middle">0.1M HCl</text>
                      </g>

                      {/* Test Tube 2: NaOH (Titrant) */}
                      <g transform="translate(60, 10)">
                        <rect x="0" y="0" width="18" height="90" rx="8" fill="rgba(240, 249, 255, 0.4)" stroke="#94a3b8" strokeWidth="1.5" />
                        <rect x="2" y="20" width="14" height="66" rx="6" fill="#60a5fa" opacity="0.5" />
                        <text x="9" y="105" fill="#f8fafc" fontSize="7" fontWeight="bold" textAnchor="middle">0.1M NaOH</text>
                      </g>

                      {/* Bulb Pipette Animation when drawing */}
                      {isPipetting && (
                        <g transform="translate(26, -30)" className="animate-bounce">
                          <rect x="0" y="0" width="6" height="50" fill="#94a3b8" />
                          <circle cx="3" cy="20" r="10" fill="#38bdf8" opacity="0.8" />
                          <polygon points="1,50 5,50 3,60" fill="#94a3b8" />
                        </g>
                      )}
                    </g>
                  )}

                  {/* STEP 2 VISUALIZATION: Indicator Dropper bottle */}
                  {currentStep === 2 && (
                    <g transform="translate(260, 190)">
                      <rect x="0" y="30" width="35" height="55" rx="5" fill="#78350f" stroke="#92400e" strokeWidth="1" />
                      <text x="17" y="60" fill="#ffffff" fontSize="7" fontWeight="bold" textAnchor="middle">
                        {indicatorDye === 'phenolphthalein' ? 'Phenol.' : 'Methyl O.'}
                      </text>
                      {/* Dropper pipetting into conical flask */}
                      <g transform="translate(12, -20)" className={isDropping ? 'animate-bounce' : ''}>
                        <circle cx="5" cy="5" r="8" fill="#1e293b" />
                        <rect x="3" y="12" width="4" height="40" fill="#cbd5e1" />
                        <circle cx="5" cy="55" r="3" fill="#f472b6" />
                      </g>
                    </g>
                  )}

                  {/* Burette Glass Column */}
                  <g transform="translate(150, 25)">
                    {/* Funnel on top if filling */}
                    {currentStep === 3 && (
                      <polygon points="-8,-15 26,-15 13,0 5,0" fill="rgba(240, 249, 255, 0.6)" stroke="#94a3b8" strokeWidth="1" />
                    )}

                    {/* Glass body */}
                    <rect x="0" y="0" width="18" height="240" rx="3" fill="rgba(241, 245, 249, 0.4)" stroke="#94a3b8" strokeWidth="1.5" />
                    
                    {/* Liquid column inside burette */}
                    {buretteFilled && (
                      <rect
                        x="2"
                        y={Math.min(220, (buretteVolume / 50.0) * 210)}
                        width="14"
                        height={Math.max(0, 220 - (buretteVolume / 50.0) * 210)}
                        fill="#38bdf8"
                        opacity="0.55"
                      />
                    )}

                    {/* Graduation Ticks */}
                    {Array.from({ length: 11 }).map((_, idx) => (
                      <g key={idx} transform={`translate(0, ${idx * 21})`}>
                        <line x1="0" y1="10" x2="6" y2="10" stroke="#64748b" strokeWidth="1" />
                        <text x="20" y="13" fill="#64748b" fontSize="6.5" fontFamily="monospace">
                          {idx * 5}
                        </text>
                      </g>
                    ))}

                    {/* Stopcock valve assembly */}
                    <circle cx="9" cy="246" r="8" fill="#0284c7" stroke="#0369a1" strokeWidth="1.5" />
                    <rect
                      x="1"
                      y="244"
                      width="16"
                      height="4"
                      rx="1"
                      fill="#ffffff"
                      transform={stopcockState !== 'closed' ? 'rotate(90 9 246)' : 'rotate(0 9 246)'}
                    />

                    {/* Burette dispensing nozzle jet tip */}
                    <polygon points="5,254 13,254 10,274 8,274" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />

                    {/* Animated Drops */}
                    {stopcockState !== 'closed' && (
                      <g>
                        <circle cx="9" cy="286" r="3" fill="#38bdf8" className="animate-bounce" />
                        {stopcockState === 'stream' && (
                          <line x1="9" y1="274" x2="9" y2="305" stroke="#38bdf8" strokeWidth="2.5" />
                        )}
                      </g>
                    )}
                  </g>

                  {/* White Porcelain Tile Base below flask for clear color viewing */}
                  <rect x="120" y="355" width="110" height="8" rx="2" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />

                  {/* Conical Flask */}
                  <g transform="translate(132, 275)" className={isSwirling && stopcockState !== 'closed' ? 'animate-pulse' : ''}>
                    {/* Flask neck and body outline */}
                    <path
                      d="M 20 0 L 32 0 L 32 22 L 56 72 A 6 6 0 0 1 50 82 L 4 82 A 6 6 0 0 1 -2 72 L 20 22 Z"
                      fill="rgba(248, 250, 252, 0.4)"
                      stroke="#94a3b8"
                      strokeWidth="1.5"
                    />

                    {/* Liquid Aliquot inside flask */}
                    {pipettedHCl && (
                      <path
                        d="M 12 44 L 40 44 L 50 76 A 4 4 0 0 1 46 80 L 6 80 A 4 4 0 0 1 2 76 Z"
                        fill={solutionStatus.bg}
                        stroke="none"
                      />
                    )}

                    {/* Liquid Meniscus line */}
                    {pipettedHCl && (
                      <ellipse cx="26" cy="44" rx="14" ry="2.5" fill="none" stroke="#60a5fa" strokeWidth="1" opacity="0.7" />
                    )}

                    {/* Swirling fluid vortex */}
                    {isSwirling && stopcockState !== 'closed' && (
                      <ellipse cx="26" cy="65" rx="8" ry="2" fill="none" stroke="#ffffff" strokeWidth="1" opacity="0.6" />
                    )}
                  </g>
                </svg>
              </div>

              {/* Bottom Quick Info */}
              <div className="w-full flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <span className="text-slate-500 font-mono">
                  Volume Delivered: <strong className="text-purple-600 dark:text-purple-400">{currentTitreAdded.toFixed(2)} mL</strong>
                </span>

                <span className="text-slate-500">
                  Calculated Acid Molarity: <strong className="text-emerald-600 dark:text-emerald-400">{currentTitreAdded > 0 ? ((baseMolarity * currentTitreAdded) / flaskAliquot).toFixed(4) : '0.0000'} M</strong>
                </span>
              </div>
            </div>

            {/* RIGHT 5 COLS: Step-by-Step Guided Controls */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              {/* STEP 1: Chemical Preparation (Take in test tube & pipette) */}
              {currentStep === 1 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <TestTube className="w-4 h-4 text-purple-500" />
                    <span>Step 1: Reagents Preparation</span>
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Take the standard HCl solution into the test tube, rinse the graduated bulb pipette with a small volume of HCl, and transfer exactly 25.0 mL into the conical flask.
                  </p>

                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        setIsPipetting(true);
                        SpeechService.playSound('drop');
                        setTimeout(() => {
                          setPipettedHCl(true);
                          setIsPipetting(false);
                          SpeechService.playSound('success');
                        }, 600);
                      }}
                      className={`w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-between border transition cursor-pointer ${
                        pipettedHCl
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <FlaskConical className="w-4 h-4 text-purple-500" />
                        <span>Pipette 25.0 mL HCl into Conical Flask</span>
                      </div>
                      {pipettedHCl && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                    </button>

                    <button
                      onClick={() => {
                        setRinsedBurette(true);
                        SpeechService.playSound('drop');
                      }}
                      className={`w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-between border transition cursor-pointer ${
                        rinsedBurette
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Droplet className="w-4 h-4 text-blue-500" />
                        <span>Rinse Burette with Standard NaOH</span>
                      </div>
                      {rinsedBurette && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                    </button>
                  </div>

                  <button
                    disabled={!pipettedHCl || !rinsedBurette}
                    onClick={() => setCurrentStep(2)}
                    className="w-full mt-2 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
                  >
                    <span>Proceed to Step 2: Add Indicator</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* STEP 2: Indicator Choice & Addition */}
              {currentStep === 2 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Droplet className="w-4 h-4 text-pink-500" />
                    <span>Step 2: Indicator Dye Addition</span>
                  </h3>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setIndicatorDye('phenolphthalein')}
                      className={`p-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${
                        indicatorDye === 'phenolphthalein'
                          ? 'bg-pink-50 dark:bg-pink-950/60 border-pink-400 text-pink-900 dark:text-pink-200 font-bold'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600'
                      }`}
                    >
                      <span className="font-bold block">Phenolphthalein</span>
                      <span className="text-[10px] text-slate-400">Colorless &rarr; Faint Pink</span>
                    </button>

                    <button
                      onClick={() => setIndicatorDye('methyl_orange')}
                      className={`p-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${
                        indicatorDye === 'methyl_orange'
                          ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-900 dark:text-amber-200 font-bold'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600'
                      }`}
                    >
                      <span className="font-bold block">Methyl Orange</span>
                      <span className="text-[10px] text-slate-400">Red &rarr; Orange</span>
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      setIsDropping(true);
                      SpeechService.playSound('drop');
                      setTimeout(() => {
                        setIndicatorDropsAdded((prev) => prev + 2);
                        setIsDropping(false);
                      }, 400);
                    }}
                    className="w-full py-2.5 px-3 rounded-xl text-xs font-semibold bg-purple-50 dark:bg-purple-950/60 border border-purple-300 text-purple-700 dark:text-purple-300 hover:bg-purple-100 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Droplet className="w-4 h-4" />
                    <span>Add 2 Drops of {indicatorDye === 'phenolphthalein' ? 'Phenolphthalein' : 'Methyl Orange'}</span>
                  </button>

                  <button
                    disabled={indicatorDropsAdded === 0}
                    onClick={() => setCurrentStep(3)}
                    className="w-full mt-1 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
                  >
                    <span>Proceed to Step 3: Zero Burette</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* STEP 3: Burette Filling & Zeroing */}
              {currentStep === 3 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Step 3: Burette Filling & Zero Meniscus
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Fill the burette with 0.100 M NaOH titrant and ensure no air bubbles are trapped inside the stopcock nozzle.
                  </p>

                  <button
                    onClick={() => {
                      setBuretteFilled(true);
                      setBuretteVolume(0.0);
                      setInitialReading(0.0);
                      SpeechService.playSound('success');
                    }}
                    className={`w-full py-3 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border transition cursor-pointer ${
                      buretteFilled
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 text-emerald-700 dark:text-emerald-300'
                        : 'bg-purple-600 hover:bg-purple-700 text-white'
                    }`}
                  >
                    <Droplet className="w-4 h-4" />
                    <span>{buretteFilled ? 'Burette Filled & Zeroed (0.00 mL)' : 'Fill Burette with 0.10M NaOH'}</span>
                  </button>

                  <button
                    disabled={!buretteFilled}
                    onClick={() => setCurrentStep(4)}
                    className="w-full mt-2 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
                  >
                    <span>Proceed to Step 4: Begin Titration</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* STEP 4: Active Titration Controls */}
              {currentStep === 4 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Step 4: Flow Control & Swirling
                  </h3>

                  {/* Stopcock 3-State Controls */}
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setStopcockState('closed')}
                      className={`py-2 px-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                        stopcockState === 'closed'
                          ? 'bg-rose-600 text-white border-rose-700 shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      Stop / Closed
                    </button>

                    <button
                      onClick={() => setStopcockState('dropwise')}
                      className={`py-2 px-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                        stopcockState === 'dropwise'
                          ? 'bg-purple-600 text-white border-purple-700 shadow-sm animate-pulse'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      Dropwise (Fine)
                    </button>

                    <button
                      onClick={() => setStopcockState('stream')}
                      className={`py-2 px-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                        stopcockState === 'stream'
                          ? 'bg-blue-600 text-white border-blue-700 shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      Fast Stream
                    </button>
                  </div>

                  {/* Live Titre Metrics */}
                  <div className="bg-slate-50 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs font-mono">
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-sans">Initial Reading (V₁):</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{initialReading.toFixed(2)} mL</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-sans">Current Reading (V₂):</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{buretteVolume.toFixed(2)} mL</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-1">
                      <span className="text-slate-500 font-sans font-bold">Titre Delivered (&Delta;V):</span>
                      <span className="font-bold text-purple-600 dark:text-purple-400 text-sm">{currentTitreAdded.toFixed(2)} mL</span>
                    </div>
                  </div>

                  {/* Swirl Toggle */}
                  <button
                    onClick={() => setIsSwirling(!isSwirling)}
                    className={`w-full py-2 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      isSwirling
                        ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-300 text-purple-700 dark:text-purple-300'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Magnetic Swirling: <strong>{isSwirling ? 'Active (Uniform Mixing)' : 'Paused'}</strong>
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
                  placeholder={t('notes_placeholder_chemistry')}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-purple-500"
                />

                {voiceNote && (
                  <div className="text-[11px] text-purple-600 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/40 p-2 rounded-lg border border-purple-200 dark:border-purple-900">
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
                    className="flex-1 py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-purple-500/20 transition cursor-pointer active:scale-98"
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

      {/* Safety Modal */}
      {showSafetyModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex justify-between items-start">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-rose-600">
                <ShieldAlert className="w-5 h-5" />
                <span>Chemical Safety Protocols</span>
              </h3>
              <button onClick={() => setShowSafetyModal(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer">
                ✕
              </button>
            </div>

            <div className="text-xs space-y-2.5 text-slate-600 dark:text-slate-300">
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900">
                <span className="font-bold text-rose-800 dark:text-rose-300 block mb-0.5">Corrosive Reagents:</span>
                HCl and NaOH cause chemical burns. Splash goggles and protective gloves must be worn.
              </div>
              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900">
                <span className="font-bold text-blue-800 dark:text-blue-300 block mb-0.5">Meniscus Reading:</span>
                Align eye level horizontally with the bottom concave meniscus on the burette graduation scale.
              </div>
            </div>

            <button
              onClick={() => setShowSafetyModal(false)}
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition cursor-pointer"
            >
              Acknowledge & Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
