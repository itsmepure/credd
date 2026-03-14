"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/queryClient";
import {
  accountsApi,
  type CreateAccountBody,
  type UpdateAccountStatusBody,
} from "@/lib/api/endpoints/accounts";

export function useAccounts() {
  return useQuery({
    queryKey: queryKeys.accounts.all,
    queryFn: () => accountsApi.list(),
  });
}

export function useAccount(id: string | null) {
  return useQuery({
    queryKey: queryKeys.accounts.detail(id ?? ""),
    queryFn: () => accountsApi.getById(id!),
    enabled: !!id,
  });
}

export function useAccountsByAgent(agentId: string | null) {
  return useQuery({
    queryKey: queryKeys.accounts.byAgent(agentId ?? ""),
    queryFn: () => accountsApi.listByAgent(agentId!),
    enabled: !!agentId,
  });
}

export function useCreateAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateAccountBody) => accountsApi.create(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.accounts.all });
      qc.invalidateQueries({ queryKey: queryKeys.monitoring.overview });
    },
  });
}

export function useUpdateAccountStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateAccountStatusBody }) =>
      accountsApi.updateStatus(id, body),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.accounts.all });
      qc.invalidateQueries({ queryKey: queryKeys.accounts.detail(id) });
      qc.invalidateQueries({ queryKey: queryKeys.monitoring.overview });
    },
  });
}
