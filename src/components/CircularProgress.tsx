import React from 'react';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import type { AttendanceSummary } from '../utils/attendance';

interface CircularProgressProps {
  summary: AttendanceSummary | null;
}

export const CircularProgress: React.FC<CircularProgressProps> = ({ summary }) => {
  const size = 188;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const percentage = summary ? Math.min(100, Math.max(0, summary.percentage)) : 0;
  const offset = circumference - (percentage / 100) * circumference;

  const status = summary?.overallStatus ?? 'empty';

  const ringStroke =
    status === 'safe-both'
      ? '#16A34A'
      : status === 'safe-75'
        ? '#16A34A'
        : status === 'below-both'
          ? '#DC2626'
          : '#6366F1';

  const trackStroke =
    status === 'below-both'
      ? '#FEE2E2'
      : status === 'safe-both' || status === 'safe-75'
        ? '#DCFCE7'
        : '#EEF2FF';

  const statusColorClass =
    status === 'safe-both' || status === 'safe-75'
      ? 'text-emerald-700'
      : status === 'below-both'
        ? 'text-red-700'
        : 'text-indigo-700';

  const StatusIcon =
    status === 'safe-both' || status === 'safe-75'
      ? CheckCircle2
      : status === 'below-both'
        ? AlertTriangle
        : Info;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
      {/* SVG Circular Indicator */}
      <div className="relative shrink-0 flex items-center justify-center" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={
            summary
              ? `Current attendance: ${summary.formattedPercentage}%`
              : 'Attendance progress indicator'
          }
        >
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={trackStroke}
            strokeWidth={strokeWidth}
          />
          {/* Target reference ticks on track: 75% and 85% */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={ringStroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={summary && !summary.hasNoClasses ? offset : circumference}
            className="progress-ring-circle"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
          <span className="text-xs font-medium text-slate-500">Attendance</span>
          <span className="font-mono text-3xl font-bold tracking-tight text-slate-900 tabular-nums mt-0.5">
            {summary ? `${summary.formattedPercentage}%` : '0.0%'}
          </span>
          {summary && !summary.hasNoClasses ? (
            <span className="text-xs font-medium text-slate-500 tabular-nums mt-0.5">
              {summary.attended} / {summary.conducted}
            </span>
          ) : (
            <span className="text-xs text-slate-400 mt-0.5">No classes</span>
          )}
        </div>
      </div>

      {/* Summary Readout & Breakdown */}
      <div className="flex-1 w-full text-center sm:text-left">
        <div className={`inline-flex items-center gap-1.5 text-sm font-semibold ${statusColorClass}`}>
          <StatusIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{summary ? summary.overallLabel : 'Ready to Calculate'}</span>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed mt-2">
          {summary
            ? summary.overallDescription
            : 'Enter your total classes conducted and attended on the left to inspect your live attendance percentage and target buffers.'}
        </p>

        {/* Clean tabular metric strip with hairline dividers (no nested cards) */}
        <div className="grid grid-cols-3 gap-4 mt-5 pt-4 border-t border-slate-100">
          <div>
            <div className="text-xs text-slate-500">Attended</div>
            <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
              {summary ? summary.attended : 0}
            </div>
          </div>
          <div className="border-l border-slate-100 pl-4">
            <div className="text-xs text-slate-500">Missed</div>
            <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
              {summary ? summary.missed : 0}
            </div>
          </div>
          <div className="border-l border-slate-100 pl-4">
            <div className="text-xs text-slate-500">Conducted</div>
            <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
              {summary ? summary.conducted : 0}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
