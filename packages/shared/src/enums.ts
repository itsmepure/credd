export enum AgentStatus {
  Active = "active",
  Suspended = "suspended",
  Pending = "pending",
  Inactive = "inactive",
}

export enum CardStatus {
  Active = "active",
  Blocked = "blocked",
  Expired = "expired",
  Pending = "pending",
}

export enum PolicyType {
  SpendingLimit = "spending_limit",
  MerchantAllowlist = "merchant_allowlist",
  CategoryRestriction = "category_restriction",
  ApprovalRequired = "approval_required",
}

export enum TransactionStatus {
  Pending = "pending",
  Completed = "completed",
  Declined = "declined",
  Reversed = "reversed",
  Failed = "failed",
}

export enum ApprovalStatus {
  Pending = "pending",
  Approved = "approved",
  Rejected = "rejected",
  Expired = "expired",
}

export enum AuditLogAction {
  Create = "create",
  Update = "update",
  Delete = "delete",
  Login = "login",
  Transaction = "transaction",
  Approval = "approval",
}
