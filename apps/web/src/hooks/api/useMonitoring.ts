"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/queryClient";
import { monitoringApi } from "@/lib/api/endpoints/monitoring";

export function useMonitoringOverview() {
  return useQuery({
    queryKey: queryKeys.monitoring.overview,
    queryFn: () => monitoringApi.getOverview(),
  });
}

export function useTransactionsSummary() {
  return useQuery({
    queryKey: queryKeys.monitoring.transactionsSummary,
    queryFn: () => monitoringApi.getTransactionsSummary(),
  });
}

export function useApprovalsSummary() {
  return useQuery({
    queryKey: queryKeys.monitoring.approvalsSummary,
    queryFn: () => monitoringApi.getApprovalsSummary(),
  });
}

export function useAgentsActivity() {
  return useQuery({
    queryKey: queryKeys.monitoring.agentsActivity,
    queryFn: () => monitoringApi.getAgentsActivity(),
  });
}

export function useRecentActivity(limit?: number) {
  return useQuery({
    queryKey: [...queryKeys.monitoring.recentActivity, limit],
    queryFn: () => monitoringApi.getRecentActivity(limit),
  });
}
