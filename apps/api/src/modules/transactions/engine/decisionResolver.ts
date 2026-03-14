import type { MatchedPolicy } from "../types.js";

/**
 * Resolve final decision from policy outcomes.
 * Precedence: any DENY → DENY; else any REVIEW → REVIEW; else ALLOW.
 */
export function resolveDecision(
  matchedPolicies: MatchedPolicy[]
): { result: "ALLOW" | "DENY" | "REVIEW"; reason: string } {
  const hasDeny = matchedPolicies.some((m) => m.outcome === "DENY");
  const hasReview = matchedPolicies.some((m) => m.outcome === "REVIEW");

  if (hasDeny) {
    const denyReasons = matchedPolicies
      .filter((m) => m.outcome === "DENY")
      .map((m) => `${m.policyType}`)
      .join(", ");
    return { result: "DENY", reason: `Denied by policy: ${denyReasons}` };
  }
  if (hasReview) {
    const reviewReasons = matchedPolicies
      .filter((m) => m.outcome === "REVIEW")
      .map((m) => `${m.policyType}`)
      .join(", ");
    return { result: "REVIEW", reason: `Approval required: ${reviewReasons}` };
  }
  return { result: "ALLOW", reason: "All policies allowed" };
}
