import React, { useState } from 'react';
import { Minus, Plus, RotateCcw, ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import { calculateAttendance, formatClassWord } from '../utils/attendance';

interface WhatIfPlannerProps {
  conducted: number;
  attended: number;
  hasValidData: boolean;
  onApplyProjection: (nextConducted: number, nextAttended: number) => void;
}

export const WhatIfPlanner: React.FC<WhatIfPlannerProps> = ({
  conducted,
  attended,
  hasValidData,
  onApplyProjection,
}) => {
  const [attendNext, setAttendNext] = useState<number>(0);
  const [missNext, setMissNext] = useState<number>(0);

  const projectedConducted = conducted + attendNext + missNext;
  const projectedAttended = attended + attendNext;
  const projectedSummary = calculateAttendance(projectedConducted, projectedAttended);

  const hasSimulationChanges = attendNext > 0 || missNext > 0;

  const handleResetSimulation = () => {
    setAttendNext(0);
    setMissNext(0);
  };

  const handleApply = () => {
    if (!hasValidData || !hasSimulationChanges) return;
    onApplyProjection(projectedConducted, projectedAttended);
    setAttendNext(0);
    setMissNext(0);
  };

  return (
    <section
      id="what-if"
      className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            What-If Class Planner
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Preview how attending or skipping upcoming lectures changes your 75% and 85% status before updating your actual counts.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleResetSimulation}
            disabled={!hasSimulationChanges}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap min-h-[40px] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Planner</span>
          </button>
          <button
            type="button"
            onClick={handleApply}
            disabled={!hasValidData || !hasSimulationChanges}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap min-h-[40px] cursor-pointer"
          >
            <span>Apply to Calculator</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 items-center">
        {/* Controls */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Attend Upcoming */}
          <div className="rounded-xl bg-slate-50/80 border border-slate-200/80 p-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="sim-attend-range" className="text-sm font-semibold text-slate-800">
                Attend upcoming
              </label>
              <span className="font-mono text-sm font-bold text-blue-700 tabular-nums">
                +{attendNext} {formatClassWord(attendNext)}
              </span>
            </div>

            <div className="flex items-center gap-3 mt-3">
              <button
                type="button"
                onClick={() => setAttendNext((v) => Math.max(0, v - 1))}
                aria-label="Decrease upcoming attended classes"
                className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 active:scale-95 transition cursor-pointer shrink-0"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                id="sim-attend-range"
                type="range"
                min={0}
                max={30}
                value={attendNext}
                onChange={(e) => setAttendNext(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <button
                type="button"
                onClick={() => setAttendNext((v) => Math.min(30, v + 1))}
                aria-label="Increase upcoming attended classes"
                className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 active:scale-95 transition cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Miss Upcoming */}
          <div className="rounded-xl bg-slate-50/80 border border-slate-200/80 p-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="sim-miss-range" className="text-sm font-semibold text-slate-800">
                Miss upcoming
              </label>
              <span className="font-mono text-sm font-bold text-purple-700 tabular-nums">
                +{missNext} {formatClassWord(missNext)}
              </span>
            </div>

            <div className="flex items-center gap-3 mt-3">
              <button
                type="button"
                onClick={() => setMissNext((v) => Math.max(0, v - 1))}
                aria-label="Decrease upcoming missed classes"
                className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 active:scale-95 transition cursor-pointer shrink-0"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                id="sim-miss-range"
                type="range"
                min={0}
                max={30}
                value={missNext}
                onChange={(e) => setMissNext(Number(e.target.value))}
                className="w-full accent-purple-600 cursor-pointer"
              />
              <button
                type="button"
                onClick={() => setMissNext((v) => Math.min(30, v + 1))}
                aria-label="Increase upcoming missed classes"
                className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 active:scale-95 transition cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Projected Result Summary */}
        <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center justify-between gap-4 pl-0 lg:pl-6 lg:border-l border-slate-100">
          <div>
            <div className="text-xs font-medium text-slate-500">Projected Attendance</div>
            <div className="flex items-baseline gap-2.5 mt-1">
              <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                {projectedConducted > 0 ? `${projectedSummary.formattedPercentage}%` : '0.0%'}
              </span>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                ({projectedAttended}/{projectedConducted})
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-xs font-semibold">
            <div
              className={`inline-flex items-center gap-1.5 ${
                projectedSummary.target75.isSafe ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {projectedSummary.target75.isSafe ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>75% Target: {projectedSummary.target75.isSafe ? 'Safe' : 'Below'}</span>
            </div>
            <div
              className={`inline-flex items-center gap-1.5 ${
                projectedSummary.target85.isSafe ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {projectedSummary.target85.isSafe ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>85% Target: {projectedSummary.target85.isSafe ? 'Safe' : 'Below'}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
