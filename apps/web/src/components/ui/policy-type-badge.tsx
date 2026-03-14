export type PolicyType =
  | "SPEND_LIMIT"
  | "MERCHANT_ALLOWLIST"
  | "MERCHANT_BLOCKLIST"
  | "TIME_RESTRICTION"
  | "TIME_WINDOW"
  | "VELOCITY_LIMIT"
  | "APPROVAL_REQUIRED";

const labelMap: Record<string, string> = {
  SPEND_LIMIT: "Spend limit",
  MERCHANT_ALLOWLIST: "Merchant allowlist",
  MERCHANT_BLOCKLIST: "Merchant blocklist",
  TIME_RESTRICTION: "Time restriction",
  TIME_WINDOW: "Time window",
  VELOCITY_LIMIT: "Velocity limit",
  APPROVAL_REQUIRED: "Approval required",
};

export interface PolicyTypeBadgeProps {
  type: PolicyType;
}

export function PolicyTypeBadge({ type }: PolicyTypeBadgeProps) {
  const label = labelMap[type] ?? type;
  return (
    <span className="inline-flex items-center rounded-md border border-border bg-surface-2 px-2 py-0.5 text-xs font-medium text-text-secondary">
      {label}
    </span>
  );
}
