
import React, { useState } from 'react';
import { signIn, signUp } from '../../lib/auth';

interface AuthScreenProps {
  onAuthenticated: () => void;
}

type RegistrationRole = 'student' | 'teacher';

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [registrationRole, setRegistrationRole] =
    useState<RegistrationRole>('student');

  const [fullName, setFullName] = useState('');
  const [institution, setInstitution] = useState('');
  const [subjects, setSubjects] = useState('');
  const [qualification, setQualification] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const resetMessages = () => {
    setError('');
    setMessage('');
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setLoading(true);
    resetMessages();

    try {
      if (isRegistering) {
        await signUp({
          fullName,
          email,
          password,
          role: registrationRole,
          institution:
            registrationRole === 'teacher' ? institution : undefined,
          subjects:
            registrationRole === 'teacher' ? subjects : undefined,
          qualification:
            registrationRole === 'teacher' ? qualification : undefined,
        });

        setMessage(
          'Registration successful! Please check your email to confirm your account.'
        );
      } else {
        await signIn(email, password);
        onAuthenticated();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Authentication failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-slate-900 dark:text-white outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 placeholder:text-slate-400';

  const labelClass =
    'mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-slate-50 to-emerald-100 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 px-4 py-10">

      <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-white/70 dark:border-slate-700 bg-white/95 dark:bg-slate-900 shadow-2xl">

        <div className="bg-gradient-to-r from-indigo-700 to-indigo-500 px-8 py-8 text-center text-white">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-4xl shadow-inner">
            🔬
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight">
            PrayogShala
          </h1>

          <p className="mt-2 text-sm text-indigo-100">
            Your Virtual Science Laboratory
          </p>

          <p className="mt-4 text-xs font-medium uppercase tracking-[0.2em] text-indigo-200">
            Discover · Experiment · Learn
          </p>
        </div>

        <div className="p-6 sm:p-8">

          <div className="mb-7 flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            <button
              type="button"
              onClick={() => {
                setIsRegistering(false);
                resetMessages();
              }}
              className={`flex-1 rounded-lg py-3 text-sm font-bold transition ${
                !isRegistering
                  ? 'bg-white text-indigo-700 shadow dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => {
                setIsRegistering(true);
                resetMessages();
              }}
              className={`flex-1 rounded-lg py-3 text-sm font-bold transition ${
                isRegistering
                  ? 'bg-white text-indigo-700 shadow dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {isRegistering ? 'Join PrayogShala' : 'Welcome Back'}
            </h2>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {isRegistering
                ? 'Choose your account type to get started.'
                : 'Sign in to continue to your laboratory.'}
            </p>
          </div>

          {isRegistering && (
            <div className="mb-6 grid grid-cols-2 gap-3">

              <button
                type="button"
                onClick={() => {
                  setRegistrationRole('student');
                  resetMessages();
                }}
                className={`rounded-xl border-2 p-4 text-left transition ${
                  registrationRole === 'student'
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                }`}
              >
                <div className="mb-2 text-2xl">🎓</div>
                <div className="font-bold text-slate-900 dark:text-white">
                  Student
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Explore experiments
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRegistrationRole('teacher');
                  resetMessages();
                }}
                className={`rounded-xl border-2 p-4 text-left transition ${
                  registrationRole === 'teacher'
                    ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                }`}
              >
                <div className="mb-2 text-2xl">👩‍🏫</div>
                <div className="font-bold text-slate-900 dark:text-white">
                  Teacher
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Manage your classroom
                </div>
              </button>

            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {isRegistering && (
              <div>
                <label className={labelClass}>Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  required
                  autoComplete="name"
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </div>
            )}

            {isRegistering && registrationRole === 'teacher' && (
              <>
                <div>
                  <label className={labelClass}>
                    School / Institution Name
                  </label>
                  <input
                    type="text"
                    value={institution}
                    onChange={(event) => setInstitution(event.target.value)}
                    required
                    placeholder="Enter your school or institution"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Subjects Taught</label>
                  <input
                    type="text"
                    value={subjects}
                    onChange={(event) => setSubjects(event.target.value)}
                    required
                    placeholder="e.g. Physics, Chemistry, Biology"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Qualification</label>
                  <input
                    type="text"
                    value={qualification}
                    onChange={(event) =>
                      setQualification(event.target.value)
                    }
                    required
                    placeholder="e.g. M.Sc. Physics, B.Ed."
                    className={inputClass}
                  />
                </div>
              </>
            )}

            <div>
              <label className={labelClass}>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Password</label>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={6}
                autoComplete={isRegistering ? 'new-password' : 'current-password'}
                placeholder="Enter your password"
                className={inputClass}
              />
              {isRegistering && (
                <p className="mt-2 text-xs text-slate-400">
                  Password must contain at least 6 characters.
                </p>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
              >
                {error}
              </div>
            )}

            {message && (
              <div
                role="status"
                className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full rounded-xl py-3.5 font-bold text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-60 ${
                registrationRole === 'teacher' && isRegistering
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                  : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/20'
              }`}
            >
              {loading
                ? 'Please wait...'
                : isRegistering
                  ? registrationRole === 'teacher'
                    ? 'Create Teacher Account'
                    : 'Create Student Account'
                  : 'Sign In to PrayogShala'}
            </button>

          </form>

          <p className="mt-7 text-center text-xs text-slate-400">
            Secure authentication powered by Supabase
          </p>

        </div>
      </div>
    </div>
  );
}
