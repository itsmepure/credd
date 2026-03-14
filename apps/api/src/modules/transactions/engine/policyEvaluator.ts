import type { PolicyOutcome } from "../types.js";

export interface EvalContext {
  amountMinor: number;
  merchantId: string | null;
  now: Date;
}

export interface PolicyEvalInput {
  policyId: string;
  policyType: string;
  configJson: object;
}

export interface PolicyEvalResult {
  outcome: PolicyOutcome;
  reason: string;
}

/**
 * Evaluate a single policy against transaction context.
 * Returns DENY, REVIEW, or ALLOW. Precedence is applied by decisionResolver.
 */
export function evaluatePolicy(
  policy: PolicyEvalInput,
  ctx: EvalContext
): PolicyEvalResult {
  const { policyType, configJson } = policy;
  const config = configJson as Record<string, unknown>;

  switch (policyType) {
    case "SPEND_LIMIT": {
      const limitMinor = config.limitMinor as number | undefined;
      if (typeof limitMinor !== "number" || limitMinor < 0) {
        return { outcome: "ALLOW", reason: "Invalid SPEND_LIMIT config; skipped" };
      }
      if (ctx.amountMinor > limitMinor) {
        return {
          outcome: "DENY",
          reason: `Amount ${ctx.amountMinor} exceeds limit ${limitMinor} (minor units)`,
        };
      }
      return { outcome: "ALLOW", reason: "Within spend limit" };
    }

    case "MERCHANT_ALLOWLIST": {
      const merchantIds = config.merchantIds as string[] | undefined;
      if (!Array.isArray(merchantIds)) {
        return { outcome: "ALLOW", reason: "Invalid MERCHANT_ALLOWLIST config; skipped" };
      }
      if (!ctx.merchantId) {
        return { outcome: "DENY", reason: "Merchant required but not provided" };
      }
      if (!merchantIds.includes(ctx.merchantId)) {
        return { outcome: "DENY", reason: "Merchant not in allowlist" };
      }
      return { outcome: "ALLOW", reason: "Merchant in allowlist" };
    }

    case "MERCHANT_BLOCKLIST": {
      const merchantIds = config.merchantIds as string[] | undefined;
      if (!Array.isArray(merchantIds)) {
        return { outcome: "ALLOW", reason: "Invalid MERCHANT_BLOCKLIST config; skipped" };
      }
      if (ctx.merchantId && merchantIds.includes(ctx.merchantId)) {
        return { outcome: "DENY", reason: "Merchant is blocklisted" };
      }
      return { outcome: "ALLOW", reason: "Merchant not blocklisted" };
    }

    case "APPROVAL_REQUIRED": {
      const thresholdMinor = config.thresholdMinor as number | undefined;
      if (typeof thresholdMinor !== "number" || thresholdMinor < 0) {
        return { outcome: "ALLOW", reason: "Invalid APPROVAL_REQUIRED config; skipped" };
      }
      if (ctx.amountMinor >= thresholdMinor) {
        return {
          outcome: "REVIEW",
          reason: `Amount ${ctx.amountMinor} >= threshold ${thresholdMinor} requires approval`,
        };
      }
      return { outcome: "ALLOW", reason: "Below approval threshold" };
    }

    case "TIME_WINDOW": {
      const startHour = config.startHour as number | undefined;
      const endHour = config.endHour as number | undefined;
      const timezone = config.timezone as string | undefined;
      if (
        typeof startHour !== "number" ||
        typeof endHour !== "number" ||
        typeof timezone !== "string"
      ) {
        return { outcome: "ALLOW", reason: "Invalid TIME_WINDOW config; skipped" };
      }
      const hour = getHourInTimezone(ctx.now, timezone);
      const inWindow = isInWindow(hour, startHour, endHour);
      if (!inWindow) {
        return {
          outcome: "DENY",
          reason: `Current hour ${hour} outside allowed window ${startHour}-${endHour} (${timezone})`,
        };
      }
      return { outcome: "ALLOW", reason: "Within time window" };
    }

    default:
      return { outcome: "ALLOW", reason: `Unknown policy type ${policyType}; skipped` };
  }
}

function getHourInTimezone(date: Date, timezone: string): number {
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      hour: "numeric",
      hour12: false,
    });
    const parts = formatter.formatToParts(date);
    const hourPart = parts.find((p) => p.type === "hour");
    return hourPart ? parseInt(hourPart.value, 10) : date.getUTCHours();
  } catch {
    return date.getUTCHours();
  }
}

function isInWindow(hour: number, startHour: number, endHour: number): boolean {
  if (startHour <= endHour) {
    return hour >= startHour && hour < endHour;
  }
  return hour >= startHour || hour < endHour;
}
