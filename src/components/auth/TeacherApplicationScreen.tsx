
import { useState } from 'react';
import { submitTeacherApplication } from '../../lib/teacherApplications';

interface TeacherApplicationScreenProps {
  onBack: () => void;
  onSubmitted: () => void;
}

export function TeacherApplicationScreen({
  onBack,
  onSubmitted,
}: TeacherApplicationScreenProps) {
  const [fullName, setFullName] = useState('');
  const [institution, setInstitution] = useState('');
  const [qualification, setQualification] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      await submitTeacherApplication({
        fullName: fullName.trim(),
        institution: institution.trim(),
        qualification: qualification.trim(),
      });

      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your application.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950 p-6">
        <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 p-8 shadow-xl text-center">
          <div className="text-5xl mb-4">📨</div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Application Submitted
          </h1>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            Your teacher application has been submitted successfully.
            Your status is Pending Approval.
          </p>
          <button
            onClick={onSubmitted}
            className="mt-6 w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white py-3 font-semibold"
          >
            Return to PrayogShala
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950 p-6">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 p-8 shadow-xl">
        <button
          type="button"
          onClick={onBack}
          className="mb-6 text-sm text-indigo-600 hover:text-indigo-800 dark:text-indigo-400"
        >
          ← Back
        </button>

        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Apply for Teacher Access
        </h1>

        <p className="mt-2 mb-6 text-sm text-slate-600 dark:text-slate-400">
          Complete the form below. Your application will be reviewed
          by the PrayogShala administrator.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              Full Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter your full name"
            />
          </div>

          <div>
            <label className="block mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              Institution / School
            </label>
            <input
              type="text"
              required
              value={institution}
              onChange={(event) => setInstitution(event.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter your institution name"
            />
          </div>

          <div>
            <label className="block mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              Educational Qualification
            </label>
            <input
              type="text"
              value={qualification}
              onChange={(event) => setQualification(event.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g. B.Sc., M.Sc., B.Ed."
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-100 dark:bg-red-950 p-3 text-sm text-red-700 dark:text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-3 font-semibold transition-colors"
          >
            {loading ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>

        <p className="mt-5 text-xs text-center text-slate-500 dark:text-slate-400">
          Submitting this form does not automatically grant teacher privileges.
        </p>
      </div>
    </div>
  );
}
