"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/queryClient";
import { agentsApi, type CreateAgentBody } from "@/lib/api/endpoints/agents";

export function useAgents() {
  return useQuery({
    queryKey: queryKeys.agents.all,
    queryFn: () => agentsApi.list(),
  });
}

export function useAgent(id: string | null) {
  return useQuery({
    queryKey: queryKeys.agents.detail(id ?? ""),
    queryFn: () => agentsApi.getById(id!),
    enabled: !!id,
  });
}

export function useCreateAgent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateAgentBody) => agentsApi.create(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.agents.all });
      qc.invalidateQueries({ queryKey: queryKeys.monitoring.overview });
    },
  });
}
