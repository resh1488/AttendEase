export interface ValidationErrors {
  conducted?: string;
  attended?: string;
}

export interface TargetAnalysis {
  targetPercent: 75 | 85;
  isSafe: boolean;
  isExactThreshold: boolean;
  hasNoClasses: boolean;
  canMiss: number;
  mustAttend: number;
  projectedAttended: number;
  projectedTotal: number;
  projectedPercent: number;
  headline: string;
  explanation: string;
}

export interface AttendanceSummary {
  conducted: number;
  attended: number;
  missed: number;
  percentage: number;
  formattedPercentage: string;
  hasNoClasses: boolean;
  target75: TargetAnalysis;
  target85: TargetAnalysis;
  overallStatus: 'empty' | 'safe-both' | 'safe-75' | 'below-both';
  overallLabel: string;
  overallDescription: string;
}

const MAX_CLASSES = 100000;

export function formatClassWord(count: number): string {
  return count === 1 ? 'class' : 'classes';
}

export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return '0.00';
  return Number.isInteger(value) ? `${value}.0` : value.toFixed(2);
}

export function validateAttendanceInputs(
  conductedRaw: string,
  attendedRaw: string
): {
  isValid: boolean;
  errors: ValidationErrors;
  conducted: number | null;
  attended: number | null;
} {
  const errors: ValidationErrors = {};
  const cTrim = conductedRaw.trim();
  const aTrim = attendedRaw.trim();

  let conducted: number | null = null;
  let attended: number | null = null;

  if (cTrim === '') {
    errors.conducted = 'Enter total classes conducted.';
  } else if (!/^\d+$/.test(cTrim)) {
    errors.conducted = 'Use a whole, non-negative number (e.g., 40).';
  } else {
    const parsed = Number.parseInt(cTrim, 10);
    if (parsed > MAX_CLASSES) {
      errors.conducted = `Value cannot exceed ${MAX_CLASSES.toLocaleString()}.`;
    } else {
      conducted = parsed;
    }
  }

  if (aTrim === '') {
    errors.attended = 'Enter classes attended.';
  } else if (!/^\d+$/.test(aTrim)) {
    errors.attended = 'Use a whole, non-negative number (e.g., 32).';
  } else {
    const parsed = Number.parseInt(aTrim, 10);
    if (parsed > MAX_CLASSES) {
      errors.attended = `Value cannot exceed ${MAX_CLASSES.toLocaleString()}.`;
    } else {
      attended = parsed;
    }
  }

  if (conducted !== null && attended !== null && attended > conducted) {
    errors.attended = 'Classes attended cannot be greater than total conducted.';
  }

  return {
    isValid: Object.keys(errors).length === 0 && conducted !== null && attended !== null,
    errors,
    conducted,
    attended,
  };
}

