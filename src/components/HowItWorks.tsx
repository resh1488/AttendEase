import React from 'react';

export const HowItWorks: React.FC = () => {
  return (
    <section
      id="how-it-works"
      className="rounded-2xl bg-slate-50/70 border border-slate-200 p-6 sm:p-8"
    >
      <div className="max-w-2xl">
        <h2 className="text-lg font-bold text-slate-900">
          How AttendEase Calculates Your Targets
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          A quick guide for first-time users on how your skip buffer and recovery classes are computed.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 pt-6 border-t border-slate-200/80">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            01. Enter Class Totals
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed mt-1.5">
            Enter total classes conducted so far and the number you attended. Use whole numbers only—invalid values or counts above total classes are blocked automatically.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            02. Safe Misses (Buffer)
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed mt-1.5">
            When you are at or above 75% or 85%, AttendEase rounds down to whole classes so missing that exact count keeps you safely at or above the threshold.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            03. Recovery Classes
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed mt-1.5">
            When below a target, AttendEase calculates the minimum consecutive classes you must attend next, always rounding up to the nearest whole class.
          </p>
        </div>
      </div>
    </section>
  );
};
