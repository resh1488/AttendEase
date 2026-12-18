import React, { useMemo, useRef, useState } from 'react';
import { Calculator, Minus, Plus, RotateCcw, Sparkles } from 'lucide-react';
import { CircularProgress } from './components/CircularProgress';
import { TargetCard } from './components/TargetCard';
import { WhatIfPlanner } from './components/WhatIfPlanner';
import { HowItWorks } from './components/HowItWorks';
import {
  analyzeTarget,
  calculateAttendance,
  validateAttendanceInputs,
  type ValidationErrors,
} from './utils/attendance';

interface PresetOption {
  label: string;
  conducted: number;
  attended: number;
}

const SAMPLE_PRESETS: PresetOption[] = [
  { label: 'Below 75% (26/40)', conducted: 40, attended: 26 },
  { label: 'Safe 75% (38/48)', conducted: 48, attended: 38 },
  { label: 'Above 85% (45/50)', conducted: 50, attended: 45 },
];

export default function App() {
  const [conductedInput, setConductedInput] = useState<string>('');
  const [attendedInput, setAttendedInput] = useState<string>('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);
  const [animationNonce, setAnimationNonce] = useState<number>(0);

  const conductedRef = useRef<HTMLInputElement>(null);
  const attendedRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Live validation & automatic calculation whenever inputs are valid
  const liveValidation = useMemo(
    () => validateAttendanceInputs(conductedInput, attendedInput),
    [conductedInput, attendedInput]
  );

  const summary = useMemo(() => {
    if (!liveValidation.isValid || liveValidation.conducted === null || liveValidation.attended === null) {
      return null;
    }
    return calculateAttendance(liveValidation.conducted, liveValidation.attended);
  }, [liveValidation]);

  // Show inline validation errors immediately if the user typed an invalid value (non-empty)
  // or if they explicitly clicked Calculate with empty fields.
  const visibleErrors: ValidationErrors = useMemo(() => {
    const out: ValidationErrors = {};
    if (hasSubmitted) {
      return liveValidation.errors;
    }
    if (conductedInput.trim() !== '' && liveValidation.errors.conducted) {
      out.conducted = liveValidation.errors.conducted;
    }
    if (attendedInput.trim() !== '' && liveValidation.errors.attended) {
      out.attended = liveValidation.errors.attended;
    }
    return out;
  }, [hasSubmitted, conductedInput, attendedInput, liveValidation.errors]);

  const handleConductedChange = (value: string) => {
    setConductedInput(value);
    if (hasSubmitted) setHasSubmitted(false);
  };

  const handleAttendedChange = (value: string) => {
    setAttendedInput(value);
    if (hasSubmitted) setHasSubmitted(false);
  };

  const stepConducted = (delta: number) => {
    const current = /^\d+$/.test(conductedInput.trim())
      ? Number.parseInt(conductedInput.trim(), 10)
      : 0;
    const nextConducted = Math.max(0, Math.min(100000, current + delta));
    setConductedInput(String(nextConducted));

    const currentAttended = /^\d+$/.test(attendedInput.trim())
      ? Number.parseInt(attendedInput.trim(), 10)
      : 0;
    if (attendedInput.trim() === '') {
      setAttendedInput(String(Math.min(nextConducted, 0)));
    } else if (currentAttended > nextConducted) {
      setAttendedInput(String(nextConducted));
    }
    setErrors({});
    setHasSubmitted(false);
  };

  const stepAttended = (delta: number) => {
    const currentConducted = /^\d+$/.test(conductedInput.trim())
      ? Number.parseInt(conductedInput.trim(), 10)
      : 0;
    const currentAttended = /^\d+$/.test(attendedInput.trim())
      ? Number.parseInt(attendedInput.trim(), 10)
      : 0;

    let nextConducted = currentConducted;
    let nextAttended = Math.max(0, currentAttended + delta);

    if (delta > 0 && nextAttended > nextConducted) {
      if (conductedInput.trim() === '' || currentConducted === 0) {
        nextConducted = nextAttended;
        setConductedInput(String(nextConducted));
      } else {
        nextAttended = nextConducted;
      }
    }

    if (conductedInput.trim() === '' && delta <= 0) {
      setConductedInput('0');
    }

    setAttendedInput(String(nextAttended));
    setErrors({});
    setHasSubmitted(false);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSubmitted(true);
    const result = validateAttendanceInputs(conductedInput, attendedInput);
    setErrors(result.errors);

    if (!result.isValid) {
      if (result.errors.conducted) {
        conductedRef.current?.focus();
      } else if (result.errors.attended) {
        attendedRef.current?.focus();
      }
      return;
    }

    setAnimationNonce((n) => n + 1);
    if (window.innerWidth < 1024 && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleReset = () => {
    setConductedInput('');
    setAttendedInput('');
    setErrors({});
    setHasSubmitted(false);
    setAnimationNonce(0);
    conductedRef.current?.focus();
  };

  const applyValues = (conducted: number, attended: number) => {
    setConductedInput(String(conducted));
    setAttendedInput(String(attended));
    setErrors({});
    setHasSubmitted(false);
    setAnimationNonce((n) => n + 1);
  };

  const placeholder75 = analyzeTarget(0, 0, 75);
  const placeholder85 = analyzeTarget(0, 0, 85);

  const displayErrors = Object.keys(errors).length > 0 && hasSubmitted ? errors : visibleErrors;

  return (
    <div id="top" className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50/80 via-white to-white text-slate-900">
      {/* Top Navigation Bar — 3-Zone Contract */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded-md"
          >
            <span
              className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white text-xs font-bold shrink-0"
              aria-hidden="true"
            >
              A
            </span>
            <span>AttendEase</span>
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              href="#calculator"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Calculator
            </a>
            <a
              href="#what-if"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              What-If Planner
            </a>
            <a
              href="#how-it-works"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => applyValues(48, 38)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200/70 transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Try Sample</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Page Heading */}
        <section className="max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 [text-wrap:balance]">
            Smart Attendance Calculator
          </h1>
          <p className="text-base text-slate-600 leading-relaxed mt-2.5">
            Track your live attendance percentage and find out exactly how many classes you can safely miss or must attend to reach your 75% and 85% targets.
          </p>
        </section>

        {/* Primary Dashboard Grid */}
        <section
          id="calculator"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Left Column: Input Form Card */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between gap-3 pb-5 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Class Record</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Updates automatically as you type
                </p>
              </div>
              <Calculator className="w-5 h-5 text-indigo-600 shrink-0" aria-hidden="true" />
            </div>

            <form onSubmit={handleCalculate} noValidate className="mt-5 space-y-5">
              {/* Total Classes Conducted */}
              <div>
                <label
                  htmlFor="total-conducted"
                  className="block text-sm font-semibold text-slate-800 mb-2"
                >
                  Total Classes Conducted
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepConducted(-1)}
                    aria-label="Decrease total classes conducted"
                    className="w-11 h-11 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 active:scale-95 flex items-center justify-center text-slate-700 transition cursor-pointer shrink-0"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    ref={conductedRef}
                    id="total-conducted"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="e.g. 48"
                    value={conductedInput}
                    onChange={(e) => handleConductedChange(e.target.value)}
                    aria-invalid={Boolean(displayErrors.conducted)}
                    aria-describedby={displayErrors.conducted ? 'conducted-error' : undefined}
                    className={`w-full h-11 px-4 rounded-xl border font-mono text-base font-medium tabular-nums bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition ${
                      displayErrors.conducted
                        ? 'border-red-400 focus:ring-red-200'
                        : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => stepConducted(1)}
                    aria-label="Increase total classes conducted"
                    className="w-11 h-11 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 active:scale-95 flex items-center justify-center text-slate-700 transition cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {displayErrors.conducted && (
                  <p id="conducted-error" role="alert" className="text-xs font-medium text-red-600 mt-1.5">
                    {displayErrors.conducted}
                  </p>
                )}
              </div>

              {/* Classes Attended */}
              <div>
                <label
                  htmlFor="classes-attended"
                  className="block text-sm font-semibold text-slate-800 mb-2"
                >
                  Number of Classes Attended
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepAttended(-1)}
                    aria-label="Decrease classes attended"
                    className="w-11 h-11 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 active:scale-95 flex items-center justify-center text-slate-700 transition cursor-pointer shrink-0"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    ref={attendedRef}
                    id="classes-attended"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="e.g. 38"
                    value={attendedInput}
                    onChange={(e) => handleAttendedChange(e.target.value)}
                    aria-invalid={Boolean(displayErrors.attended)}
                    aria-describedby={displayErrors.attended ? 'attended-error' : undefined}
                    className={`w-full h-11 px-4 rounded-xl border font-mono text-base font-medium tabular-nums bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition ${
                      displayErrors.attended
                        ? 'border-red-400 focus:ring-red-200'
                        : 'border-slate-200 focus:border-purple-500 focus:ring-purple-100'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => stepAttended(1)}
                    aria-label="Increase classes attended"
                    className="w-11 h-11 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 active:scale-95 flex items-center justify-center text-slate-700 transition cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {displayErrors.attended && (
                  <p id="attended-error" role="alert" className="text-xs font-medium text-red-600 mt-1.5">
                    {displayErrors.attended}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="submit"
                  className="h-11 px-5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 active:scale-[0.99] text-white text-sm font-semibold shadow-sm transition cursor-pointer whitespace-nowrap"
                >
                  Calculate
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="h-11 px-5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.99] text-slate-700 text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </form>

            {/* Quick Scenarios */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <div className="text-xs font-medium text-slate-500 mb-2.5">
                Quick examples to test:
              </div>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_PRESETS.map((preset) => {
                  const isActive =
                    conductedInput === String(preset.conducted) &&
                    attendedInput === String(preset.attended);
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => applyValues(preset.conducted, preset.attended)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition cursor-pointer whitespace-nowrap min-h-[36px] ${
                        isActive
                          ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Results Dashboard */}
          <div ref={resultsRef} className="lg:col-span-7 space-y-6">
            {/* Circular Percentage Overview Card */}
            <div
              key={animationNonce}
              className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 shadow-[0_1px_3px_rgba(15,23,42,0.04)] animate-result-update"
            >
              <CircularProgress summary={summary} />
            </div>

            {/* Separate Cards for 75% and 85% Targets */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <TargetCard
                analysis={summary ? summary.target75 : placeholder75}
                currentPercentage={summary ? summary.percentage : 0}
                hasData={Boolean(summary)}
              />
              <TargetCard
                analysis={summary ? summary.target85 : placeholder85}
                currentPercentage={summary ? summary.percentage : 0}
                hasData={Boolean(summary)}
              />
            </div>
          </div>
        </section>

        {/* Interactive What-If Class Planner */}
        <WhatIfPlanner
          conducted={summary ? summary.conducted : 0}
          attended={summary ? summary.attended : 0}
          hasValidData={Boolean(summary)}
          onApplyProjection={(nextConducted, nextAttended) =>
            applyValues(nextConducted, nextAttended)
          }
        />

        {/* Helpful Instructions for First-Time Users */}
        <HowItWorks />
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200/80 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">AttendEase</span>
            <span aria-hidden="true">·</span>
            <span>Smart Attendance Calculator</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={handleReset}
              className="hover:text-slate-800 transition-colors cursor-pointer"
            >
              Clear Inputs
            </button>
            <a href="#top" className="hover:text-slate-800 transition-colors">
              Back to top
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
