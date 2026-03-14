"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/queryClient";
import {
  policiesApi,
  type CreatePolicyBody,
  type UpdatePolicyStatusBody,
  type PolicyTargetType,
} from "@/lib/api/endpoints/policies";

export function usePolicies() {
  return useQuery({
    queryKey: queryKeys.policies.all,
    queryFn: () => policiesApi.list(),
  });
}

export function usePolicy(id: string | null) {
  return useQuery({
    queryKey: queryKeys.policies.detail(id ?? ""),
    queryFn: () => policiesApi.getById(id!),
    enabled: !!id,
  });
}

export function usePolicyAssignments() {
  return useQuery({
    queryKey: queryKeys.policies.assignments,
    queryFn: () => policiesApi.listAssignments(),
  });
}

export function useCreatePolicy() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreatePolicyBody) => policiesApi.create(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.policies.all });
      qc.invalidateQueries({ queryKey: queryKeys.monitoring.overview });
    },
  });
}

export function useUpdatePolicyStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdatePolicyStatusBody }) =>
      policiesApi.updateStatus(id, body),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.policies.all });
      qc.invalidateQueries({ queryKey: queryKeys.policies.detail(id) });
    },
  });
}

export function useCreatePolicyAssignment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      policyId: string;
      targetType: PolicyTargetType;
      targetId: string;
      priority?: number;
    }) => policiesApi.createAssignment(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.policies.assignments });
      qc.invalidateQueries({ queryKey: queryKeys.policies.all });
    },
  });
}
