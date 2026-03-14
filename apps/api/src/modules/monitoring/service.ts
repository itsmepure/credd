import type {
  MonitoringOverview,
  TransactionSummary,
  ApprovalsSummary,
  AgentActivityItem,
  RecentActivityItem,
} from "./types.js";
import { monitoringRepository } from "./repository.js";

export const monitoringService = {
  async getOverview(): Promise<MonitoringOverview> {
    return monitoringRepository.getOverview();
  },

  async getTransactionSummary(): Promise<TransactionSummary> {
    return monitoringRepository.getTransactionSummary();
  },

  async getApprovalsSummary(): Promise<ApprovalsSummary> {
    return monitoringRepository.getApprovalsSummary();
  },

  async getAgentsActivity(): Promise<AgentActivityItem[]> {
    return monitoringRepository.getAgentsActivity();
  },

  async getRecentActivity(limit = 20): Promise<RecentActivityItem[]> {
    return monitoringRepository.getRecentActivity(limit);
  },
};
