import { StatusBadge } from "./status-badge";

export type Decision = "ALLOW" | "DENY" | "REVIEW" | "NONE";

const variantMap: Record<Decision, "success" | "danger" | "pending" | "neutral"> = {
  ALLOW: "success",
  DENY: "danger",
  REVIEW: "pending",
  NONE: "neutral",
};

export interface DecisionBadgeProps {
  decision: Decision;
}

export function DecisionBadge({ decision }: DecisionBadgeProps) {
  return <StatusBadge variant={variantMap[decision]}>{decision}</StatusBadge>;
}
