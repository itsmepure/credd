"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/queryClient";
import {
  approvalsApi,
  type ApproveApprovalBody,
  type DeclineApprovalBody,
} from "@/lib/api/endpoints/approvals";

export function useApprovals(status?: string) {
  return useQuery({
    queryKey: [...queryKeys.approvals.all, status],
    queryFn: () => approvalsApi.list(status),
  });
}

export function useApproval(id: string | null) {
  return useQuery({
    queryKey: queryKeys.approvals.detail(id ?? ""),
    queryFn: () => approvalsApi.getById(id!),
    enabled: !!id,
  });
}

export function useApprovalByTransaction(transactionId: string | null) {
  return useQuery({
    queryKey: queryKeys.approvals.byTransaction(transactionId ?? ""),
    queryFn: () => approvalsApi.getByTransactionId(transactionId!),
    enabled: !!transactionId,
  });
}

export function useApproveApproval() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: ApproveApprovalBody }) =>
      approvalsApi.approve(id, body),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.approvals.all });
      qc.invalidateQueries({ queryKey: queryKeys.approvals.detail(id) });
      qc.invalidateQueries({ queryKey: queryKeys.monitoring.overview });
      qc.invalidateQueries({ queryKey: queryKeys.monitoring.approvalsSummary });
      qc.invalidateQueries({ queryKey: queryKeys.transactions.all });
    },
  });
}

export function useDeclineApproval() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: DeclineApprovalBody }) =>
      approvalsApi.decline(id, body),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.approvals.all });
      qc.invalidateQueries({ queryKey: queryKeys.approvals.detail(id) });
      qc.invalidateQueries({ queryKey: queryKeys.monitoring.overview });
      qc.invalidateQueries({ queryKey: queryKeys.monitoring.approvalsSummary });
      qc.invalidateQueries({ queryKey: queryKeys.transactions.all });
    },
  });
}