export function analyzeTarget(
  conducted: number,
  attended: number,
  targetPercent: 75 | 85
): TargetAnalysis {
  if (conducted === 0) {
    return {
      targetPercent,
      isSafe: false,
      isExactThreshold: false,
      hasNoClasses: true,
      canMiss: 0,
      mustAttend: 1,
      projectedAttended: 1,
      projectedTotal: 1,
      projectedPercent: 100,
      headline: 'Attend 1 class to start',
      explanation: `No classes conducted yet. Attending your first class gives 100.0% attendance, clearing the ${targetPercent}% target.`,
    };
  }

  // Exact integer math avoids IEEE-754 floating-point boundary drift (e.g. 0.85 * 60)
  const lhs = 100 * attended;
  const rhs = targetPercent * conducted;
  const isSafe = lhs >= rhs;
  const isExactThreshold = lhs === rhs;

  if (isSafe) {
    const canMiss = Math.floor((lhs - rhs) / targetPercent);
    const projectedAttended = attended;
    const projectedTotal = conducted + canMiss;
    const projectedPercent = (projectedAttended / projectedTotal) * 100;

    if (canMiss === 0) {
      return {
        targetPercent,
        isSafe: true,
        isExactThreshold: true,
        hasNoClasses: false,
        canMiss: 0,
        mustAttend: 0,
        projectedAttended,
        projectedTotal,
        projectedPercent,
        headline: 'On the threshold · 0 misses left',
        explanation: isExactThreshold
          ? `You are at exactly ${targetPercent}.0%. Missing the next class will drop your attendance below ${targetPercent}%.`
          : `You are above ${targetPercent}%, but missing even 1 more class will bring you below ${targetPercent}% (${formatPercent((attended / (conducted + 1)) * 100)}%).`,
      };
    }

    return {
      targetPercent,
      isSafe: true,
      isExactThreshold: false,
      hasNoClasses: false,
      canMiss,
      mustAttend: 0,
      projectedAttended,
      projectedTotal,
      projectedPercent,
      headline: `Can miss ${canMiss} ${formatClassWord(canMiss)}`,
      explanation: `You can safely miss ${canMiss} more ${formatClassWord(canMiss)} and stay at ${formatPercent(projectedPercent)}% (${projectedAttended}/${projectedTotal}).`,
    };
  }

  const numerator = rhs - lhs;
  const denominator = 100 - targetPercent;
  // Exact integer ceiling division
  const mustAttend = Math.floor((numerator + denominator - 1) / denominator);
  const projectedAttended = attended + mustAttend;
  const projectedTotal = conducted + mustAttend;
  const projectedPercent = (projectedAttended / projectedTotal) * 100;

  return {
    targetPercent,
    isSafe: false,
    isExactThreshold: false,
    hasNoClasses: false,
    canMiss: 0,
    mustAttend,
    projectedAttended,
    projectedTotal,
    projectedPercent,
    headline: `Attend ${mustAttend} ${formatClassWord(mustAttend)} in a row`,
    explanation: `Attend the next ${mustAttend} consecutive ${formatClassWord(mustAttend)} to reach ${formatPercent(projectedPercent)}% (${projectedAttended}/${projectedTotal}).`,
  };
}

export function calculateAttendance(conducted: number, attended: number): AttendanceSummary {
  const safeConducted = Math.max(0, Math.floor(conducted));
  const safeAttended = Math.max(0, Math.min(safeConducted, Math.floor(attended)));
  const missed = safeConducted - safeAttended;
  const hasNoClasses = safeConducted === 0;
  const percentage = hasNoClasses ? 0 : (safeAttended / safeConducted) * 100;

  const target75 = analyzeTarget(safeConducted, safeAttended, 75);
  const target85 = analyzeTarget(safeConducted, safeAttended, 85);

  let overallStatus: AttendanceSummary['overallStatus'] = 'below-both';
  let overallLabel = 'Below 75% Target';
  let overallDescription = `You need ${target75.mustAttend} consecutive ${formatClassWord(target75.mustAttend)} to reach 75%.`;

  if (hasNoClasses) {
    overallStatus = 'empty';
    overallLabel = 'No Classes Conducted';
    overallDescription = 'Enter classes conducted and attended to evaluate your 75% and 85% standing.';
  } else if (target85.isSafe) {
    overallStatus = 'safe-both';
    overallLabel = 'Safe for 75% & 85%';
    overallDescription =
      target85.canMiss > 0
        ? `Strong standing. You even have a ${target85.canMiss}-class buffer above the 85% benchmark.`
        : 'You meet both targets, sitting right on the 85% line.';
  } else if (target75.isSafe) {
    overallStatus = 'safe-75';
    overallLabel = 'Safe for 75% · Below 85%';
    overallDescription =
      target75.canMiss > 0
        ? `You clear the 75% requirement with a ${target75.canMiss}-class buffer, and need ${target85.mustAttend} more for 85%.`
        : `You meet the 75% threshold, and need ${target85.mustAttend} consecutive ${formatClassWord(target85.mustAttend)} for 85%.`;
  }

  return {
    conducted: safeConducted,
    attended: safeAttended,
    missed,
    percentage,
    formattedPercentage: formatPercent(percentage),
    hasNoClasses,
    target75,
    target85,
    overallStatus,
    overallLabel,
    overallDescription,
  };
}
