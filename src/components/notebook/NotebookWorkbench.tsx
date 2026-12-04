import React, { useState } from 'react';
import { Download, Trash2, TrendingUp, Table, FileText, Sparkles, Volume2, Mic, Printer, CheckCircle, BarChart2, FileCheck } from 'lucide-react';
import { ObservationTrial, ExperimentDef, LanguageCode, StudentProfile } from '../../types';
import { getTranslation } from '../../services/translate';
import { StorageService } from '../../services/storage';
import { SpeechService } from '../../services/speech';
import { PDFReportGenerator } from '../../services/pdfReport';

interface Props {
  experiment: ExperimentDef;
  trials: ObservationTrial[];
  lang: LanguageCode;
  profile?: StudentProfile;
  onDeleteTrial: (trialId: string) => void;
  onClearAll: () => void;
}

export const NotebookWorkbench: React.FC<Props> = ({
  experiment,
  trials,
  lang,
  profile = {
    name: 'Ananya Sharma',
    grade: 'Class 10-A',
    school: 'Government Senior Secondary School',
    role: 'student' as const,
    completedExperiments: [],
    streakDays: 4,
    xp: 320,
    level: 2,
    lastActiveDate: new Date().toISOString(),
    badges: ['first_trial', 'zero_error_master'],
  },
  onDeleteTrial,
  onClearAll,
}) => {
  const [activeTab, setActiveTab] = useState<'table' | 'graph' | 'error_analysis' | 'report'>('table');
  const [xAxisKey, setXAxisKey] = useState<string>('');
  const [yAxisKey, setYAxisKey] = useState<string>('');
  const [studentConclusion, setStudentConclusion] = useState<string>('');

  const t = (key: string) => getTranslation(lang, key);

  // Extract all numeric keys available in trials
  const sampleTrial = trials[0];
  const availableInputKeys = sampleTrial ? Object.keys(sampleTrial.inputs || {}).filter(k => typeof sampleTrial.inputs[k] === 'number') : [];
  const availableMeasureKeys = sampleTrial ? Object.keys(sampleTrial.measurements || {}) : [];
  const availableCalcKeys = sampleTrial ? Object.keys(sampleTrial.calculatedValues || {}) : [];

  // Set default axes based on experiment
  const defaultX = experiment.id === 'exp_pendulum' ? 'length' : experiment.id === 'exp_titration' ? 'titreVolume' : experiment.id === 'exp_photosynthesis' ? 'lightIntensity' : 'potentialDifferenceV';
  const defaultY = experiment.id === 'exp_pendulum' ? 'periodSquared' : experiment.id === 'exp_titration' ? 'endpointPH' : experiment.id === 'exp_photosynthesis' ? 'bubbleCountMin' : 'currentMilliAmps';

  const activeX = xAxisKey || defaultX;
  const activeY = yAxisKey || defaultY;

  // Extract points for graphing
  const graphPoints = trials.map(t => {
    const xVal = (t.inputs[activeX] ?? t.measurements[activeX] ?? t.calculatedValues[activeX]) as number;
    const yVal = (t.inputs[activeY] ?? t.measurements[activeY] ?? t.calculatedValues[activeY]) as number;
    return { x: Number(xVal) || 0, y: Number(yVal) || 0, id: t.id, trialNum: t.trialNumber };
  }).filter(p => !isNaN(p.x) && !isNaN(p.y));

  // Compute Linear Regression y = mx + c
  const computeRegression = (points: { x: number; y: number }[]) => {
    const n = points.length;
    if (n < 2) return { m: 0, c: 0, r2: 0 };

    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0;
    points.forEach(p => {
      sumX += p.x;
      sumY += p.y;
      sumXY += p.x * p.y;
      sumX2 += p.x * p.x;
      sumY2 += p.y * p.y;
    });

    const denom = n * sumX2 - sumX * sumX;
    if (denom === 0) return { m: 0, c: 0, r2: 0 };

    const m = (n * sumXY - sumX * sumY) / denom;
    const c = (sumY - m * sumX) / n;

    // R² computation
    const meanY = sumY / n;
    let ssTot = 0, ssRes = 0;
    points.forEach(p => {
      const pred = m * p.x + c;
      ssTot += Math.pow(p.y - meanY, 2);
      ssRes += Math.pow(p.y - pred, 2);
    });

    const r2 = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 1;
    return { m, c, r2 };
  };

  const regression = computeRegression(graphPoints);

  // Compute statistical mean and standard deviation for primary calculated value
  const primaryCalcKey = availableCalcKeys[0] || '';
  const primaryValues = trials.map(t => Number(t.calculatedValues[primaryCalcKey]) || 0).filter(v => v > 0);
  const meanVal = primaryValues.length > 0 ? primaryValues.reduce((a, b) => a + b, 0) / primaryValues.length : 0;
  const stdDev = primaryValues.length > 1 ? Math.sqrt(primaryValues.reduce((acc, v) => acc + Math.pow(v - meanVal, 2), 0) / (primaryValues.length - 1)) : 0;
  const stdError = primaryValues.length > 0 ? stdDev / Math.sqrt(primaryValues.length) : 0;

  // Export handlers
  const handleDownloadPDF = () => {
    PDFReportGenerator.downloadPDF({
      experiment,
      trials,
      profile,
      lang,
      studentConclusion,
    });
    SpeechService.playSound('success');
  };

  // Play voice note if any
  const handlePlayVoiceNote = (noteText: string) => {
    SpeechService.speak(noteText, lang);
  };

  const getNotesPlaceholder = () => {
    if (experiment.id === 'exp_ohmslaw') return t('notes_placeholder_ohmslaw');
    if (experiment.id === 'exp_pendulum') return t('notes_placeholder_pendulum');
    if (experiment.id === 'exp_titration') return t('notes_placeholder_chemistry');
    if (experiment.id === 'exp_photosynthesis') return t('notes_placeholder_biology');
    return t('notes_placeholder_physics');
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200 dark:border-slate-800 space-y-5">
      {/* Header with Navigation Tabs and Export Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
             <span className="text-blue-600 dark:text-blue-400 font-semibold">
  {t('label_slope')} (m): {regression.m.toFixed(3)}
</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {trials.length} {t('trials_count_label') || 'trials logged'} &bull; {experiment.defaultTitle}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
          <button
            onClick={() => setActiveTab('table')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              activeTab === 'table' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>{t('tab_observations')}</span>
          </button>

          <button
            onClick={() => setActiveTab('graph')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              activeTab === 'graph' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{t('tab_graph')}</span>
          </button>

          <button
            onClick={() => setActiveTab('error_analysis')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              activeTab === 'error_analysis' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>{t('tab_error_analysis')}</span>
          </button>

          <button
            onClick={() => setActiveTab('report')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              activeTab === 'report' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{t('tab_report')}</span>
          </button>
        </div>
      </div>

      {/* TAB 1: OBSERVATION TABLE */}
      {activeTab === 'table' && (
        <div className="space-y-3">
          {trials.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
              <span className="text-3xl block mb-2">📋</span>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'bn'
  ? 'এখনও কোনো পরিমাণগত পরীক্ষণ নথিভুক্ত করা হয়নি'
  : lang === 'hi'
    ? 'अभी तक कोई अवलोकन दर्ज नहीं किया गया'
    : 'No quantitative trials recorded yet'}
              </p>
              <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                {getNotesPlaceholder()}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <tr>
 <th className="p-3">{t('section_inputs')}</th>
<th className="p-3">{t('section_measurements')}</th>
<th className="p-3">{t('section_uncertainty')}</th>
<th className="p-3">{t('section_calculated_output')}</th>
<th className="p-3">{t('section_observation_notes')}</th>
<th className="p-3 text-right">{t('section_actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono">
                  {trials.map((trial, idx) => (
                    <tr key={trial.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                      <td className="p-3 font-bold text-blue-600 dark:text-blue-400">
                        {idx + 1}
                      </td>
                      <td className="p-3 text-slate-700 dark:text-slate-300">
                        {Object.entries(trial.inputs).map(([k, v]) => (
                          <div key={k} className="text-[11px]">
                            <span className="text-slate-400 font-sans">{k}: </span>
                            <span className="font-semibold">{String(v)}</span>
                          </div>
                        ))}
                      </td>
                      <td className="p-3 text-slate-700 dark:text-slate-300">
                        {Object.entries(trial.measurements).map(([k, v]) => (
                          <div key={k} className="text-[11px]">
                            <span className="text-slate-400 font-sans">{k}: </span>
                            <span className="font-semibold text-amber-600 dark:text-amber-400">{v}</span>
                          </div>
                        ))}
                      </td>
                      <td className="p-3 text-slate-500 dark:text-slate-400 text-[11px]">
                        {Object.entries(trial.uncertainties).map(([k, v]) => (
                          <div key={k}>
                            <span className="font-sans">{k}: </span>&plusmn;{v}
                          </div>
                        ))}
                      </td>
                      <td className="p-3">
                        {Object.entries(trial.calculatedValues).map(([k, v]) => (
                          <div key={k} className="text-[11px]">
                            <span className="text-slate-400 font-sans">{k}: </span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">{v}</span>
                          </div>
                        ))}
                      </td>
                      <td className="p-3 font-sans text-slate-600 dark:text-slate-300 max-w-[220px]">
                        {trial.notes && <p className="text-[11px] leading-snug">{trial.notes}</p>}
                        {trial.voiceNotes && (
                          <button
                            onClick={() => handlePlayVoiceNote(trial.voiceNotes!)}
                            className="mt-1 flex items-center gap-1 text-[10px] text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-md hover:underline cursor-pointer"
                          >
                            <Volume2 className="w-3 h-3" />
                             <span>{t('btn_play_audio')}</span>
                          </button>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => onDeleteTrial(trial.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-500 transition rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                           title={t('btn_delete_trial')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Table Bottom Action Bar */}
          {trials.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                onClick={onClearAll}
                className="text-xs text-rose-500 hover:text-rose-600 font-semibold transition cursor-pointer"
              >
                {t('btn_clear_all_trials')}
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownloadPDF}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition shadow-md shadow-blue-500/20 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                   <span>{t('btn_download_official_report')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: DYNAMIC GRAPH ANALYSIS */}
      {activeTab === 'graph' && (
        <div className="space-y-4">
          {/* Graph Axis Selectors */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950/60 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                 <span className="text-slate-500 font-medium">{t('label_x_axis')}:</span>
                <input
                  type="text"
                  value={activeX}
                  onChange={(e) => setXAxisKey(e.target.value)}
                  className="bg-white dark:bg-slate-800 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 font-medium">{t('label_y_axis')}:</span>
                <input
                  type="text"
                  value={activeY}
                  onChange={(e) => setYAxisKey(e.target.value)}
                  className="bg-white dark:bg-slate-800 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-mono text-[11px]"
                />
              </div>
            </div>

            {/* Linear Fit Regression Stats */}
            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span className="text-blue-600 dark:text-blue-400 font-semibold">
                Slope (m): {regression.m.toFixed(3)}
              </span>
              <span className="text-slate-500">
                Intercept (c): {regression.c.toFixed(3)}
              </span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                R&sup2; = {regression.r2.toFixed(3)}
              </span>
            </div>
          </div>

          {/* SVG Scatter Plot with Regression Trendline and Error Bars */}
          <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800 flex items-center justify-center min-h-[300px]">
            {graphPoints.length === 0 ? (
              <div className="text-slate-500 text-xs text-center">
                Need at least 2 data trials to plot scatter graph and linear regression.
              </div>
            ) : (
              (() => {
                const width = 500;
                const height = 260;
                const pad = 40;

                const xs = graphPoints.map((p) => p.x);
                const ys = graphPoints.map((p) => p.y);
                const minX = Math.min(...xs, 0);
                const maxX = Math.max(...xs, 1);
                const minY = Math.min(...ys, 0);
                const maxY = Math.max(...ys, 1);

                const scaleX = (x: number) => pad + ((x - minX) / (maxX - minX || 1)) * (width - 2 * pad);
                const scaleY = (y: number) => height - pad - ((y - minY) / (maxY - minY || 1)) * (height - 2 * pad);

                const regX1 = minX;
                const regY1 = regression.m * minX + regression.c;
                const regX2 = maxX;
                const regY2 = regression.m * maxX + regression.c;

                return (
                  <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-xl h-auto">
                    {/* Grid lines */}
                    <line x1={pad} y1={height - pad} x2={width - pad} y2={height - pad} stroke="#334155" strokeWidth="1" />
                    <line x1={pad} y1={pad} x2={pad} y2={height - pad} stroke="#334155" strokeWidth="1" />

                    {/* Linear Regression Line */}
                    <line
                      x1={scaleX(regX1)}
                      y1={scaleY(regY1)}
                      x2={scaleX(regX2)}
                      y2={scaleY(regY2)}
                      stroke="#3b82f6"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />

                    {/* Data Points with Error Bars */}
                    {graphPoints.map((p) => {
                      const cx = scaleX(p.x);
                      const cy = scaleY(p.y);
                      return (
                        <g key={p.id}>
                          {/* Error bar vertical */}
                          <line x1={cx} y1={cy - 5} x2={cx} y2={cy + 5} stroke="#38bdf8" strokeWidth="1.5" />
                          <line x1={cx - 3} y1={cy - 5} x2={cx + 3} y2={cy - 5} stroke="#38bdf8" strokeWidth="1" />
                          <line x1={cx - 3} y1={cy + 5} x2={cx + 3} y2={cy + 5} stroke="#38bdf8" strokeWidth="1" />
                          {/* Point */}
                          <circle cx={cx} cy={cy} r="4" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
                        </g>
                      );
                    })}

                    {/* Axis Labels */}
                    <text x={width / 2} y={height - 6} fill="#94a3b8" fontSize="9" fontWeight="bold" textAnchor="middle">
                      {activeX} &rarr;
                    </text>
                    <text x={10} y={height / 2} fill="#94a3b8" fontSize="9" fontWeight="bold" transform={`rotate(-90 10 ${height / 2})`} textAnchor="middle">
                      &larr; {activeY}
                    </text>
                  </svg>
                );
              })()
            )}
          </div>
        </div>
      )}

      {/* TAB 3: ERROR ANALYSIS */}
      {activeTab === 'error_analysis' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">{t('mean_val')}</span>
              <span className="text-xl font-bold font-mono text-blue-600 dark:text-blue-400">
                {meanVal.toFixed(3)}
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">{t('std_dev')}</span>
              <span className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400">
                &plusmn;{stdDev.toFixed(3)}
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">{t('std_error')}</span>
              <span className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
                &plusmn;{stdError.toFixed(3)}
              </span>
            </div>
          </div>

          <div className="bg-blue-50/70 dark:bg-blue-950/40 p-4 rounded-xl border border-blue-200 dark:border-blue-900/50 space-y-2 text-xs text-blue-950 dark:text-blue-200">
            <h4 className="font-bold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-blue-500" />
              <span>{t('label_error_propagation')}</span>
            </h4>
            <p className="leading-relaxed text-xs">
              <p className="leading-relaxed text-xs">
  {t('label_experimental_constant')}: <strong>{meanVal.toFixed(3)} &plusmn; {stdError.toFixed(3)}</strong>.
  {t('label_percentage_uncertainty')}: <strong>{meanVal > 0 ? ((stdError / meanVal) * 100).toFixed(2) : 0}%</strong>.
</p>
            </p>
          </div>
        </div>
      )}

      {/* TAB 4: FINAL LAB REPORT (PDF Download Ready) */}
      {activeTab === 'report' && (
        <div className="space-y-4">
          <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 bg-slate-50/50 dark:bg-slate-950/40">
            <div className="flex justify-between items-start border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400 tracking-wider">Formal Practical Lab Report</span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{experiment.defaultTitle}</h3>
                <p className="text-xs text-slate-500">Student: {profile.name} &bull; {profile.grade} &bull; Date: {new Date().toLocaleDateString()}</p>
              </div>
              <button
                onClick={handleDownloadPDF}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition shadow-md shadow-blue-500/20 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Official PDF</span>
              </button>
            </div>

            <div className="text-xs space-y-3">
              <div>
                <h4 className="font-bold text-slate-700 dark:text-slate-300">Aim & Scientific Principle:</h4>
                <p className="text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{experiment.formula.description}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-700 dark:text-slate-300">Student Conclusion & Analysis:</h4>
                <textarea
                  rows={3}
                  placeholder={getNotesPlaceholder()}
                  value={studentConclusion}
                  onChange={(e) => setStudentConclusion(e.target.value)}
                  className="w-full mt-1.5 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-blue-500 transition"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={handleDownloadPDF}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition shadow-lg shadow-blue-500/25 cursor-pointer"
                >
                  <FileCheck className="w-4 h-4" />
                  <span>Generate & Export Official PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
