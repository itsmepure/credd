"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/queryClient";
import { transactionsApi, type AttemptTransactionBody } from "@/lib/api/endpoints/transactions";

export function useTransactions(limit?: number) {
  return useQuery({
    queryKey: [...queryKeys.transactions.all, limit],
    queryFn: () => transactionsApi.list(limit),
  });
}

export function useTransaction(id: string | null) {
  return useQuery({
    queryKey: queryKeys.transactions.detail(id ?? ""),
    queryFn: () => transactionsApi.getById(id!),
    enabled: !!id,
  });
}

export function useTransactionsByAccount(accountId: string | null, limit?: number) {
  return useQuery({
    queryKey: [...queryKeys.transactions.byAccount(accountId ?? ""), limit],
    queryFn: () => transactionsApi.listByAccount(accountId!, limit),
    enabled: !!accountId,
  });
}

export function useTransactionsByAgent(agentId: string | null, limit?: number) {
  return useQuery({
    queryKey: [...queryKeys.transactions.byAgent(agentId ?? ""), limit],
    queryFn: () => transactionsApi.listByAgent(agentId!, limit),
    enabled: !!agentId,
  });
}

export function useAttemptTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: AttemptTransactionBody) => transactionsApi.attempt(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.transactions.all });
      qc.invalidateQueries({ queryKey: queryKeys.monitoring.overview });
      qc.invalidateQueries({ queryKey: queryKeys.monitoring.transactionsSummary });
      qc.invalidateQueries({ queryKey: queryKeys.approvals.all });
    },
  });
}
