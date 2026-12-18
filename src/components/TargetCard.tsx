import React from 'react';
import { CheckCircle2, AlertTriangle, ArrowUpRight, ShieldCheck } from 'lucide-react';
import type { TargetAnalysis } from '../utils/attendance';

interface TargetCardProps {
  analysis: TargetAnalysis;
  currentPercentage: number;
  hasData: boolean;
}

export const TargetCard: React.FC<TargetCardProps> = ({
  analysis,
  currentPercentage,
  hasData,
}) => {
  const { targetPercent, isSafe, hasNoClasses, headline, explanation } = analysis;

  const isNeutral = !hasData || hasNoClasses;

  const cardSurface = isNeutral
    ? 'bg-white border-slate-200'
    : isSafe
      ? 'bg-emerald-50/45 border-emerald-200/90'
      : 'bg-orange-50/55 border-orange-200/90';

  const statusTextColor = isNeutral
    ? 'text-slate-600'
    : isSafe
      ? 'text-emerald-700'
      : 'text-red-700';

  const headlineColor = isNeutral
    ? 'text-slate-900'
    : isSafe
      ? 'text-emerald-900'
      : 'text-red-900';

  const barFillColor = isNeutral
    ? 'bg-indigo-500'
    : isSafe
      ? 'bg-emerald-600'
      : 'bg-orange-600';

  const barTrackColor = isNeutral
    ? 'bg-slate-100'
    : isSafe
      ? 'bg-emerald-100'
      : 'bg-orange-100';

  const clampedProgress = Math.min(100, Math.max(0, currentPercentage));
  const statusLabel = isNeutral
    ? 'Awaiting classes'
    : isSafe
      ? analysis.isExactThreshold
        ? 'On Target'
        : 'Safe Standing'
      : 'Below Target';

  return (
    <article
      className={`rounded-2xl border p-6 transition-colors duration-200 shadow-[0_1px_2px_rgba(15,23,42,0.03)] ${cardSurface}`}
    >
      {/* Top Row: Target Title & Explicit Icon + Text Status (no hue-only, no pills) */}
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-slate-800 whitespace-nowrap">
          {targetPercent}% Attendance Target
        </h3>
        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${statusTextColor}`}>
          {isNeutral ? (
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          ) : isSafe ? (
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>{statusLabel}</span>
        </span>
      </div>

      {/* Primary Actionable Outcome */}
      <div className="mt-4">
        <div className={`text-2xl font-bold tracking-tight tabular-nums ${headlineColor}`}>
          {isNeutral ? 'Enter classes to calculate' : headline}
        </div>
        <p className="text-sm text-slate-600 leading-relaxed mt-2">
          {isNeutral
            ? `Shows whether you can miss classes or need consecutive attendance for the ${targetPercent}% requirement.`
            : explanation}
        </p>
      </div>

      {/* Threshold Progress Bar with Target Marker */}
      <div className="mt-5 pt-4 border-t border-slate-200/70">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-2 tabular-nums">
          <span>
            Current: <strong className="font-semibold text-slate-800">{hasData && !hasNoClasses ? `${currentPercentage.toFixed(1)}%` : '0.0%'}</strong>
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-slate-600">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" aria-hidden="true" />
            Goal: {targetPercent}%
          </span>
        </div>

        <div className={`relative h-2 w-full rounded-full overflow-hidden ${barTrackColor}`}>
          <div
            className={`h-full rounded-full smooth-bar ${barFillColor}`}
            style={{ width: `${hasData && !hasNoClasses ? clampedProgress : 0}%` }}
          />
          {/* Target threshold vertical marker */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-slate-900/50"
            style={{ left: `${targetPercent}%` }}
            title={`${targetPercent}% threshold`}
            aria-hidden="true"
          />
        </div>
      </div>
    </article>
  );
};
