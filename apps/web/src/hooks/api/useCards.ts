"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/queryClient";
import {
  cardsApi,
  type CreateCardBody,
  type UpdateCardStatusBody,
  type ToggleCardSpendingBody,
} from "@/lib/api/endpoints/cards";

export function useCards() {
  return useQuery({
    queryKey: queryKeys.cards.all,
    queryFn: () => cardsApi.list(),
  });
}

export function useCard(id: string | null) {
  return useQuery({
    queryKey: queryKeys.cards.detail(id ?? ""),
    queryFn: () => cardsApi.getById(id!),
    enabled: !!id,
  });
}

export function useCardsByAccount(accountId: string | null) {
  return useQuery({
    queryKey: queryKeys.cards.byAccount(accountId ?? ""),
    queryFn: () => cardsApi.listByAccount(accountId!),
    enabled: !!accountId,
  });
}

export function useCreateCard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateCardBody) => cardsApi.create(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.cards.all });
      qc.invalidateQueries({ queryKey: queryKeys.monitoring.overview });
    },
  });
}

export function useUpdateCardStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateCardStatusBody }) =>
      cardsApi.updateStatus(id, body),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.cards.all });
      qc.invalidateQueries({ queryKey: queryKeys.cards.detail(id) });
    },
  });
}

export function useToggleCardSpending() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: ToggleCardSpendingBody }) =>
      cardsApi.toggleSpending(id, body),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.cards.all });
      qc.invalidateQueries({ queryKey: queryKeys.cards.detail(id) });
    },
  });
}
