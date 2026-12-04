import React, { useState } from 'react';
import { Download, Users, PlusCircle, CheckCircle, Award, AlertCircle, FileText, BarChart3, Filter, Sparkles } from 'lucide-react';
import { StudentSubmission, TeacherAssignment, LanguageCode } from '../../types';
import { getTranslation } from '../../services/translate';
import { StorageService } from '../../services/storage';
import { SpeechService } from '../../services/speech';

interface Props {
  lang: LanguageCode;
}

export const TeacherDashboard: React.FC<Props> = ({ lang }) => {
  const [submissions, setSubmissions] = useState<StudentSubmission[]>(() => StorageService.getSubmissions());
  const [assignments, setAssignments] = useState<TeacherAssignment[]>(() => StorageService.getAssignments());
  const [selectedSub, setSelectedSub] = useState<StudentSubmission | null>(null);
  const [showNewAssignmentModal, setShowNewAssignmentModal] = useState<boolean>(false);

  // New assignment form state
  const [newTitle, setNewTitle] = useState('');
  const [newExpId, setNewExpId] = useState('exp_pendulum');
  const [newDueDate, setNewDueDate] = useState('2026-09-15');
  const [newMinTrials, setNewMinTrials] = useState(5);
  const [newTolerance, setNewTolerance] = useState(3.5);

  const t = (key: string) => getTranslation(lang, key);

  // Statistics
  const totalSubmissions = submissions.length;
  const avgError = totalSubmissions > 0 ? submissions.reduce((acc, s) => acc + s.percentageError, 0) / totalSubmissions : 0;
  const avgSafety = totalSubmissions > 0 ? submissions.reduce((acc, s) => acc + s.safetyScore, 0) / totalSubmissions : 0;
  const avgGrade = totalSubmissions > 0 ? submissions.reduce((acc, s) => acc + s.totalScore, 0) / totalSubmissions : 0;

  const handleExportClassCSV = () => {
    const csv = StorageService.exportClassReportCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Class_Lab_Report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    SpeechService.playSound('click');
  };

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    const asg: TeacherAssignment = {
      id: 'asg_' + Date.now(),
      experimentId: newExpId,
      title: newTitle || 'New Practical Lab Task',
      dueDate: newDueDate,
      minTrialsRequired: newMinTrials,
      targetTolerancePercent: newTolerance,
      instructions: `Complete minimum ${newMinTrials} trials with error under ${newTolerance}%.`,
      assignedClasses: ['Class 10-A'],
      rubric: {
        precisionWeight: 50,
        safetyWeight: 25,
        analysisWeight: 25,
      },
    };

    StorageService.saveAssignment(asg);
    setAssignments(StorageService.getAssignments());
    setShowNewAssignmentModal(false);
    setNewTitle('');
    SpeechService.playSound('success');
  };

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-3.5 sm:p-4 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-base border border-blue-200 dark:border-blue-800">
            👩‍🏫
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {t('teacher_dash_title')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Monitor real-time student lab trials, evaluate precision metrics, and configure experimental rubrics.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowNewAssignmentModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-sm transition"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>{t('create_assignment')}</span>
          </button>

          <button
            onClick={handleExportClassCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t('btn_export_csv')}</span>
          </button>
        </div>
      </div>

      {/* Analytics Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">{t('students_submitted')}</span>
            <span className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-0.5 block">
              {totalSubmissions}
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center border border-blue-200 dark:border-blue-800">
            <Users className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Average Lab Grade</span>
            <span className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5 block">
              {avgGrade.toFixed(1)}%
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center border border-emerald-200 dark:border-emerald-800">
            <Award className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Mean Error</span>
            <span className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-0.5 block">
              {avgError.toFixed(2)}%
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center border border-amber-200 dark:border-amber-800">
            <BarChart3 className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">{t('safety_compliance')}</span>
            <span className="text-xl font-bold font-mono text-blue-600 dark:text-blue-400 mt-0.5 block">
              {avgSafety.toFixed(0)}%
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center border border-blue-200 dark:border-blue-800">
            <CheckCircle className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Gradebook Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-blue-500" />
            <span>{t('gradebook')}</span>
          </h3>
          <span className="text-[11px] text-slate-400">Class 10-A Practical Cohort</span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="p-2.5">Student</th>
                <th className="p-2.5">Experiment</th>
                <th className="p-2.5">Trials Logged</th>
                <th className="p-2.5">Exp. Constant</th>
                <th className="p-2.5">Error %</th>
                <th className="p-2.5">Safety</th>
                <th className="p-2.5">Total Score</th>
                <th className="p-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
              {submissions.map((sub) => (
                <tr key={sub.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                  <td className="p-2.5 font-sans">
                    <div className="font-bold text-slate-800 dark:text-white">{sub.studentName}</div>
                    <div className="text-[10px] text-slate-400">{sub.studentId} &bull; {sub.gradeClass}</div>
                  </td>
                  <td className="p-2.5 font-sans text-slate-600 dark:text-slate-300 font-medium">
                    {sub.experimentId === 'exp_pendulum' ? 'Simple Pendulum' : sub.experimentId === 'exp_titration' ? 'Acid-Base Titration' : sub.experimentId === 'exp_photosynthesis' ? 'Photosynthesis Rate' : 'Ohm\'s Law'}
                  </td>
                  <td className="p-2.5 text-slate-600 dark:text-slate-300">
                    {sub.trials.length} trials
                  </td>
                  <td className="p-2.5 font-bold text-blue-600 dark:text-blue-400">
                    {sub.calculatedConstant}
                  </td>
                  <td className="p-2.5 text-amber-600 dark:text-amber-400 font-semibold">
                    {sub.percentageError.toFixed(2)}%
                  </td>
                  <td className="p-2.5 text-blue-600 dark:text-blue-400">
                    {sub.safetyScore}%
                  </td>
                  <td className="p-2.5">
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                      {sub.totalScore}%
                    </span>
                  </td>
                  <td className="p-2.5 text-right font-sans">
                    <button
                      onClick={() => setSelectedSub(sub)}
                      className="px-2.5 py-1 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900 text-blue-600 dark:text-blue-300 rounded-md font-semibold text-xs transition border border-blue-200 dark:border-blue-800"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Active Assignments List */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Active Laboratory Assignments</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {assignments.map((asg) => (
            <div key={asg.id} className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-lg border border-slate-200 dark:border-slate-700 space-y-1.5">
              <div className="flex justify-between items-start">
                <h4 className="text-xs font-bold text-slate-800 dark:text-white">{asg.title}</h4>
                <span className="text-[10px] bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-300 px-2 py-0.5 rounded font-semibold border border-blue-200 dark:border-blue-800">
                  Due: {asg.dueDate}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{asg.instructions}</p>
              <div className="flex items-center gap-3 text-[10px] text-slate-400 font-mono pt-0.5">
                <span>Min Trials: {asg.minTrialsRequired}</span>
                <span>Max Error: &plusmn;{asg.targetTolerancePercent}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Student Review Modal */}
      {selectedSub && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800 space-y-3.5">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{selectedSub.studentName}</h3>
                <p className="text-xs text-slate-400">{selectedSub.studentId} &bull; {selectedSub.gradeClass}</p>
              </div>
              <button
                onClick={() => setSelectedSub(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg space-y-1 border border-slate-200 dark:border-slate-700">
                <span className="font-bold text-slate-700 dark:text-slate-300">Hypothesis:</span>
                <p className="text-slate-600 dark:text-slate-400 italic">{selectedSub.hypothesis}</p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg space-y-1 border border-slate-200 dark:border-slate-700">
                <span className="font-bold text-slate-700 dark:text-slate-300">Analysis & Conclusion:</span>
                <p className="text-slate-600 dark:text-slate-400">{selectedSub.analysisAnswer}</p>
              </div>

              <div className="bg-blue-50 dark:bg-blue-950/60 p-2.5 rounded-lg border border-blue-200 dark:border-blue-800">
                <span className="font-bold text-blue-900 dark:text-blue-300 block mb-0.5">Teacher Feedback:</span>
                <p className="text-blue-800 dark:text-blue-200">{selectedSub.teacherFeedback || 'Well structured observations and accurate error bounds.'}</p>
              </div>
            </div>

            <button
              onClick={() => setSelectedSub(null)}
              className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition"
            >
              Close Review
            </button>
          </div>
        </div>
      )}

      {/* New Assignment Modal */}
      {showNewAssignmentModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleCreateAssignment} className="bg-white dark:bg-slate-900 rounded-xl p-5 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 space-y-3.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Create Practical Lab Task</h3>

            <div className="space-y-2.5 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 font-semibold mb-1">Assignment Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pendulum Precision Challenge"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-300 font-semibold mb-1">Target Experiment</label>
                <select
                  value={newExpId}
                  onChange={(e) => setNewExpId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none"
                >
                  <option value="exp_pendulum">Simple Pendulum (Physics)</option>
                  <option value="exp_titration">Acid-Base Titration (Chemistry)</option>
                  <option value="exp_photosynthesis">Photosynthesis Rate (Biology)</option>
                  <option value="exp_ohmslaw">Ohm's Law Verification (Physics)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 font-semibold mb-1">Min. Trials</label>
                  <input
                    type="number"
                    min="2"
                    max="20"
                    value={newMinTrials}
                    onChange={(e) => setNewMinTrials(parseInt(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 font-semibold mb-1">Allowed Error &plusmn;%</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newTolerance}
                    onChange={(e) => setNewTolerance(parseFloat(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowNewAssignmentModal(false)}
                className="flex-1 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
              >
                Assign Task
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
